Every colour, corner, shadow and font comes from a CSS variable. Change the variable and all primitives follow.

## Use the theme's names

Tailwind classes with a job in their name, instead of a fixed colour, keep working in dark mode and every palette.

- `bg-canvas` is the page, `bg-surface` a card on it, `bg-sunken` something pressed in.
- `text-fg` is normal text, `text-fg-muted` quieter text.
- `bg-primary` goes with `text-on-primary`. The same pairs exist for `accent`, `success` and `danger`.
- `border-line` is a thin divider, `border-edge` the outline of a sticker.
- `rounded-sticker` and `rounded-card` are the corners, `shadow-sticker` the shadow.
- `font-display` is for headings and `font-body` for text.

```tsx
<div className="rounded-card border border-line bg-surface p-6 text-fg shadow-sticker">
  <h2 className="font-display text-xl font-bold">Your plan</h2>
  <p className="text-fg-muted">Renews in March.</p>
</div>
```

## Your own colours

Put your values after the imports, once for light and once for dark. These ten are enough for a full palette. The [Themes page](/themes) can make them for you and checks the contrast.

```css your main CSS file
:root,
[data-theme="light"] {
  --yay-color-canvas: #f5f7fa;
  --yay-color-surface: #ffffff;
  --yay-color-fg: #0d1b2e;
  --yay-color-fg-muted: #4b5b73;
  --yay-color-primary: #1746a2;
  --yay-color-primary-hover: #10347c;
  --yay-color-on-primary: #ffffff;
  --yay-color-accent: #f2b632;
  --yay-color-accent-hover: #dba01d;
  --yay-color-on-accent: #0d1b2e;
}

[data-theme="dark"] {
  --yay-color-primary: #8fb4ff;
  --yay-color-primary-hover: #b0caff;
  --yay-color-on-primary: #0d1b2e;
}
```

## Corners, outlines and speed

```css your main CSS file
:root {
  --yay-radius-sticker: 8px;
  --yay-radius-card: 12px;
  --yay-edge-width: 1px;
  /* 1.125 makes all text sizes 12.5% bigger */
  --yay-type-scale: 1;
  /* the speed of presses and of bigger moves */
  --yay-duration-quick: 140ms;
  --yay-duration-base: 300ms;
}
```

## Fonts

Load any font you like, then name it in the two font variables. This is Next.js:

```tsx app/layout.tsx
import { Bricolage_Grotesque, Figtree } from "next/font/google";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const body = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

// then: <html className={`${display.variable} ${body.variable}`}>
```

Anywhere else, load the font your usual way and set:

```css your main CSS file
:root {
  --yay-font-display-stack: "Your Heading Font", sans-serif;
  --yay-font-body-stack: "Your Text Font", sans-serif;
}
```

## A whole look at once

Eight ready-made styles change colours, fonts, corners and shadows together. See them on the [Themes page](/themes).

```css your main CSS file
@import "@yaykit/tokens/looks.css";
```

```html
<html data-look="editorial">
```

## One piece only

Every primitive takes `className`, and yours wins over the built-in classes.

```tsx
<Button className="rounded-full bg-accent text-on-accent">Just this one</Button>
```
