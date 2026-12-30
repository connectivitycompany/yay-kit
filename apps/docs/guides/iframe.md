Handy for a live preview, or a page editor: your pieces in a frame, with your app still in charge of them.

## Draw into the frame

React can draw into another document. [Environment Provider](/primitives/environment-provider) then keeps menus and dialogs in there as well.

```tsx src/Frame.tsx
import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { EnvironmentProvider } from "@yaykit/ui";
import styles from "./index.css?inline";

const blank = `<!doctype html><html data-theme="light"><head><style>${styles}</style></head><body></body></html>`;

export const Frame = ({ title, children }: { title: string; children: ReactNode }) => {
  const [body, setBody] = useState<HTMLElement | null>(null);
  return (
    <>
      <iframe title={title} srcDoc={blank} onLoad={(event) => setBody(event.currentTarget.contentDocument?.body ?? null)} className="h-96 w-full rounded-card border border-line" />
      {body
        ? createPortal(
            <EnvironmentProvider portalContainer={body} ownerDocument={body.ownerDocument}>
              {children}
            </EnvironmentProvider>,
            body,
          )
        : null}
    </>
  );
};
```

## Use it

```tsx src/Preview.tsx
import { Button, Popover, PopoverContent, PopoverTrigger } from "@yaykit/ui";
import { Frame } from "./Frame";

export const Preview = () => (
  <Frame title="Preview">
    <div className="p-6">
      <Popover>
        <PopoverTrigger asChild>
          <Button>Open</Button>
        </PopoverTrigger>
        <PopoverContent>I'm in the frame.</PopoverContent>
      </Popover>
    </div>
  </Frame>
);
```

## Good to know

- `?inline` is Vite's way to get CSS as text. In Next.js, put a `<link>` to a built CSS file in the frame's head instead.
- Breakpoints such as `sm:` look at the frame's width, so you can show the phone layout by making the frame narrow.
- For dark mode, set `data-theme` on the frame's own `<html>`.
