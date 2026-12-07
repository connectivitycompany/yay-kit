/** One pull request with its files. Swap for your Git host's API. */
export const pr = {
  number: 128,
  title: "Add calm style and Sage palette",
  author: "Ani Martirosyan",
  from: "feat/calm-style",
  into: "main",
  opened: "2 hours ago",
  body: "Adds a calm shape style (no tilts, soft shadows) and the Sage palette from the brand refresh.\n\n**How to test:** open /themes, pick Sage, switch Shapes to Calm.",
  checks: [
    { name: "Typecheck", ok: true, time: "41s" },
    { name: "Unit tests (321)", ok: true, time: "1m 12s" },
    { name: "Build docs", ok: true, time: "2m 3s" },
    { name: "Visual tests", ok: false, time: "3m 40s", note: "2 screenshots changed on /themes" },
  ],
};

export const files = [
  {
    name: "packages/tokens/src/themes.css",
    old: `[data-palette="mono"] {
  --yay-color-primary: #111111;
  --yay-color-accent: #e2e2dc;
}`,
    new: `[data-palette="mono"] {
  --yay-color-primary: #111111;
  --yay-color-accent: #ffd84d;
}

[data-palette="sage"] {
  --yay-color-canvas: #f4f5f2;
  --yay-color-primary: #4d6b00;
  --yay-color-accent: #7b2d3b;
}`,
  },
  {
    name: "apps/docs/app/layout.tsx",
    old: `<html
  lang="en"
  data-theme="light"
  data-palette="mono"
>`,
    new: `<html
  lang="en"
  data-theme="light"
  data-palette="sage"
  data-style="calm"
>`,
  },
  {
    name: "packages/ui/src/components/alert.tsx",
    old: `const tapeTone = {
  info: "bg-sky",
  warning: "bg-accent",
  danger: "bg-danger",
};`,
    new: `const tapeTone = {
  info: "bg-sky",
  // a palette can set its own warning colour
  warning: "bg-[var(--yay-color-warning,var(--yay-color-accent))]",
  danger: "bg-danger",
};`,
  },
];
