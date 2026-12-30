Dark mode is one attribute: `data-theme="dark"` on `<html>`. It also works on any part of a page.

## Follow the system, and remember a choice

[useDarkMode](/helpers/use-dark-mode) knows what the system wants, remembers what the person picked, and sets the attribute for you.

```tsx ThemeSwitch.tsx
"use client";

import { SegmentedControl, useDarkMode, type DarkModeChoice } from "@yaykit/ui";

const choices = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

export const ThemeSwitch = () => {
  const { mode, setMode } = useDarkMode();
  return <SegmentedControl aria-label="Theme" value={mode} onValueChange={(value) => setMode(value as DarkModeChoice)} options={choices} />;
};
```

## No flash on load

A server doesn't know the choice, so a dark page would start light for a moment. This runs before anything is drawn. Put it in the `<head>`:

```html
<script>
  try {
    const mode = JSON.parse(localStorage.getItem("yay-dark-mode"));
    const dark = mode === "dark" || (mode !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  } catch {}
</script>
```

In Next.js, add `suppressHydrationWarning` to `<html>`, because the script changes it before React starts.

## The dark: prefix

This line in your CSS makes Tailwind's `dark:` follow the same attribute instead of the system:

```css
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
```

You rarely need it. Classes like `bg-surface` and `text-fg` change by themselves.

## One dark part

```tsx
<section data-theme="dark" className="bg-canvas text-fg">
  Always dark, whatever the page does.
</section>
```
