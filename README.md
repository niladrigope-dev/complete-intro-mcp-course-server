# Complete Intro to MCP

A README-only companion repository for following Brian Holt's **Complete Intro to MCP** course. Use this page as a starting point, then add your server code and notes as you work through the lessons.

## Course topics

- Build a local MCP server using STDIO
- Add tools, resources, and prompts
- Connect tools to APIs and build focused workflows
- Explore server transports, including Streamable HTTP
- Learn MCP security basics

## Getting started

### Requirements

- Node.js, preferably newer than v22.18 as Brian recommends in the setup lesson
- npm, which is included with Node.js
- A code editor and terminal; on Windows, PowerShell works for the course commands
- An MCP client such as Codex desktop

### Prepare a Node project

This repository currently contains only this README. When you're ready to write the first server, open PowerShell or a terminal in the repository folder and run:

```powershell
npm init -y
npm pkg set type=module
npm install @modelcontextprotocol/sdk zod
```

The course examples use JavaScript `import` statements, so setting `type` to `module` lets Node run them from `.js` files.

## Connect a local server to Codex

After you create a server file, add it in **Codex → Settings → MCP servers** as a **STDIO** server:

| Setting | Value |
| --- | --- |
| Command | `node` |
| Arguments | The full path to your server's `.js` file |
| Working directory | The folder containing your project |

Codex launches the server process and exchanges MCP messages through pipes. You don't type protocol messages into the terminal. Keep `console.log()` out of a STDIO server because stdout carries protocol messages; use `console.error()` for debug output.

## Course progress

- [ ] Set up Node.js and create a project
- [ ] Build and connect the first STDIO MCP server
- [ ] Add a weather tool
- [ ] Explore resources and prompts
- [ ] Build API-based and job-based tools
- [ ] Explore Streamable HTTP and security

## References

- [Complete Intro to MCP course](https://mcp.holt.courses/)
- [Brian's setup notes](https://mcp.holt.courses/lessons/welcome/my-setup)
- [First MCP server lesson](https://mcp.holt.courses/lessons/lets-build-mcp/my-first-mcp-server)
- [Codex MCP setup guide](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)
