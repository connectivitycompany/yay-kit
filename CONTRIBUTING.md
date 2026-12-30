# Contributing to YaYKit

Thanks for helping. Bug reports, fixes, better words and new ideas are all welcome.

## Report a bug

[Open an issue](https://github.com/connectivitycompany/yay-kit/issues) with the primitive's name, your browser, your YaYKit version and the smallest code that shows it. The "Open in StackBlitz" button on every primitive's page is a quick way to make one.

## Before a big change

For a new primitive or a change to how one works, open an issue first. It saves you work if we already have plans there. Small fixes can go straight to a pull request.

## Set it up

You need Node.js 20.9 or newer and pnpm 10.

```bash
git clone https://github.com/connectivitycompany/yay-kit.git
cd yay-kit
pnpm install
pnpm dev
```

- `packages/ui` has the primitives and hooks.
- `packages/tokens` has the colours, shapes and styles.
- `packages/mcp` has the command line and the AI server.
- `apps/docs` is the website. Guides are Markdown files in `apps/docs/guides`.

## How we write code

- Arrow functions, destructured props and named imports from `react`.
- React 19: `ref` is a normal prop, and `use(Context)` reads a context.
- Colours come from the theme, like `bg-surface`. Never a fixed colour, so every palette and dark mode keep working.
- It has to work with a keyboard, say what it is to a screen reader, and hold still when someone asks for less motion.
- Write it yourself. Don't copy from other libraries or paid kits, whatever their licence.

## Before you send it

```bash
pnpm typecheck
pnpm test
pnpm build
```

Add a test for what you fixed. If it changes a package, run `pnpm changeset` and write one sentence that a user of YaYKit would understand.

By sending a pull request you agree that your work is shared under the [MIT license](https://github.com/connectivitycompany/yay-kit/blob/main/LICENSE).
