# @yaykit/ui

[![YaYKit: primitives that make people say yay](https://raw.githubusercontent.com/connectivitycompany/yay-kit/main/.github/assets/banner-light.png)](https://yay-kit.vercel.app)

**[Live demos](https://yay-kit.vercel.app)** · **[Get started](https://yay-kit.vercel.app/getting-started)** · **[Changelog](https://yay-kit.vercel.app/changelog)** · **[GitHub](https://github.com/connectivitycompany/yay-kit)**

500 accessible React 19 primitives with a playful sticker look, styled with Tailwind CSS 4.
Works in Next.js, Vite and any other React 19 app. Right-to-left languages, dark mode and
keyboard use are built in.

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

/* let Tailwind see the classes the primitives use */
@source "../node_modules/@yaykit/ui/dist";
```

The `@source` path is relative to the CSS file. The example fits `app/globals.css` in Next.js
and `src/index.css` in Vite (with the official `@tailwindcss/vite` plugin, and the CSS file
imported once in `src/main.tsx`). In a monorepo, point it at wherever `node_modules/@yaykit/ui` sits.

## Use it

```tsx
import { AnimatedIcon, Badge, Button } from "@yaykit/ui";

export const Hello = () => (
  <div className="flex items-center gap-3">
    <Button>
      <AnimatedIcon name="heart" filled /> Say yay
    </Button>
    <Badge>New</Badge>
  </div>
);
```

Primitives that need the browser are marked `"use client"`, so you can import them straight
into Next.js server components.

## With shadcn/ui

In a shadcn/ui project, copy any primitive's source in and it takes on your theme:

```bash
npx shadcn@latest add https://yay-kit.vercel.app/r/date-picker.json
```

Your own `components/ui` files stay as they are. More on the [Command line](https://yay-kit.vercel.app/cli#shadcn) page.

## Browsers

Tested in Chrome 159 and in the engine of Safari 27, on a Mac. Edge, Brave and Opera run on Chrome's
engine. Firefox and real phones haven't had a full test yet.

## What's inside

| Part | What you get |
| --- | --- |
| [Primitives](https://yay-kit.vercel.app/primitives) | Buttons, forms, menus, calendars, charts, payments, AI and more, each with live demos |
| [Animated icons](https://yay-kit.vercel.app/icons) | 76 icons that act out what they mean, in any colour, as lines or softly filled |
| [Shaders](https://yay-kit.vercel.app/shaders) | 20 live backgrounds, from silk and brushed metal to foil and glitter, in your theme's colours |
| [Backgrounds](https://yay-kit.vercel.app/backgrounds) | 36 moving backdrops for heroes and sections |

The docs site also has [16 page sections](https://yay-kit.vercel.app/sections),
[16 app screens](https://yay-kit.vercel.app/ui) and [63 templates](https://yay-kit.vercel.app/templates)
built with this package. Copy them from the site or your terminal:

```bash
npx -y @yaykit/mcp template dashboard
```

## Make it yours

- **Dark mode:** put `data-theme="dark"` on `<html>`. To use Tailwind's `dark:` prefix with
  the same switch, add
  `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));` to your CSS.
- **Styles:** add `@import "@yaykit/tokens/looks.css";` and put `data-look="swiss"` (or `minimal`,
  `editorial`, `retro`, `pop-art`, `y2k`, `clay`, `cyberpunk`) on `<html>` for a whole look at once:
  colours, fonts, corners, shadows and background. See them on
  [Themes](https://yay-kit.vercel.app/themes), with the fonts each one needs.
- **Palettes:** add `@import "@yaykit/tokens/themes.css";` and put `data-palette="sage"` (or
  `rosewood`, `mono`, `black-white`, `cobalt`,
  `midnight`, `clinic`, `high-contrast`) on `<html>`
  or any element.
- **Shapes:** the default look is **Sticker Pop**: die-cut white edges, soft drops, a little tilt.
  Put `data-style="calm"` on `<html>` for flat, straight shapes, `"block"` for square corners with a
  hard shadow, or `"pebble"` for very round, soft ones. All work with any palette.
- **Colour ramps:** add `@import "@yaykit/tokens/colors.css";` for 13 extra hues
  (`bg-rosewood-600`…).

The docs site uses `data-palette="sage" data-style="calm"`, so set both to match it. Build your
own palette on the [Themes](https://yay-kit.vercel.app/themes) page.

## Class helper

```ts
import { cn } from "@yaykit/ui/lib/cn";
```

`cn` joins class names and resolves Tailwind conflicts, so the last class wins.

## AI assistants

[`@yaykit/mcp`](https://www.npmjs.com/package/@yaykit/mcp) lets Claude, Cursor, VS Code, Codex and
other assistants find, add and check YaYKit primitives, sections, screens and templates for you. Setup for
each app is on the [For AI agents](https://yay-kit.vercel.app/mcp) page.

## License

MIT
