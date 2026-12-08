# @yaykit/mcp

An MCP server so AI assistants — Claude, Claude Code, Cursor, VS Code, Codex and others — can find, add and check YaYKit components, blocks and templates in your project.

## Use the hosted server (nothing to install)

Point your assistant at `https://yay-kit.vercel.app/api/mcp` (Streamable HTTP). For example, in Claude Code:

```sh
claude mcp add --transport http yaykit https://yay-kit.vercel.app/api/mcp
```

## Or run it locally

```json
{ "mcpServers": { "yaykit": { "command": "npx", "args": ["-y", "@yaykit/mcp"] } } }
```

It reads https://yay-kit.vercel.app/registry.json. Set `YAYKIT_REGISTRY` to a URL or a local file to use your own copy.

## Tools

All tools are read-only.

| Tool | What it does |
| --- | --- |
| `search` | Find components, blocks and templates in plain words. |
| `suggest` | Describe a screen; get the templates, blocks and components to build it. |
| `get_component` | Import line, examples and accessibility notes. |
| `get_component_source` | A component's own code; helper files one at a time with `file`. |
| `get_block` | Full source of a page section. |
| `get_template` | A whole site: the file list, then each file with `file`. |
| `get_theme` | Colour tokens and the built-in palettes. |
| `check_usage` | Spots unknown names and missing labels/titles in code that uses YaYKit. |
| `get_setup` | Install steps and CSS imports. |

## Host it yourself

`@yaykit/mcp/http` exports `handleMcpRequest(request, loadRegistry, siteUrl)`, which answers one MCP request with web-standard `Request`/`Response` — drop it into a Next.js route handler, Cloudflare Worker, Deno or Bun. The YaYKit docs site does exactly this at `app/api/mcp/route.ts`.
