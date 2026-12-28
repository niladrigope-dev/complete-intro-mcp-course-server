# Complete Intro to MCP — Awakening System

A course project for Brian Holt's **Complete Intro to MCP**, with an original, game-like personal progression MCP server inspired by the broad quests, status, and leveling idea from *Solo Leveling*.

## Servers in this repo

- `mcp.js`: the course's small addition-tool example.
- `awakening-system-mcp.js`: a local “System” with quests, XP, levels, and stats.

The System is an original learning project. It does not use character art, dialogue, or story content from the series.

## What the System can do

- Show level, XP, stat points, stats, and quest counts.
- Create user-requested quests and list active or completed quests.
- Complete a quest and award its XP once.
- Level up when enough XP is earned. Each level grants 5 spendable stat points.
- Spend points on strength, agility, vitality, intelligence, or perception.

XP needed for the next level starts at 100 and increases by 50 each level. The server only records what you ask it to record; it does not monitor your activity or complete quests on its own.

## Install

Requirements: Node.js 22.18 or newer (as recommended in the course setup notes) and npm.

From PowerShell or a terminal in the repository folder:

```sh
npm install
```

## Connect the System to Codex

In **Codex → Settings → MCP servers**, add a local **STDIO** server:

| Setting | Value |
| --- | --- |
| Command | `node` |
| Arguments | Full path to `awakening-system-mcp.js` |
| Working directory | This repository's folder |

After adding it, try prompts such as:

- “Show my System status.”
- “Create a quest to study for 20 minutes with a 25 XP reward.”
- “List my active quests.”
- “I finished quest [ID]. Mark it complete.”
- “I have stat points; show me my options before spending any.”

The server stores progress in `.awakening-system-data.json` beside the script. That file is listed in `.gitignore`, so your quest data stays on this computer and is not committed to GitHub. It is plain local JSON, not encrypted, so avoid putting sensitive information in quests or notes.

## What MCP does here

MCP gives Codex tools to read and update this local game state. It does not change the model's underlying system prompt or turn it into a specific fictional character. The model can use the System when this server is connected and the tools are available.

## Course references

- [Complete Intro to MCP](https://mcp.holt.courses/)
- [Brian's setup notes](https://mcp.holt.courses/lessons/welcome/my-setup)
- [First MCP server lesson](https://mcp.holt.courses/lessons/lets-build-mcp/my-first-mcp-server)
- [Codex MCP setup](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)
[![M8ven Score](https://m8ven.ai/badge/mcp/niladrigope-dev-complete-intro-mcp-course-server-gmvyqp?v=5c56928d28ad287edfc178261a9a33bc)](https://m8ven.ai/mcp/niladrigope-dev-complete-intro-mcp-course-server-gmvyqp?s=readme)