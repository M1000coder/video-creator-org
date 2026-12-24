# Install Video Creator Studio everywhere

## Grok / Grok Bot
Paste `exports/grok/grok-bot-prompt.md` as the bot/custom instructions, or drop `exports/grok/AGENTS.md` in your project (Grok Build reads AGENTS.md and `.cursor/rules/*.mdc`).

## Claude / Claude Code
Copy `exports/claude/CLAUDE.md` to your project root and `exports/claude/.claude/agents/` into `.claude/agents/` — 19 subagents, each with name/description/tools frontmatter.

## ChatGPT (Custom GPT)
Paste `exports/chatgpt/custom-gpt-instructions.md` into Instructions; upload `exports/chatgpt/knowledge.json` as Knowledge.

## Gemini (Gem)
Paste `exports/gemini/gem-instructions.md` into your Gem instructions.

## Cursor / Grok Build
Copy `exports/cursor/.cursor/rules/` into your project — 19 `.mdc` rules (description + alwaysApply frontmatter).

## MCP (Claude Desktop, Cursor, any MCP client)
Merge `exports/mcp/mcp.json` into your client config. It starts the zero-dependency `exports/mcp/server.mjs` (Node 18+) exposing list_agents, route_mission, get_agent_prompt. Review any MCP config before running it — stdio servers run local commands.

## CrewAI
Use `exports/crewai/agents.yaml` + `tasks.yaml` in a CrewAI project.

## Just the app
Open `index.html` — mission planner, routing evals, org chart, exports, add-your-own-agent. Local-first, no account.
