# YaYKit

> Primitives that make people say yay.

A free, open-source React UI kit for Next.js, Vite and any React 19 app: **300+ accessible
primitives and 60+ templates** with a playful sticker look. Copy, paste and make
your users say yay.

**Docs and live demos:** https://yay-kit.vercel.app

| | |
| --- | --- |
| [Primitives](https://yay-kit.vercel.app/primitives) | Every primitive with live demos, props and accessibility notes. |
| [Sections](https://yay-kit.vercel.app/sections) | Parts of a page in one file each: openings, prices, questions, contact, footers. |
| [UI screens](https://yay-kit.vercel.app/ui) | Whole app screens in one file each: money, health, home, travel and work. |
| [Templates](https://yay-kit.vercel.app/templates) | Whole Next.js sites: shops, dashboards, booking, courses, landing pages… |
| [Themes](https://yay-kit.vercel.app/themes) | 10 palettes, or build your own with contrast and colour-blind checks. |
| [Colors](https://yay-kit.vercel.app/colors) | 13 extra colour ramps for charts, tags and illustrations. |
| [For AI agents](https://yay-kit.vercel.app/mcp) | Let Claude, Cursor, VS Code or Codex find and add YaYKit parts. |

## Getting started

YaYKit works in any React 19 app that uses Tailwind CSS 4. One install, three lines of CSS, and
you're importing primitives. The same steps, with Next.js, Vite and other tabs, are on the
[Getting started](https://yay-kit.vercel.app/getting-started) page.

**1. Install**

```bash
npm install @yaykit/ui @yaykit/tokens
```

**2. Add the styles, then use it.** In your main CSS file (`app/globals.css` in Next.js,
`src/index.css` in Vite):

```css
@import "tailwindcss";
@import "@yaykit/tokens/tokens.css";
@import "@yaykit/ui/styles.css";

/* let Tailwind see the classes the primitives use */
@source "../node_modules/@yaykit/ui/dist";
```

```tsx
import { Button, Badge } from "@yaykit/ui";

export default function Page() {
  return (
    <main className="flex items-center gap-3 p-10">
      <Button>Say yay</Button>
      <Badge>New</Badge>
    </main>
  );
}
```

**3. Make it yours.** Dark mode, palettes and extra colour ramps are one line each:

```css
/* dark mode: put data-theme="dark" on <html>,
   and let Tailwind's dark: prefix follow it */
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));

/* palettes: then set data-palette="riso" on <html>
   (or sage, rosewood, spring, vivid, earth, pastel, night-market, mono) */
@import "@yaykit/tokens/themes.css";

/* 13 extra colour ramps: bg-rosewood-600… */
@import "@yaykit/tokens/colors.css";
```

The default look is **Sticker Pop**: die-cut white edges, soft drops, a little tilt and bounce.
The docs site uses the **Sage** palette with **Calm** shapes (flat and straight). To match it,
import `themes.css` and put both on `<html>`:

```html
<html data-palette="sage" data-style="calm">
```

## Packages

| Package | What |
| --- | --- |
| [`@yaykit/ui`](packages/ui) | The React primitives. |
| [`@yaykit/tokens`](packages/tokens) | Design tokens as CSS variables, plus the Tailwind CSS 4 theme. |
| [`@yaykit/mcp`](packages/mcp) | MCP server so AI assistants can find, add and check YaYKit parts. |

## Monorepo

| Path | What |
| --- | --- |
| `apps/docs` | Next.js 16 docs site with live demos and templates (port 3100). |
| `apps/storybook` | Storybook 10: every primitive state, theme switcher, axe panel (port 6006). |
| `packages/ui` | React primitives (`@yaykit/ui`). |
| `packages/tokens` | Design tokens (`@yaykit/tokens`). |
| `packages/mcp` | MCP server (`@yaykit/mcp`). |
| `packages/config` | Shared TypeScript config. |

## Develop

```bash
pnpm install
pnpm dev        # docs → http://localhost:3100
pnpm storybook  # → http://localhost:6006
pnpm test       # Vitest + Testing Library + axe (packages/ui)
pnpm build
pnpm typecheck
```

- **Behaviour tests** (`packages/ui/src/**/*.test.tsx`) use Testing Library with real keyboard and
  mouse events: focus handling, Escape, arrow keys, ARIA wiring.
- **Accessibility:** `expectNoA11yViolations()` runs axe on rendered primitives. Colour contrast
  can't be measured in jsdom, so it's checked in Storybook's Accessibility panel instead.

## Releasing

Releases use [Changesets](https://github.com/changesets/changesets) and npm trusted publishing:

1. Run `pnpm changeset`, pick the packages and the kind of change, and describe it in one line.
2. Push. GitHub opens a **Version packages** pull request.
3. Merge it. GitHub Actions publishes to npm with provenance; no npm token is stored anywhere.

## Tokens

Three layers:

1. **Raw values:** colours and sizes such as `--yay-tomato-600`. Primitives never use them directly.
2. **Semantic:** roles such as `--yay-color-primary` and `--yay-color-edge`, swapped per theme and palette.
3. **Details:** fine-tuning such as `--yay-edge-width` and `--yay-shadow-sticker`.

Tailwind utilities (`bg-primary`, `border-edge`, `shadow-sticker`, `rounded-sticker`, `ease-pop`,
`font-display`) are generated from the semantic layer.

## License

MIT
