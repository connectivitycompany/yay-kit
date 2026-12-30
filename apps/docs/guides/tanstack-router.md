TanStack Router with file-based routes, on Vite.

## Install YaYKit

```bash
npm install @yaykit/ui @yaykit/tokens
```

Tailwind CSS needs its Vite plugin. The starter has it when you pick Tailwind; otherwise follow [step two of the Vite guide](/guides/vite#install-yaykit-and-tailwind-css).

## Add the styles

```css src/styles.css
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

Import it in `src/routes/__root.tsx` with `import "../styles.css";`, if it isn't there yet.

## Use it

```tsx src/routes/index.tsx
import { createFileRoute, Link } from "@tanstack/react-router";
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

export const Route = createFileRoute("/")({ component: Home });
```

The default look uses the fonts Bricolage Grotesque and Figtree. YaYKit doesn't load them for you, so until you do, people see their system font. The [styling guide](/guides/styling#fonts) shows how to add these or your own.
