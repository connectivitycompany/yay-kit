---
name: yaykit
description: Build and restyle React interfaces with YaYKit (@yaykit/ui). Use when a project already depends on @yaykit/ui, or when someone asks for a YaYKit page, primitive, template, palette or animation.
---

# YaYKit

YaYKit is a React 19 + Tailwind CSS 4 kit: primitives from `@yaykit/ui`, colours from `@yaykit/tokens`, and page sections, app screens and whole-app templates to copy.

## Before you write code

1. Look at the project: is `@yaykit/ui` in package.json, and does the global CSS import its styles? If not, run `npx -y @yaykit/mcp setup` and follow it.
2. Look things up instead of guessing names or props. Use the YaYKit MCP tools if they're connected (`suggest`, `search`, `get_primitive`). Otherwise use the command line:
   - `npx -y @yaykit/mcp search date picker`
   - `npx -y @yaykit/mcp show date-picker` for the import line, props, examples and accessibility notes
3. Before writing a hook or a small function yourself (debounce, storage, dates, prices, forms), search for a helper: they come from `@yaykit/ui` too (`get_helper`, or `show useDebounce`). For a yes or no question, `await ask({ title })` with one `<DialogHost />` in the layout.
4. Start from the biggest ready piece. For a whole screen, look for a template first, then an app screen or page sections (one file each), then compose primitives.

## Writing it

- Import from `@yaykit/ui`. Copy source into the project (`npx -y @yaykit/mcp add <slug>`) only when the person wants to own and change the code.
- Colours come from tokens: `bg-surface`, `bg-canvas`, `text-fg`, `text-fg-muted`, `bg-primary`, `text-on-primary`, `border-edge`, `border-line`. Don't write hex colours into a screen.
- Change the whole look with `data-palette` on `<html>`, dark mode with `data-theme="dark"`, and the shapes with `data-style`: `calm` (flat), `block` (square, hard shadow) or `pebble` (very round).
- Use logical classes (`ps-4`, `me-2`, `start-0`), so right-to-left languages work.

## Motion

- One moment per screen: an entrance (`Reveal`, `SplitText`) or a reward (`ParticleBurst`, `Confetti`), not both everywhere.
- Reach for a primitive before writing keyframes: `GlideHighlight` for moving highlights, `AutoHeight` for content that changes size, `CountUp` for numbers, `AnimatedIcon` for icons.
- Every YaYKit animation stops when the person's system asks for less motion, or inside `data-motion="reduce"`. Custom animations must do the same.
- `--yay-motion-scale` slows everything down or speeds it up.

## Accessibility, every time

- Icon-only buttons need `aria-label`. Dialogs need `DialogTitle`. Charts, tables and carousels need their `title`, `caption` or `label`.
- Never put needed information only in a tooltip, hover card or colour.
- Don't autofocus or preselect the first item unless the person asks for it.

## Before you finish

Run `npx -y @yaykit/mcp check <files>` (or the `check_usage` tool) on what you wrote and fix what it finds.
