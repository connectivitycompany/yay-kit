React Router 7 and later as a framework, which is also where Remix apps go. The starter comes with Tailwind CSS.

## Make a project

Skip this if you have one.

```bash
npx create-react-router@latest my-app
```

## Install YaYKit

```bash
npm install @yaykit/ui @yaykit/tokens
```

## Add the styles

```css app/app.css
@import "tailwindcss";
@import "@yaykit/tokens/tokens.css";
@import "@yaykit/ui/styles.css";

/* lets Tailwind see the classes the primitives use */
@source "../node_modules/@yaykit/ui/dist";

/* makes dark: follow data-theme="dark" */
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));

body {
  background: var(--yay-color-canvas);
  color: var(--yay-color-fg);
  font-family: var(--yay-font-body-stack);
}
```

`app/root.tsx` already imports this file. To set dark mode or show toasts, add `data-theme` to its `<html>` and `<Toaster />` at the end of its `<body>`.

## Use it

```tsx app/routes/home.tsx
import { Link } from "react-router";
import { Badge, Button } from "@yaykit/ui";

const Home = () => (
  <main className="flex items-center gap-3 p-10">
    <Button>Say yay</Button>
    <Button asChild variant="paper">
      <Link to="/">A link that looks like a button</Link>
    </Button>
    <Badge>New</Badge>
  </main>
);

export default Home;
```

The default look uses the fonts Bricolage Grotesque and Figtree. YaYKit doesn't load them for you, so until you do, people see their system font. The [styling guide](/guides/styling#fonts) shows how to add these or your own.
