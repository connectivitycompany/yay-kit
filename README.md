<p align="center">
<a href="https://yaykit.co">
<picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.png">
<img alt="YaYKit: primitives that make people say yay. A free, accessible React 19 UI kit for Tailwind CSS 4." src=".github/assets/banner-light.png">
</picture>
</a>
</p>

<div align="center">

[![npm version](https://img.shields.io/npm/v/%40yaykit%2Fui?label=%40yaykit%2Fui&color=4d6b00)](https://www.npmjs.com/package/@yaykit/ui) [![Tests](https://github.com/connectivitycompany/yay-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/connectivitycompany/yay-kit/actions/workflows/ci.yml) [![React 19](https://img.shields.io/badge/React-19-1f706b)](https://react.dev) [![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-1f706b)](https://tailwindcss.com) [![MIT license](https://img.shields.io/badge/license-MIT-7d2b3a)](LICENSE)

**[Live demos](https://yaykit.co)** &nbsp;·&nbsp; **[Get started](https://yaykit.co/getting-started)** &nbsp;·&nbsp; **[Primitives](https://yaykit.co/primitives)** &nbsp;·&nbsp; **[Templates](https://yaykit.co/templates)** &nbsp;·&nbsp; **[Changelog](https://yaykit.co/changelog)**

</div>

YaYKit is a free, open-source UI kit for Next.js, Vite and any other React 19 app. Install the primitives from npm, or copy whole sections, screens and sites and make them yours.

## What's inside

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://yaykit.co/primitives"><img src=".github/assets/primitives.jpg" alt="Buttons, badges, fields, avatars and tabs from the kit"></a>
      <h3><a href="https://yaykit.co/primitives">500+ primitives</a></h3>
      Buttons to calendars, charts, payments and AI, each with live demos, props and accessibility notes.
    </td>
    <td width="50%" valign="top">
      <a href="https://yaykit.co/sections"><img src=".github/assets/sections.jpg" alt="A pricing section that prints a live receipt"></a>
      <h3><a href="https://yaykit.co/sections">76 sections</a></h3>
      Parts of a page: openings, prices, questions, contact and footers. One file each.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://yaykit.co/ui"><img src=".github/assets/screens.jpg" alt="A kitchen timer screen with a dial you wind up"></a>
      <h3><a href="https://yaykit.co/ui">16 app screens</a></h3>
      Working screens for money, health, home, travel and work. One file each.
    </td>
    <td width="50%" valign="top">
      <a href="https://yaykit.co/templates"><img src=".github/assets/templates.jpg" alt="A landing page template for a sticker shop"></a>
      <h3><a href="https://yaykit.co/templates">63 templates</a></h3>
      Whole Next.js sites: shops, dashboards, booking, courses and landing pages.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://yaykit.co/shaders"><img src=".github/assets/shaders.jpg" alt="Four live backgrounds: foil, marbling, misprint and satin stitch"></a>
      <h3><a href="https://yaykit.co/shaders">Shaders</a></h3>
      Foil, marbling, thread and glitter, painted live in your theme's colours.
    </td>
    <td width="50%" valign="top">
      <a href="https://yaykit.co/icons"><img src=".github/assets/icons.jpg" alt="A grid of pink line icons with a soft fill"></a>
      <h3><a href="https://yaykit.co/icons">231 animated icons</a></h3>
      Icons that act out what they mean, in any colour, as lines or softly filled.
    </td>
  </tr>
</table>

- **Helpers:** [160+ React hooks and small functions](https://yaykit.co/helpers) for storage, timers, dates, prices, forms and color, each with a live example.
- **Guides:** [step by step](https://yaykit.co/guides) for Next.js, Vite, React Router, TanStack Router, Astro and Storybook, plus forms, testing and theming.
- **Figma:** [the theme as variables](https://yaykit.co/figma), in light and dark.
- **Accessible:** built for keyboards and screen readers, and still for people who ask for less motion.
- **For AI apps too:** [24 primitives](https://yaykit.co/ai) for voice, prompts, agents and answers with sources. They work with any model.
- **Every language:** right-to-left layouts are built in.
- **Your look:** light and dark, [eight complete styles](https://yaykit.co/themes), eight palettes, five seasons, four shapes, or [build your own theme](https://yaykit.co/themes).
- **Emails too:** [20 of them, from invoices to weekly reports](https://yaykit.co/emails) in your theme's colours.
- **Try before you install:** change any demo's code right on its page, or open it in StackBlitz.
- **Ready for AI assistants:** every primitive, section and screen has a **Copy for AI** button, and Claude, Cursor, VS Code and Codex can find, add and check YaYKit code.

## Quick start

You need React 19 and Tailwind CSS 4.

**1. Install**

```bash
npm install @yaykit/ui @yaykit/tokens
```

**2. Add the styles** to your main CSS file (`app/globals.css` in Next.js, `src/index.css` in Vite):

```css
@import "tailwindcss";
@import "@yaykit/tokens/tokens.css";
@import "@yaykit/ui/styles.css";

/* let Tailwind see the classes the primitives use */
@source "../node_modules/@yaykit/ui/dist";
```

**3. Say yay**

```tsx
import { AnimatedIcon, Badge, Button } from "@yaykit/ui";

const Page = () => (
  <main className="flex items-center gap-3 p-10">
    <Button>
      <AnimatedIcon name="heart" filled /> Say yay
    </Button>
    <Badge>New</Badge>
  </main>
);

export default Page;
```

Steps for pnpm, yarn, bun, Next.js and Vite are on the
[Get started](https://yaykit.co/getting-started) page.

## With shadcn/ui

In a shadcn/ui project, copy any primitive's source in and it takes on your theme:

```bash
npx shadcn@latest add https://yaykit.co/r/date-picker.json
```

Your own `components/ui` files stay as they are. More on the [Command line](https://yaykit.co/cli#shadcn) page.

## Make it yours

The default look is **Sticker Pop**: white die-cut edges, soft shadows and a little tilt. The
pictures above use the **Sage** palette with flat, straight **Calm** shapes. To match them, import
the palettes and set both on `<html>`:

```css
@import "@yaykit/tokens/themes.css";
```

```html
<html data-palette="sage" data-style="calm">
```

<details>
<summary><b>Dark mode, all palettes and extra colours</b></summary>

<br>

**Dark mode:** put `data-theme="dark"` on `<html>`. To make Tailwind's `dark:` prefix follow it, add:

```css
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
```

**Styles:** a whole look in one setting. Import `@yaykit/tokens/looks.css` and set `data-look` to
`minimal`, `swiss`, `editorial`, `retro`, `pop-art`, `y2k`, `clay` or `cyberpunk`.
Each sets the colours, fonts, corners, shadows and background, so leave `data-palette` and `data-style`
off. The [Themes](https://yaykit.co/themes) page lets you try each one and lists the fonts to install.

**Palettes:** set `data-palette` to `sage`, `rosewood`, `mono`, `black-white`, `cobalt`, `midnight`, `clinic` or `high-contrast`. Leave it out for the default.

**Shapes:** set `data-style` to `calm` (flat and straight), `block` (square corners, an ink outline and
a hard shadow) or `pebble` (very round and soft). Leave it out for Sticker Pop.

**Seasons:** set `data-season` to `winter`, `spring`, `summer`, `autumn` or `launch`. It changes the
colours and lets something drift behind the page, over any palette.

**Extra colours:** 13 more hues for charts, tags and illustrations, such as `bg-rosewood-600`:

```css
@import "@yaykit/tokens/colors.css";
```

See them all on the [Themes](https://yaykit.co/themes) and
[Colors](https://yaykit.co/colors) pages.

</details>

## Copy from your terminal

Nothing to install. The files land in your project, ready to edit:

```bash
npx -y @yaykit/mcp search date picker     # find something in plain words
npx -y @yaykit/mcp section live-receipt   # copy a page section
npx -y @yaykit/mcp screen fuse-box        # copy an app screen
npx -y @yaykit/mcp template dashboard     # copy a whole site
```

Everything it can do is on the [Command line](https://yaykit.co/cli) page.

## Use it with your AI assistant

Connect the YaYKit server, then ask for what you want: *"Build a booking page with YaYKit."*
In Claude Code:

```bash
claude mcp add --transport http yaykit https://yaykit.co/api/mcp
```

Setup for the Claude app, Cursor, VS Code and Codex is on the
[For AI agents](https://yaykit.co/mcp) page.

Or give it our [skills](https://yaykit.co/skills): twelve of them, for design, UI/UX, accessibility, forms, React,
Next.js, TypeScript, clean code, code review, tests, security and speed. They work with or without YaYKit.

```bash
npx skills add connectivitycompany/yay-kit --skill '*'
```

## Browsers

Every page of the site is tested in Chrome 159 and in the engine of Safari 27, on a Mac. Edge, Brave and
Opera run on Chrome's engine. Firefox and real phones haven't had a full test yet, so if something
looks off there, [tell us](https://github.com/connectivitycompany/yay-kit/issues).

## Packages

| Package | Version | What it is |
| --- | --- | --- |
| [`@yaykit/ui`](packages/ui) | [![npm](https://img.shields.io/npm/v/%40yaykit%2Fui?label=&color=4d6b00)](https://www.npmjs.com/package/@yaykit/ui) | The React primitives |
| [`@yaykit/tokens`](packages/tokens) | [![npm](https://img.shields.io/npm/v/%40yaykit%2Ftokens?label=&color=4d6b00)](https://www.npmjs.com/package/@yaykit/tokens) | Colours, type, shape and motion as CSS variables, with a Tailwind theme |
| [`@yaykit/mcp`](packages/mcp) | [![npm](https://img.shields.io/npm/v/%40yaykit%2Fmcp?label=&color=4d6b00)](https://www.npmjs.com/package/@yaykit/mcp) | The command line and the server for AI assistants |

## Work on YaYKit

You need Node 20.9 or newer and pnpm.

```bash
pnpm install
pnpm dev         # docs site at http://localhost:3100
pnpm storybook   # every primitive's states at http://localhost:6006
pnpm test
pnpm typecheck
pnpm build
```

<details>
<summary><b>What's in this repository</b></summary>

<br>

| Folder | What it is |
| --- | --- |
| `apps/docs` | The docs site, with every demo, section, screen and template (Next.js 16) |
| `apps/storybook` | Storybook 10, with a theme switcher and an accessibility panel |
| `packages/ui` | The primitives |
| `packages/tokens` | The design tokens |
| `packages/mcp` | The command line and MCP server |
| `packages/config` | Shared TypeScript settings |

</details>

<details>
<summary><b>How primitives are tested</b></summary>

<br>

- **Behaviour:** Testing Library with real keyboard and mouse events, covering focus, Escape, arrow keys and labels.
- **Accessibility:** `expectNoA11yViolations()` runs axe on rendered primitives. Colour contrast can't
  be measured there, so check it in Storybook's Accessibility panel.

</details>

<details>
<summary><b>How a release goes out</b></summary>

<br>

1. Run `pnpm changeset`, pick the packages and the kind of change, and describe it in one line.
2. Push. GitHub opens a **Version packages** pull request.
3. Merge it. GitHub Actions publishes to npm with provenance, and no npm token is stored anywhere.

</details>

Found a bug or missing something? [Open an issue](https://github.com/connectivitycompany/yay-kit/issues).

## License

[MIT](LICENSE). Free for personal and commercial work.
