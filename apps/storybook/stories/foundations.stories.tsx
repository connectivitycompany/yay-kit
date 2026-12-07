import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Foundations/Tokens",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const colors = [
  ["canvas", "Page background"],
  ["surface", "Cards, inputs"],
  ["sunken", "Trays, wells"],
  ["fg", "Main text"],
  ["fg-muted", "Secondary text"],
  ["line", "Borders, cut lines"],
  ["edge", "Sticker die-cut edge"],
  ["primary", "Main action (tomato)"],
  ["accent", "Highlight (sun)"],
  ["success", "Positive (mint)"],
  ["danger", "Errors, destructive"],
  ["focus", "Focus ring"],
] as const;

export const Colors: Story = {
  render: () => (
    <div className="grid w-full max-w-4xl grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {colors.map(([name, use]) => (
        <div key={name} className="flex flex-col gap-2">
          <div
            className="h-20 rounded-sticker border-[3px] border-edge shadow-sticker"
            style={{ background: `var(--yay-color-${name})` }}
          />
          <code className="font-mono text-sm font-semibold">--yay-color-{name}</code>
          <span className="text-sm text-fg-muted">{use}</span>
        </div>
      ))}
    </div>
  ),
};

export const Typography: Story = {
  render: () => (
    <div className="flex max-w-3xl flex-col gap-6">
      <p className="font-display text-6xl font-extrabold leading-none tracking-[-0.045em]">
        Display — Bricolage Grotesque
      </p>
      <p className="font-display text-3xl font-bold tracking-[-0.03em]">Heading — bold, tight tracking</p>
      <p className="max-w-[60ch] text-lg leading-relaxed">
        Body — Figtree. Friendly and very readable at small sizes, so it works for long text and
        form labels.
      </p>
      <p className="font-display text-xs font-bold uppercase tracking-[0.1em] text-fg-muted">
        Label — uppercase, loose tracking
      </p>
    </div>
  ),
};

export const ShadowsAndShape: Story = {
  name: "Shadows & shape",
  render: () => (
    <div className="flex flex-wrap items-end gap-10">
      {(["sticker", "sticker-lift", "sticker-press"] as const).map((s) => (
        <div key={s} className="flex flex-col items-center gap-3">
          <div
            className="size-28 rounded-card border-[3px] border-edge bg-surface"
            style={{ boxShadow: `var(--yay-shadow-${s})` }}
          />
          <code className="font-mono text-sm">shadow-{s}</code>
        </div>
      ))}
    </div>
  ),
};
