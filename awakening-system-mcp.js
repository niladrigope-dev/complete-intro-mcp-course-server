import { randomUUID } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const dataFile = join(dirname(fileURLToPath(import.meta.url)), ".awakening-system-data.json");

function createInitialState() {
  return {
    level: 1,
    xp: 0,
    stat_points: 0,
    stats: {
      strength: 5,
      agility: 5,
      vitality: 5,
      intelligence: 5,
      perception: 5,
    },
    quests: [],
  };
}

function xpNeededForNextLevel(level) {
  return 100 + (level - 1) * 50;
}

async function loadState() {
  try {
    const saved = JSON.parse(await readFile(dataFile, "utf8"));
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      throw new Error("The local System data file must contain a JSON object.");
    }

    const initial = createInitialState();
    return {
      ...initial,
      ...saved,
      stats: { ...initial.stats, ...(saved.stats ?? {}) },
      quests: Array.isArray(saved.quests) ? saved.quests : [],
    };
  } catch (error) {
    if (error.code === "ENOENT") return createInitialState();
    throw error;
  }
}

async function saveState(state) {
  const temporaryFile = `${dataFile}.tmp`;
  await writeFile(temporaryFile, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  await rename(temporaryFile, dataFile);
}

let mutationQueue = Promise.resolve();

function mutateState(mutator) {
  const operation = mutationQueue.then(async () => {
    const state = await loadState();
    const result = await mutator(state);
    await saveState(state);
    return result;
  });

  mutationQueue = operation.then(() => undefined, () => undefined);
  return operation;
}

function textResult(value) {
  const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  return { content: [{ type: "text", text }] };
}

function errorResult(message) {
  return { isError: true, content: [{ type: "text", text: message }] };
}

const server = new McpServer({
  name: "awakening-system",
  version: "1.0.0",
});

server.registerTool(
  "get_system_status",
  {
    title: "Get System Status",
    description: "Show the player's level, XP, available stat points, stats, and quest counts.",
    inputSchema: {},
  },
  async () => {
    const state = await loadState();
    return textResult({
      level: state.level,
      xp: state.xp,
      xp_to_next_level: xpNeededForNextLevel(state.level),
      available_stat_points: state.stat_points,
      stats: state.stats,
      active_quests: state.quests.filter((quest) => quest.status === "active").length,
      completed_quests: state.quests.filter((quest) => quest.status === "completed").length,
    });
  },
);

server.registerTool(
  "create_quest",
  {
    title: "Create Quest",
    description: "Create a user-requested quest with an XP reward. Do not invent or complete quests without the user's direction.",
    inputSchema: {
      title: z.string().trim().min(1).max(120).describe("Short quest title"),
      description: z.string().trim().max(500).optional().describe("Optional quest details"),
      xp_reward: z.number().int().min(1).max(500).optional().describe("XP reward; defaults to 25"),
    },
  },
  async ({ title, description, xp_reward }) => {
    const quest = {
      id: randomUUID(),
      title,
      description: description ?? "",
      xp_reward: xp_reward ?? 25,
      status: "active",
      created_at: new Date().toISOString(),
    };

    await mutateState((state) => {
      state.quests.push(quest);
      return quest;
    });

    return textResult({ message: "Quest created.", quest });
  },
);

server.registerTool(
  "list_quests",
  {
    title: "List Quests",
    description: "List active, completed, or all quests.",
    inputSchema: {
      status: z.enum(["active", "completed", "all"]).optional().describe("Which quests to show; defaults to active"),
    },
  },
  async ({ status }) => {
    const state = await loadState();
    const filter = status ?? "active";
    const quests = state.quests.filter((quest) => filter === "all" || quest.status === filter);
    return textResult({ filter, quests });
  },
);

server.registerTool(
  "complete_quest",
  {
    title: "Complete Quest",
    description: "Mark one active quest complete and award its XP once. Only do this when the user says the quest is complete.",
    inputSchema: {
      quest_id: z.string().min(1).describe("The ID returned by list_quests or create_quest"),
    },
  },
  async ({ quest_id }) => {
    const result = await mutateState((state) => {
      const quest = state.quests.find((item) => item.id === quest_id);
      if (!quest) return { error: "Quest not found. Call list_quests to see available quest IDs." };
      if (quest.status === "completed") return { error: "That quest is already complete; XP is awarded only once." };

      quest.status = "completed";
      quest.completed_at = new Date().toISOString();
      state.xp += quest.xp_reward;

      const levels_gained = [];
      while (state.xp >= xpNeededForNextLevel(state.level)) {
        state.xp -= xpNeededForNextLevel(state.level);
        state.level += 1;
        state.stat_points += 5;
        levels_gained.push(state.level);
      }

      return {
        quest_id: quest.id,
        xp_awarded: quest.xp_reward,
        level: state.level,
        xp: state.xp,
        xp_to_next_level: xpNeededForNextLevel(state.level),
        levels_gained,
        available_stat_points: state.stat_points,
      };
    });

    return result.error ? errorResult(result.error) : textResult(result);
  },
);

server.registerTool(
  "spend_stat_points",
  {
    title: "Spend Stat Points",
    description: "Spend earned points on one player stat.",
    inputSchema: {
      stat: z.enum(["strength", "agility", "vitality", "intelligence", "perception"]),
      points: z.number().int().min(1).max(100),
    },
  },
  async ({ stat, points }) => {
    const result = await mutateState((state) => {
      if (points > state.stat_points) {
        return { error: `Only ${state.stat_points} stat point(s) are available.` };
      }

      state.stat_points -= points;
      state.stats[stat] += points;
      return {
        stat,
        points_spent: points,
        new_stat_value: state.stats[stat],
        remaining_stat_points: state.stat_points,
      };
    });

    return result.error ? errorResult(result.error) : textResult(result);
  },
);

// The MCP client launches this process and exchanges messages over stdin/stdout.
// Keep stdout reserved for MCP messages; use console.error() for debug output.
const transport = new StdioServerTransport();
await server.connect(transport);
