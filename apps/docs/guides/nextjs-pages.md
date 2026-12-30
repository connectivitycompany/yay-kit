The older way of building with Next.js, with a `pages` folder. Everything works the same, only the files are elsewhere.

## Install YaYKit

```bash
npm install @yaykit/ui @yaykit/tokens
```

## Add the styles

```css styles/globals.css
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

## Load them once

`pages/_app.tsx` wraps every page, so it's the place for the CSS and for `<Toaster />`.

```tsx pages/_app.tsx
import type { AppProps } from "next/app";
import { Toaster } from "@yaykit/ui";
import "@/styles/globals.css";

const App = ({ Component, pageProps }: AppProps) => (
  <>
    <Component {...pageProps} />
    <Toaster />
  </>
);

export default App;
```

## Use it

```tsx pages/index.tsx
import { Badge, Button, toast } from "@yaykit/ui";

const Home = () => (
  <main className="flex items-center gap-3 p-10">
    <Button onClick={() => toast.success("Yay!")}>Say yay</Button>
    <Badge>New</Badge>
  </main>
);

export default Home;
```

The default look uses the fonts Bricolage Grotesque and Figtree. YaYKit doesn't load them for you, so until you do, people see their system font. The [styling guide](/guides/styling#fonts) shows how to add these or your own.
