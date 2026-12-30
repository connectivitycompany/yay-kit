Astro sends plain HTML and only wakes up the React parts you mark. YaYKit works both ways.

## Install

```bash
npm install @yaykit/ui @yaykit/tokens @astrojs/react react react-dom tailwindcss @tailwindcss/vite
```

```js astro.config.mjs
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
```

## Add the styles

```css src/styles/global.css
@import "tailwindcss";
@import "@yaykit/tokens/tokens.css";
@import "@yaykit/ui/styles.css";

/* lets Tailwind see the classes the primitives use */
@source "../../node_modules/@yaykit/ui/dist";

/* makes dark: follow data-theme="dark" */
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));

body {
  background: var(--yay-color-canvas);
  color: var(--yay-color-fg);
  font-family: var(--yay-font-body-stack);
}
```

## Make a piece that does something

Keep everything that works together in one React file. Astro starts each marked piece on its own, so a dialog's button and its content can't be two pieces.

```tsx src/components/SayYay.tsx
import { Button, toast, Toaster } from "@yaykit/ui";

export const SayYay = () => (
  <>
    <Button onClick={() => toast.success("Yay!")}>Say yay</Button>
    <Toaster />
  </>
);
```

## Use it

`client:load` makes a piece work in the browser. Things that only need to look right, like a badge, can go without.

```astro src/pages/index.astro
---
import { Badge } from "@yaykit/ui";
import { SayYay } from "../components/SayYay";
import "../styles/global.css";
---

<html lang="en" data-theme="light">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>My site</title>
  </head>
  <body>
    <main class="flex items-center gap-3 p-10">
      <SayYay client:load />
      <Badge>New</Badge>
    </main>
  </body>
</html>
```

The default look uses the fonts Bricolage Grotesque and Figtree. YaYKit doesn't load them for you, so until you do, people see their system font. The [styling guide](/guides/styling#fonts) shows how to add these or your own.
