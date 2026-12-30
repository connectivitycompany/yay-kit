A browser extension or a widget on someone else's site needs a shadow root, so their CSS can't reach your pieces and yours can't reach their page. This guide uses Vite; the idea is the same elsewhere.

## Put the CSS inside

`?inline` gives you the CSS as text instead of adding it to the page. Two boxes go into the shadow root: one for your app, one for menus and dialogs. Both carry `data-theme`, because the colours hang on it.

```tsx src/embed.tsx
import { createRoot } from "react-dom/client";
import { EnvironmentProvider } from "@yaykit/ui";
import styles from "./index.css?inline";
import { Widget } from "./Widget";

const host = document.createElement("div");
document.body.append(host);
const shadow = host.attachShadow({ mode: "open" });

const style = document.createElement("style");
style.textContent = styles;
const app = document.createElement("div");
const overlays = document.createElement("div");
app.dataset.theme = "light";
overlays.dataset.theme = "light";
shadow.append(style, app, overlays);

// Browsers ignore @property inside a shadow root, and Tailwind's shadows and transforms need it
const properties = document.createElement("style");
properties.textContent = (styles.match(/@property[^{]+\{[^}]*\}/g) ?? []).join("\n");
document.head.append(properties);

createRoot(app).render(
  <EnvironmentProvider portalContainer={overlays}>
    <Widget />
  </EnvironmentProvider>,
);
```

## Write the widget as usual

[Environment Provider](/primitives/environment-provider) sends every overlay to the second box, so they keep their styles.

```tsx src/Widget.tsx
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@yaykit/ui";

export const Widget = () => (
  <Dialog>
    <DialogTrigger asChild>
      <Button>Need help?</Button>
    </DialogTrigger>
    <DialogContent>
      <DialogTitle>How can we help?</DialogTitle>
      <DialogDescription>This dialog lives in the shadow root too.</DialogDescription>
    </DialogContent>
  </Dialog>
);
```

## Good to know

- Styles for `body` in your CSS file do nothing in there. Put background, colour and font on your own box.
- Sizes in `rem` follow the page around it. On a site with a tiny root font size, your widget is tiny too.
- Fonts have to be loaded by the page itself: `@font-face` inside a shadow root is ignored.
