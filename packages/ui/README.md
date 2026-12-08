# @yaykit/ui

> Components that make you say yay.

300+ accessible React 19 components with a playful sticker look, styled with Tailwind CSS 4.
Works in Next.js, Vite and any other React 19 app. Right-to-left languages, dark mode and
keyboard use are built in.

**Docs and live demos:** https://yay-kit.vercel.app

## Install

```bash
npm install @yaykit/ui @yaykit/tokens
```

or `pnpm add`, `yarn add`, `bun add`. You also need `react` and `react-dom` 19, and Tailwind CSS 4.

## Set up the styles

Add these lines to your main CSS file, the one that already has `@import "tailwindcss"`:

```css
@import "tailwindcss";
@import "@yaykit/tokens/tokens.css";
@import "@yaykit/ui/styles.css";

/* let Tailwind see the classes the components use */
@source "../node_modules/@yaykit/ui/dist";
```

The `@source` path is relative to the CSS file. The example fits `app/globals.css` in Next.js
and `src/index.css` in Vite. In a monorepo, point it at wherever `node_modules/@yaykit/ui` sits.

## Use it

```tsx
import { Button, Badge } from "@yaykit/ui";

export function Hello() {
  return (
    <div className="flex items-center gap-3">
      <Button>Say yay</Button>
      <Badge>New</Badge>
    </div>
  );
}
```

Components that need the browser are marked `"use client"`, so you can import them straight
into Next.js server components.

## Dark mode and palettes

- **Dark mode:** put `data-theme="dark"` on `<html>`. To use Tailwind's `dark:` prefix with
  the same switch, add
  `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));` to your CSS.
- **Palettes:** add `@import "@yaykit/tokens/themes.css";` and put
  `data-palette="riso"` (or `pastel`, `night-market`, `mono`, `rosewood`, `spring`, `vivid`,
  `earth`) on `<html>` or any element.

## Class helper

```ts
import { cn } from "@yaykit/ui/lib/cn";
```

`cn` joins class names and resolves Tailwind conflicts, so the last class wins.

## AI assistants

[`@yaykit/mcp`](https://www.npmjs.com/package/@yaykit/mcp) lets Claude, Cursor, Codex and other
assistants search the kit and add components for you.

## License

MIT
