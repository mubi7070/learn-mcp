# Step 00: Readiness check notes

## Tool versions

Checked on my Windows computer on 2026-12-05.

| Tool | Version | OK? |
| --- | --- | --- |
| Node.js | v26.14.0 | Yes (meets the 24.22.1 minimum) |
| npm | 11.21.3 | Yes |
| Git | 2.55.0.windows.5 | Yes |
| Wrangler (via `npx wrangler`) | 4.171.0 | Yes |

Nothing is missing.

## Bootcamp skills available in my Claude project

- **build-mcp-server:** the entry point; it works out the use case, the deployment model and the tool design for an MCP server.
- **build-mcp-app:** adds interactive UI widgets that render inside the chat.
- **build-mcpb:** packages a local MCP server as an installable `.mcpb` bundle.

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Passed | Already familiar |
| 2. The terminal | Passed | Already familiar |
| 3. Reading TypeScript | Passed after revision | Revised Zod validation, async/await and fetch error handling |
| 4. HTTP, JSON and APIs | Passed | Already familiar |
| 5. SQL basics | Passed | Already familiar |
| 6. Keeping secrets safe | Passed | Already familiar |
| 7. Working with Claude in a Claude project | Passed | Already familiar |

## Reflection

- **What I learned:** I revised TypeScript (Zod validation, async/await, fetch error handling), which I last used about 3 years ago.
- **What was hard and how I got past it:** My Node version (v24.20.0) was older than the 24.22.1 minimum, and Claude's cloud workspace showed a different Node than my computer. I upgraded Node to v26 on Windows and ran the checks in my own terminal. I also couldn't find ChatGPT developer mode on my free plan; I'll try it once Step 01 is live, or test in Claude and MCP Inspector instead.
- **What I'll learn next on my own:** How a remote MCP server works on Cloudflare Workers, and the MCP Inspector, for Step 01.
