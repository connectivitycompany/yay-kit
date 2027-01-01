# @yaykit/mcp

[![YaYKit: primitives that make people say yay](https://raw.githubusercontent.com/connectivitycompany/yay-kit/main/.github/assets/banner-light.png)](https://yaykit.co)

**[Live demos](https://yaykit.co)** · **[Get started](https://yaykit.co/getting-started)** · **[Changelog](https://yaykit.co/changelog)** · **[GitHub](https://github.com/connectivitycompany/yay-kit)**

Two ways to bring [YaYKit](https://yaykit.co) into a project:

- **[AI assistants](#ai-assistants):** Claude, Cursor, VS Code, Codex and others find, add and check YaYKit code for you.
- **[Command line](#command-line):** copy primitives, helpers, sections, screens and whole sites from your terminal.

## AI assistants

Setup for every app is also on the [For AI agents](https://yaykit.co/mcp) page.

### Use the hosted server (nothing to install)

The server runs at `https://yaykit.co/api/mcp` (Streamable HTTP).

- **Claude Code:** `claude mcp add --transport http yaykit https://yaykit.co/api/mcp`
- **Claude app:** Settings → Connectors → Add custom connector, then paste the URL.
- **Cursor:** add to `.cursor/mcp.json` (or `~/.cursor/mcp.json` for all projects):

  ```json
  { "mcpServers": { "yaykit": { "url": "https://yaykit.co/api/mcp" } } }
  ```

- **VS Code:** add to `.vscode/mcp.json`:

  ```json
  { "servers": { "yaykit": { "type": "http", "url": "https://yaykit.co/api/mcp" } } }
  ```

### Or run it locally

- **Most apps** (Claude Desktop, Cursor and others):

  ```json
  { "mcpServers": { "yaykit": { "command": "npx", "args": ["-y", "@yaykit/mcp"] } } }
  ```

- **Codex:** add to `~/.codex/config.toml`:

  ```toml
  [mcp_servers.yaykit]
  command = "npx"
  args = ["-y", "@yaykit/mcp"]
  ```

- **Claude Code:** `claude mcp add yaykit -- npx -y @yaykit/mcp`

The local server reads https://yaykit.co/registry.json. Set `YAYKIT_REGISTRY` to a URL or
a local file to use your own copy.

### Tools

All tools are read-only.

| Tool | What it does |
| --- | --- |
| `search` | Find primitives, helpers, sections, screens and templates in plain words. |
| `suggest` | Describe a screen; get the templates, screens, sections, primitives and helpers to build it. |
| `browse` | List everything in a category. |
| `get_primitive` | Import line, examples and accessibility notes. |
| `get_primitive_source` | A primitive's own code; helper files one at a time with `file`. |
| `get_helper` | A React hook or a small function: import line, example and code. |
| `get_section` | One part of a page, like prices or a footer, as a single file. |
| `get_screen` | One working app screen, like a budget or a timetable, as a single file. |
| `get_template` | A whole site: the file list, then each file with `file`. |
| `get_theme` | Colour tokens, the built-in palettes and the eight complete styles. |
| `check_usage` | Spots unknown names and missing labels/titles in code that uses YaYKit. |
| `get_setup` | Install steps and CSS imports. |

## Command line

The same package copies YaYKit into a project from your terminal:

| Command | What it does |
| --- | --- |
| `npx -y @yaykit/mcp search date picker` | Find primitives and templates in plain words. |
| `npx -y @yaykit/mcp list` | Every category; add a name to list one. |
| `npx -y @yaykit/mcp show date-picker` | Import line, props, examples and accessibility notes. |
| `npx -y @yaykit/mcp add gauge` | Copy a primitive's source into `components/yaykit`. |
| `npx -y @yaykit/mcp add useDebounce` | Copy a hook or function the same way. |
| `npx -y @yaykit/mcp section live-receipt` | Copy a page section into `components/sections`. |
| `npx -y @yaykit/mcp screen fuse-box` | Copy an app screen into `components/screens`. |
| `npx -y @yaykit/mcp template dashboard` | Copy a whole site into `app/dashboard`. |
| `npx -y @yaykit/mcp skills` | All thirteen [skills](#skills), into `.claude/skills`. |
| `npx -y @yaykit/mcp skill yay-design` | Only the skills you name. |
| `npx -y @yaykit/mcp check app/page.tsx` | Find unknown names and missing labels. |
| `npx -y @yaykit/mcp setup` | How to install YaYKit. |

Add `--dir` to choose the folder and `--dry-run` to only see what would be written. Files you have changed are kept unless you add `--force`.

## Skills

Short instructions your AI assistant opens when a task needs them. The twelve `yay-` skills work with or without YaYKit.

| Skill | What it does |
| --- | --- |
| [`yay-design`](skills/yay-design/SKILL.md) | Picks a clear look before building, so pages don't look like a template. |
| [`yay-ui-ux`](skills/yay-ui-ux/SKILL.md) | Uses the screen like a first-time visitor, then fixes what got in the way. |
| [`yay-a11y`](skills/yay-a11y/SKILL.md) | Makes a page work with a keyboard, a screen reader and zoom. |
| [`yay-forms`](skills/yay-forms/SKILL.md) | Shorter forms and checkouts, with autofill and errors that help. |
| [`yay-react`](skills/yay-react/SKILL.md) | Simple components, hooks and state, without needless effects. |
| [`yay-next`](skills/yay-next/SKILL.md) | Next.js by the rules of the version you have installed. |
| [`yay-types`](skills/yay-types/SKILL.md) | Types that stop real mistakes, and checks on data from outside. |
| [`yay-clean`](skills/yay-clean/SKILL.md) | Removes dead and repeated code without changing what it does. |
| [`yay-review`](skills/yay-review/SKILL.md) | Finds real bugs and unsafe code, worst first, each with a fix. |
| [`yay-test`](skills/yay-test/SKILL.md) | Tests that fail when the product breaks, and only then. |
| [`yay-security`](skills/yay-security/SKILL.md) | Finds who could reach what they shouldn't, and closes it on the server. |
| [`yay-speed`](skills/yay-speed/SKILL.md) | Measures, fixes the biggest cause, and measures again. |
| [`yaykit`](skills/yaykit/SKILL.md) | How to build with YaYKit itself. |

Install them all, or name one:

```bash
npx skills add connectivitycompany/yay-kit --skill '*'
npx skills add connectivitycompany/yay-kit --skill yay-design
```

That uses the open [skills](https://github.com/vercel-labs/skills) installer, which works with many assistants. `npx -y @yaykit/mcp skills` does the same for Claude Code without it.

## Host it yourself

`@yaykit/mcp/http` exports `handleMcpRequest(request, loadRegistry, siteUrl)`, which answers one MCP request with web-standard `Request`/`Response`. Drop it into a Next.js route handler, Cloudflare Worker, Deno or Bun. The YaYKit docs site does exactly this at `app/api/mcp/route.ts`.

## License

MIT
