# MCP server

This is a local stdio MCP server for an MCP-compatible desktop/client environment.

It exposes three scoped tools:
- `list_scenes` — list scene files.
- `read_scene` — read a scene from `src/scenes`.
- `write_scene` — create or replace a scene only inside `src/scenes`.

## Start

```bash
npm install
npm run mcp
```

The server is local stdio, not a hosted remote MCP endpoint. To connect a cloud Claude session, a separately hosted remote MCP transport and an authorized deployment are still required.