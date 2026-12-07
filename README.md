# YaYKit

> Components that make you say yay.

An open-source, accessible React UI kit for Next.js with a **Sticker Pop** personality: die-cut white edges, soft drops, a little tilt and bounce. The component ideas and structure follow established patterns, but the visual style is YaYKit's own.

## Monorepo

| Path | What |
|---|---|
| `apps/docs` | Next.js 16 docs + live showcase (port 3100) |
| `apps/storybook` | Storybook 10: every component state, theme switcher, axe panel (port 6006) |
| `packages/ui` | React components (`@yaykit/ui`) |
| `packages/tokens` | Design tokens as CSS variables + Tailwind v4 theme (`@yaykit/tokens`) |
| `packages/config` | Shared TypeScript config |

## Develop

```bash
pnpm install
pnpm dev        # docs → http://localhost:3100
pnpm storybook  # → http://localhost:6006
pnpm test       # Vitest + Testing Library + axe (packages/ui)
pnpm build
pnpm typecheck
```

## Testing

- **Behaviour**: `packages/ui/src/**/*.test.tsx` use Testing Library with real keyboard and mouse
  events (`user-event`): focus handling, Escape, arrow keys, ARIA wiring.
- **Accessibility**: `expectNoA11yViolations()` runs axe on rendered components. Colour contrast
  can't be measured in jsdom, so it's checked in Storybook's Accessibility panel instead.

## Tokens

Three layers:

1. **Primitives:** `--yay-tomato-600`, `--yay-cream-100` … never used directly by components
2. **Semantic:** `--yay-color-primary`, `--yay-color-edge` … swapped per theme (`data-theme="dark"`)
3. **Component:** `--yay-edge-width`, `--yay-shadow-sticker` …

Tailwind utilities (`bg-primary`, `border-edge`, `shadow-sticker`, `rounded-sticker`, `ease-pop`, `font-display`) are generated from the semantic layer.

## License

MIT
