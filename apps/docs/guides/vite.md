A plain React app with Vite.

## Make a project

Skip this if you have one.

```bash
npm create vite@latest my-app -- --template react-ts
```

## Install YaYKit and Tailwind CSS

```bash
npm install @yaykit/ui @yaykit/tokens tailwindcss @tailwindcss/vite
```

```ts vite.config.ts
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({ plugins: [react(), tailwindcss()] });
```

## Add the styles

Replace what's in `src/index.css`. The starter's `src/App.css` can go.

```css src/index.css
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

## Use it

```tsx src/App.tsx
import { Badge, Button, toast, Toaster } from "@yaykit/ui";

const App = () => (
  <main className="flex items-center gap-3 p-10">
    <Button onClick={() => toast.success("Yay!")}>Say yay</Button>
    <Badge>New</Badge>
    <Toaster />
  </main>
);

export default App;
```

The default look uses the fonts Bricolage Grotesque and Figtree. YaYKit doesn't load them for you, so until you do, people see their system font. The [styling guide](/guides/styling#fonts) shows how to add these or your own.
