# Universal UI Design Intelligence MCP

A universal, agent-agnostic Model Context Protocol (MCP) platform that lets developers generate, preview, and select 10–20 distinct UI design systems before an AI coding agent writes frontend code.

Works with **Claude Code CLI**, **Cursor**, **OpenAI Codex CLI**, **Google Antigravity**, and any standard `stdio` MCP client.

## Architecture

- `packages/core` — Curated design template library (10+ distinct design systems), hybrid design engine, token/CSS/`DESIGN.md` generators, static implementation validator, and agent configuration adapters.
- `packages/storage` — SQLite persistence layer (`node:sqlite`) for generation sessions, selected designs, and activity logs.
- `packages/mcp-server` — Official `@modelcontextprotocol/sdk` server exposing 7 tools:
  - `generate_ui_options`
  - `get_design_preview`
  - `select_design`
  - `get_selected_design`
  - `get_design_specification`
  - `get_design_assets`
  - `validate_ui_implementation`
- `apps/server` — Express REST API + serves the built React web application (`http://localhost:4321`).
- `apps/web` — React + TypeScript + Vite + Tailwind CSS SaaS interface & Browser-Based Selection Gallery (`/gallery/:generationId`).

## Quick Start

```bash
npm install
npm run build
npm test
```

Start the web & API server:
```bash
npm run dev:server
# Open http://localhost:4321
```

Run the MCP server (STDIO):
```bash
node packages/mcp-server/dist/index.js
```

## Environment Variables

- `PORT` — Web/API server port (default: `4321`)
- `UI_MCP_WEB_URL` — Base URL returned by `generate_ui_options` (default: `http://localhost:4321`)
- `UI_MCP_DB_PATH` — SQLite database file path (default: `.ui-design-mcp/data.sqlite`)
