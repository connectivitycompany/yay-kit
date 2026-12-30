Works with Next.js 15 and 16. Primitives that need the browser already say `"use client"`, so you can put them straight into server components.

## Make a project

Skip this if you have one. Say yes to Tailwind CSS.

```bash
npx create-next-app@latest my-app --app --tailwind
```

## Install YaYKit

```bash
npm install @yaykit/ui @yaykit/tokens
```

## Add the styles

Replace what's in your global CSS file. With a `src` folder it's `src/app/globals.css`, and the `@source` path gets one more `../`.

```css app/globals.css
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

## Add the toasts and dialogs

Optional. `<Toaster />` shows what [toast](/primitives/toast) sends, and `<DialogHost />` shows the [dialogs you open from code](/primitives/dialog-host). Both go in the layout, once.

```tsx app/layout.tsx
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DialogHost, Toaster } from "@yaykit/ui";
import "./globals.css";

export const metadata: Metadata = { title: "My app" };

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="en" data-theme="light" suppressHydrationWarning>
    <body>
      {children}
      <Toaster />
      <DialogHost />
    </body>
  </html>
);

export default RootLayout;
```

## Use it

```tsx app/page.tsx
import Link from "next/link";
import { Badge, Button } from "@yaykit/ui";

const Page = () => (
  <main className="flex items-center gap-3 p-10">
    <Button>Say yay</Button>
    <Button asChild variant="paper">
      <Link href="/">A link that looks like a button</Link>
    </Button>
    <Badge>New</Badge>
  </main>
);

export default Page;
```

The default look uses the fonts Bricolage Grotesque and Figtree. YaYKit doesn't load them for you, so until you do, people see their system font. The [styling guide](/guides/styling#fonts) shows how to add these or your own. More about what runs where is in [server components](/guides/server-components).
