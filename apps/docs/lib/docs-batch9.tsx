"use client";

import { useState } from "react";
import {
  AspectRatio,
  Avatar,
  AvatarFallback,
  Badge,
  Bleed,
  Box,
  Button,
  Calendar,
  Card,
  Center,
  Checkmark,
  ClientOnly,
  Container,
  DatePicker,
  DialogDescription,
  DirectionProvider,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  EnvironmentProvider,
  Field,
  Flex,
  Float,
  For,
  FormatByte,
  FormatNumber,
  Grid,
  Group,
  Icon,
  LinkBox,
  LinkOverlay,
  LocaleProvider,
  NumberInput,
  Presence,
  Radiomark,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  SegmentedControl,
  Show,
  Slider,
  Stack,
  Switch,
  Label,
  Text,
  Theme,
  Wrap,
  toast,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

/* ---- helpers --------------------------------------------------------------- */

const Chip = ({ c = "bg-accent text-on-accent", children }: { c?: string; children: React.ReactNode }) => (
  <span className={`grid min-h-10 place-items-center rounded-[12px] border-[3px] border-edge px-3 font-display font-extrabold shadow-sticker ${c}`}>{children}</span>
);
const tones = ["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success", "bg-surface text-fg"];
const Star = () => (
  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" /></svg>
);
const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
const Heart = () => (
  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
);

/* ---- demos ------------------------------------------------------------------ */

function PresenceDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div className="flex flex-col items-center gap-4">
      <Button variant="paper" onClick={() => setOpen((o) => !o)}>{open ? "Hide" : "Show"} the sticker</Button>
      <div className="grid h-24 place-items-center">
        <Presence present={open}>
          <div className="data-[state=open]:animate-yay-pop-in data-[state=closed]:animate-yay-pop-out motion-reduce:animate-none">
            <Chip c="bg-primary text-on-primary">I leave gracefully</Chip>
          </div>
        </Presence>
      </div>
    </div>
  );
}

function ThemeDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      {(["light", "dark"] as const).map((mode) => (
        <Theme key={mode} appearance={mode} className="flex flex-col gap-4 rounded-card border-[3px] border-edge p-5 shadow-sticker">
          <p className="font-display text-lg font-extrabold capitalize">{mode} sticker sheet</p>
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor={`th-${mode}`}>Glitter</Label>
            <Switch id={`th-${mode}`} defaultChecked />
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm">Open a {mode} dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogTitle>I follow my Theme</DialogTitle>
              <DialogDescription>Overlays opened inside a Theme wear the same theme.</DialogDescription>
            </DialogContent>
          </Dialog>
        </Theme>
      ))}
    </div>
  );
}

function LocaleDemo() {
  const [locale, setLocale] = useState("de-DE");
  return (
    <div className="flex flex-col items-center gap-5">
      <SegmentedControl
        aria-label="Locale"
        size="sm"
        value={locale}
        onValueChange={setLocale}
        options={[
          { value: "en-US", label: "en-US" },
          { value: "de-DE", label: "de-DE" },
          { value: "ja-JP", label: "ja-JP" },
          { value: "ar-EG", label: "ar-EG" },
        ]}
      />
      <LocaleProvider locale={locale}>
        <div className="grid w-full max-w-md gap-4 rounded-card border-2 border-dashed border-line p-5">
          <p className="text-sm text-fg-muted">Everything below reads the provider — no locale props.</p>
          <p className="font-display text-2xl font-extrabold">
            <FormatNumber value={1234.5} style="currency" currency="EUR" /> · <FormatByte value={1_500_000} />
          </p>
          <Field label="Delivery date"><DatePicker defaultValue={new Date(2026, 10, 27)} /></Field>
          <Field label="Price"><NumberInput defaultValue={4.5} step={0.5} formatOptions={{ style: "currency", currency: "EUR" }} /></Field>
        </div>
      </LocaleProvider>
    </div>
  );
}

function EnvDemo() {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  return (
    <div className="flex w-full flex-col gap-4">
      <EnvironmentProvider portalContainer={host}>
        <Dialog modal={false}>
          <DialogTrigger asChild>
            <Button variant="paper">Open into the box below</Button>
          </DialogTrigger>
          <DialogContent className="absolute">
            <DialogTitle>Portalled into the box</DialogTitle>
            <DialogDescription>Not into document.body — handy for iframes and shadow DOM.</DialogDescription>
          </DialogContent>
        </Dialog>
      </EnvironmentProvider>
      <div ref={setHost} className="relative h-64 overflow-hidden rounded-card border-2 border-dashed border-line [&_[data-slot=dialog-overlay]]:absolute" />
    </div>
  );
}

/* ---- docs -------------------------------------------------------------------- */

const one = (
  importLine: string,
  title: string,
  code: string,
  render: () => React.ReactNode,
  a11y: string[],
  props: ComponentDoc["props"],
  opts: { description?: string; align?: "start" | "center"; propsFor?: string } = {},
): ComponentDoc => ({
  importLine,
  sections: [{ id: "example", title, description: opts.description, code, render, align: opts.align }],
  a11y,
  props,
  propsFor: opts.propsFor,
});

export const batch9Docs: Record<string, ComponentDoc> = {
  box: one(
    `import { Box } from "@yaykit/ui";`,
    "The plain building block",
    `<Box as="section" aria-label="Featured" className="rounded-card bg-sunken p-6">…</Box>`,
    () => <Box as="section" aria-label="Featured" className="w-full rounded-card bg-sunken p-6 text-center font-display font-bold">A Box rendered as a &lt;section&gt;</Box>,
    ["Pick the right element with `as` so the page has real structure."],
    [{ name: "as", type: "ElementType", default: `"div"`, description: "Element to render." }, { name: "asChild", type: "boolean", description: "Style your own child." }],
  ),
  center: one(
    `import { Center } from "@yaykit/ui";`,
    "Centred both ways",
    `<Center className="h-40"><Badge>Centred</Badge></Center>
<Center absolute>…</Center>   // over a positioned parent`,
    () => (
      <div className="relative grid w-full gap-4 sm:grid-cols-2">
        <Center className="h-40 rounded-card border-2 border-dashed border-line"><Chip>Centred</Chip></Center>
        <div className="relative h-40 rounded-card bg-[linear-gradient(135deg,var(--yay-color-sky),var(--yay-color-success))]"><Center absolute><Chip c="bg-surface text-fg">Absolute</Chip></Center></div>
      </div>
    ),
    ["Purely visual — no effect on reading order."],
    [{ name: "inline", type: "boolean", description: "inline-flex instead of flex." }, { name: "absolute", type: "boolean", description: "Centre over the positioned parent." }],
    { align: "start" },
  ),
  container: one(
    `import { Container } from "@yaykit/ui";`,
    "Page widths",
    `<Container size="md">…</Container>`,
    () => (
      <div className="flex w-full flex-col gap-2 rounded-card bg-sunken py-3">
        {(["sm", "md", "lg"] as const).map((s) => (
          <Container key={s} size={s}><div className="rounded-[10px] border-2 border-edge bg-surface py-1.5 text-center font-mono text-xs">size=&quot;{s}&quot;</div></Container>
        ))}
      </div>
    ),
    ["Keeps line length readable on wide screens."],
    [{ name: "size", type: `"sm" | "md" | "lg" | "xl" | "full"`, default: `"lg"`, description: "Max width." }, { name: "asChild", type: "boolean", description: "Style your own element (e.g. <main>)." }],
    { align: "start" },
  ),
  stack: one(
    `import { Stack } from "@yaykit/ui";`,
    "Even spacing, optional cut lines",
    `<Stack gap={3} separator>
  <Item />
  <Item />
</Stack>`,
    () => (
      <div className="grid w-full gap-8 sm:grid-cols-2">
        <Stack gap={3} separator className="rounded-card border-2 border-line bg-surface p-4">
          <span className="font-display font-bold">Smug cats</span>
          <span className="font-display font-bold">Tiny cacti</span>
          <span className="font-display font-bold">Pizza party</span>
        </Stack>
        <Stack direction="row" gap={3} separator><Chip>A</Chip><Chip c={tones[0]}>B</Chip><Chip c={tones[2]}>C</Chip></Stack>
      </div>
    ),
    ["Separators are decorative and hidden from screen readers."],
    [
      { name: "direction", type: `"column" | "row"`, default: `"column"`, description: "Direction." },
      { name: "gap", type: "number | string", default: "4", description: "Steps of 4px, or any CSS length." },
      { name: "separator", type: "boolean", default: "false", description: "Dashed cut line between children." },
      { name: "align / justify", type: "string", description: "Alignment." },
    ],
    { align: "start" },
  ),
  flex: one(
    `import { Flex } from "@yaykit/ui";`,
    "A flexible row",
    `<Flex justify="between" align="center" gap={3}>…</Flex>`,
    () => (
      <Flex justify="between" align="center" gap={3} className="w-full flex-wrap rounded-card border-2 border-dashed border-line p-4">
        <Chip c={tones[0]}>Logo</Chip>
        <Flex gap={2}><Chip c={tones[3]}>Packs</Chip><Chip c={tones[3]}>Help</Chip></Flex>
        <Chip>Sign in</Chip>
      </Flex>
    ),
    ["Visual order follows DOM order — don't use row-reverse to change meaning."],
    [
      { name: "direction", type: `"row" | "column" | …-reverse`, default: `"row"`, description: "Direction." },
      { name: "align / justify", type: "string", description: "Alignment." },
      { name: "gap", type: "number | string", description: "Spacing." },
      { name: "wrap", type: "boolean", description: "Allow wrapping." },
    ],
    { align: "start" },
  ),
  grid: one(
    `import { Grid } from "@yaykit/ui";`,
    "Auto-fitting cards",
    `<Grid minChildWidth="10rem" gap={4}>…</Grid>
<Grid columns={3}>…</Grid>`,
    () => (
      <Grid minChildWidth="9rem" gap={4} className="w-full">
        {["Cats", "Foxes", "Cacti", "Pizza", "Tacos", "Words"].map((x, i) => (
          <Card key={x} tilt={i % 2 ? "right" : "left"} className="items-center p-4 font-display font-extrabold">{x}</Card>
        ))}
      </Grid>
    ),
    ["Columns re-flow on small screens without breaking reading order."],
    [
      { name: "columns", type: "number", description: "Fixed columns." },
      { name: "minChildWidth", type: "string", description: "Fit as many as possible at this width (SimpleGrid)." },
      { name: "gap / rowGap / columnGap", type: "number | string", default: "4", description: "Spacing." },
    ],
    { align: "start", description: "Resize the window: cards re-flow from six to one column." },
  ),
  wrap: one(
    `import { Wrap } from "@yaykit/ui";`,
    "Items that flow onto new lines",
    `<Wrap gap={2}>{tags.map((t) => <Badge key={t}>{t}</Badge>)}</Wrap>`,
    () => (
      <Wrap gap={2} className="max-w-sm">
        {["vinyl", "holo", "matte", "glitter", "waterproof", "die-cut", "kiss-cut", "eco"].map((t, i) => (
          <Badge key={t} variant={(["sunny", "mint", "paper", "tomato"] as const)[i % 4]}>{t}</Badge>
        ))}
      </Wrap>
    ),
    ["Plain layout; wrap content in a list if it's a list."],
    [{ name: "gap", type: "number | string", default: "3", description: "Spacing." }, { name: "align / justify", type: "string", description: "Alignment." }],
  ),
  group: one(
    `import { Group } from "@yaykit/ui";`,
    "Spaced or attached",
    `<Group attached>
  <Button variant="paper">Day</Button>
  <Button variant="paper">Week</Button>
</Group>`,
    () => (
      <Flex direction="column" gap={5} align="center">
        <Group><Button size="sm" variant="paper">Save draft</Button><Button size="sm">Publish</Button></Group>
        <Group attached><Button size="sm" variant="paper" tilt="none">Day</Button><Button size="sm" variant="sunny" tilt="none">Week</Button><Button size="sm" variant="paper" tilt="none">Month</Button></Group>
      </Flex>
    ),
    ["For a labelled set of related buttons, use Button Group (it adds role=\"group\")."],
    [{ name: "attached", type: "boolean", default: "false", description: "Join edges." }, { name: "orientation", type: `"horizontal" | "vertical"`, description: "Direction." }, { name: "gap", type: "number | string", default: "2", description: "Spacing when not attached." }],
  ),
  float: one(
    `import { Float } from "@yaykit/ui";`,
    "A badge on a corner",
    `<div className="relative">
  <Avatar>…</Avatar>
  <Float placement="top-end"><Badge>3</Badge></Float>
</div>`,
    () => (
      <Flex gap={8} align="center">
        <div className="relative"><Avatar size="lg"><AvatarFallback tone="sky">AM</AvatarFallback></Avatar><Float placement="top-end" offset="6px"><Badge variant="tomato">3</Badge></Float></div>
        <div className="relative"><Chip c={tones[3]}>Inbox</Chip><Float placement="top-start"><span className="size-3.5 rounded-full border-2 border-edge bg-success" /></Float></div>
        <div className="relative h-16 w-24 rounded-[14px] border-2 border-dashed border-line"><Float placement="bottom-center"><Badge variant="mint">new</Badge></Float></div>
      </Flex>
    ),
    ["If the floating element carries meaning (a count), include it in the accessible name of its parent too."],
    [{ name: "placement", type: "top-start … bottom-end", default: `"top-end"`, description: "Corner or edge." }, { name: "offset", type: "string", default: `"0px"`, description: "Move inwards from the corner." }],
  ),
  bleed: one(
    `import { Bleed } from "@yaykit/ui";`,
    "Break out of the padding",
    `<Card>
  <p>…</p>
  <Bleed inline={6}><img … /></Bleed>
</Card>`,
    () => (
      <Card className="max-w-sm gap-3 p-6">
        <p className="font-display font-extrabold">Summer stickers</p>
        <Bleed inline={6}><div className="h-28 bg-[linear-gradient(135deg,var(--yay-color-accent),var(--yay-color-primary))]" /></Bleed>
        <p className="text-sm text-fg-muted">The banner reaches the card's edges.</p>
      </Card>
    ),
    ["Purely visual."],
    [{ name: "inline", type: `number | string | "full"`, default: "5", description: "Sideways break-out; full = edge of the screen." }, { name: "block", type: "number | string", description: "Vertical break-out." }],
  ),
  "aspect-ratio": one(
    `import { AspectRatio } from "@yaykit/ui";`,
    "Keep the shape",
    `<AspectRatio ratio={16 / 9}><iframe … /></AspectRatio>`,
    () => (
      <div className="w-full max-w-md">
        <AspectRatio ratio={16 / 9} className="rounded-card border-[3px] border-edge shadow-sticker">
          <div className="grid size-full place-items-center bg-[linear-gradient(135deg,var(--yay-color-sky),var(--yay-color-success))] font-display text-2xl font-extrabold text-ink">16 : 9</div>
        </AspectRatio>
      </div>
    ),
    ["Reserves space before media loads, so the page doesn't jump."],
    [{ name: "ratio", type: "number", default: "1", description: "Width ÷ height." }],
  ),
  resizable: one(
    `import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@yaykit/ui";`,
    "Drag or use the keyboard",
    `<ResizablePanelGroup direction="horizontal">
  <ResizablePanel defaultSize={30} minSize={20} label="Sidebar">…</ResizablePanel>
  <ResizableHandle withGrip />
  <ResizablePanel>…</ResizablePanel>
</ResizablePanelGroup>`,
    () => (
      <div className="h-72 w-full overflow-hidden rounded-card border-[3px] border-edge bg-surface shadow-sticker">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={30} minSize={20} maxSize={60} label="Sidebar" collapsible className="bg-sunken p-4 font-display font-bold">Sidebar</ResizablePanel>
          <ResizableHandle withGrip />
          <ResizablePanel>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={60} label="Editor" className="p-4 font-display font-bold">Editor</ResizablePanel>
              <ResizableHandle withGrip />
              <ResizablePanel className="bg-sunken/60 p-4 font-display font-bold">Preview</ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    ),
    [
      "Each handle is a focusable separator with its value (“Resize Sidebar, 30”).",
      "Arrows resize by 5% (Shift: 20%), Home/End jump to the limits, Enter collapses a collapsible panel.",
      "Arrows follow right-to-left layouts.",
    ],
    [
      { name: "direction", type: `"horizontal" | "vertical"`, description: "On the group." },
      { name: "defaultSize / minSize / maxSize", type: "number (%)", description: "On a panel." },
      { name: "collapsible", type: "boolean", description: "On a panel: Enter on its handle collapses it." },
      { name: "label", type: "string", description: "On a panel: names its handle." },
      { name: "withGrip", type: "boolean", description: "On a handle: show the pill grip." },
    ],
    { align: "start", propsFor: "Resizable parts" },
  ),
  portal: one(
    `import { Portal } from "@yaykit/ui";`,
    "Render somewhere else",
    `<Portal><div className="fixed bottom-4 end-4">…</div></Portal>`,
    () => (
      <Text tone="muted" className="max-w-md text-center">
        Portal moves its children to the end of <code>&lt;body&gt;</code> (or the EnvironmentProvider&rsquo;s container) so they escape clipping and z-index traps. Every YaYKit overlay uses it.
      </Text>
    ),
    ["Keep focus management in mind — dialogs and menus already handle it for you."],
    [{ name: "container", type: "HTMLElement", description: "Render into this element instead." }],
  ),
  presence: one(
    `import { Presence } from "@yaykit/ui";`,
    "Exit animations",
    `<Presence present={open}>
  <div className="data-[state=open]:animate-yay-pop-in data-[state=closed]:animate-yay-pop-out">…</div>
</Presence>`,
    () => <PresenceDemo />,
    ["With reduced motion (or no exit animation) it unmounts immediately."],
    [{ name: "present", type: "boolean", description: "Required. Whether it should be shown." }, { name: "children", type: "ReactElement", description: "Gets data-state=\"open\" | \"closed\"." }],
  ),
  show: one(
    `import { Show } from "@yaykit/ui";`,
    "Conditional rendering",
    `<Show when={user} fallback={<SignIn />}>
  {(u) => <p>Hi {u.name}</p>}
</Show>`,
    () => (
      <Flex direction="column" gap={2} align="center">
        <Show when={{ name: "Ani" }} fallback={<Text>Please sign in</Text>}>{(u) => <Text size="lg">Hi {u.name} 👋</Text>}</Show>
        <Show when={false} fallback={<Text tone="muted">No packs yet</Text>}>never shown</Show>
      </Flex>
    ),
    ["Nothing to announce — it only decides what's in the DOM."],
    [{ name: "when", type: "T | falsy", description: "Required." }, { name: "fallback", type: "ReactNode", description: "Shown when falsy." }, { name: "children", type: "ReactNode | (value) => ReactNode", description: "Shown when truthy." }],
  ),
  for: one(
    `import { For } from "@yaykit/ui";`,
    "Lists with an empty state",
    `<For each={packs} fallback={<EmptyState title="No packs" />}>
  {(p) => <li key={p.id}>{p.name}</li>}
</For>`,
    () => (
      <ul className="flex flex-col gap-2">
        <For each={["Smug cats", "Tiny cacti"]} fallback={<li>No packs</li>}>{(p, i) => <li key={p} className="font-display font-bold">{i + 1}. {p}</li>}</For>
      </ul>
    ),
    ["Wrap items in a real list element when they're a list."],
    [{ name: "each", type: "T[]", description: "Required. Items." }, { name: "fallback", type: "ReactNode", description: "Shown when empty." }, { name: "children", type: "(item, index) => ReactNode", description: "Render one item." }],
  ),
  "client-only": one(
    `import { ClientOnly } from "@yaykit/ui";`,
    "Browser-only content",
    `<ClientOnly fallback={<Skeleton className="h-6 w-32" />}>
  {() => <LocalTime />}
</ClientOnly>`,
    () => (
      <ClientOnly fallback={<Text tone="muted">Loading your local time…</Text>}>
        {() => <Text size="lg">Your local time: <strong>{new Date().toLocaleTimeString()}</strong></Text>}
      </ClientOnly>
    ),
    ["Give it a fallback with the same size to avoid layout jumps."],
    [{ name: "fallback", type: "ReactNode", description: "Shown on the server and during hydration." }, { name: "children", type: "ReactNode | () => ReactNode", description: "Browser-only content." }],
  ),
  theme: one(
    `import { Theme } from "@yaykit/ui";`,
    "Light and dark side by side",
    `<Theme appearance="dark">…</Theme>`,
    () => <ThemeDemo />,
    ["Each scope keeps contrast-checked colours; overlays opened inside follow the same theme."],
    [{ name: "appearance", type: `"light" | "dark"`, description: "Required." }, { name: "withBackground", type: "boolean", default: "true", description: "Paint the canvas colour." }],
    { align: "start", description: "Both halves are live — open each dialog." },
  ),
  "environment-provider": one(
    `import { EnvironmentProvider } from "@yaykit/ui";`,
    "Overlays into a custom container",
    `<EnvironmentProvider portalContainer={iframeBody}>
  <App />
</EnvironmentProvider>`,
    () => <EnvDemo />,
    ["Focus trapping and Escape still work — only the DOM location changes."],
    [{ name: "portalContainer", type: "HTMLElement | null", description: "Where overlays render." }, { name: "ownerDocument", type: "Document", description: "The document/window to use." }],
    { align: "start", description: "For iframes, shadow DOM and micro-frontends. Every YaYKit overlay respects it." },
  ),
  checkmark: one(
    `import { Checkmark, Radiomark } from "@yaykit/ui";`,
    "Marks for custom controls",
    `<label><input type="checkbox" className="sr-only" /><Checkmark checked={on} /> Gift wrap</label>`,
    () => (
      <Flex gap={5} align="center">
        <Checkmark /> <Checkmark checked /> <Checkmark indeterminate />
        <Radiomark /> <Radiomark checked />
      </Flex>
    ),
    ["Decorative only — pair them with a real input (or a component like Checkbox) for semantics."],
    [{ name: "checked", type: "boolean", description: "Show the mark." }, { name: "indeterminate", type: "boolean", description: "Checkmark only: a dash." }, { name: "size", type: `"sm" | "md"`, default: `"md"`, description: "Size." }],
  ),
  "direction-provider": one(
    `import { DirectionProvider } from "@yaykit/ui";`,
    "Right to left",
    `<DirectionProvider dir="rtl">…</DirectionProvider>`,
    () => (
      <DirectionProvider dir="rtl" className="flex w-full max-w-sm flex-col gap-4">
        <Field label="الحجم"><Slider defaultValue={[30]} aria-label="الحجم" /></Field>
        <div className="flex items-center justify-between"><Label htmlFor="rtl-sw">لامع</Label><Switch id="rtl-sw" defaultChecked /></div>
        <Calendar locale="ar-EG" defaultMonth={new Date(2026, 10, 1)} />
      </DirectionProvider>
    ),
    ["Sliders, switches, menus, drawers and calendar arrows all flip their keyboard and layout direction."],
    [{ name: "dir", type: `"ltr" | "rtl"`, description: "Required." }, { name: "asWrapper", type: "boolean", default: "true", description: "Render a div with dir for CSS." }],
    { align: "start" },
  ),
  "locale-provider": one(
    `import { LocaleProvider, useLocale } from "@yaykit/ui";`,
    "One prop for the whole app",
    `<LocaleProvider locale="de-DE">
  <App />
</LocaleProvider>`,
    () => <LocaleDemo />,
    ["Dates, numbers and file sizes follow the reader's conventions — a big part of being readable."],
    [{ name: "locale", type: "string", description: "BCP 47 tag, e.g. \"hy-AM\"." }],
  ),
  "format-number": one(
    `import { FormatNumber } from "@yaykit/ui";`,
    "Money, percentages, units",
    `<FormatNumber value={1234.5} style="currency" currency="EUR" />
<FormatNumber value={0.18} style="percent" />
<FormatNumber value={42} style="unit" unit="kilometer-per-hour" />`,
    () => (
      <Flex direction="column" gap={2} align="center" className="font-display text-xl font-extrabold">
        <FormatNumber value={1234.5} style="currency" currency="EUR" locale="en-IE" />
        <FormatNumber value={1234.5} style="currency" currency="EUR" locale="de-DE" />
        <FormatNumber value={0.18} style="percent" />
        <FormatNumber value={42} style="unit" unit="kilometer-per-hour" />
        <FormatNumber value={1_250_000} notation="compact" />
      </Flex>
    ),
    ["Rendered in a <data> element with the raw value for machines."],
    [{ name: "value", type: "number", description: "Required." }, { name: "...Intl.NumberFormatOptions", type: "style, currency, unit, notation…", description: "Any Intl option." }, { name: "locale", type: "string", description: "Override the provider." }],
  ),
  "format-byte": one(
    `import { FormatByte } from "@yaykit/ui";`,
    "File sizes",
    `<FormatByte value={1_500_000} />
<FormatByte value={2_000_000} unit="bit" unitDisplay="long" />`,
    () => (
      <Flex direction="column" gap={2} align="center" className="font-display text-xl font-extrabold">
        <FormatByte value={512} />
        <FormatByte value={1_500_000} />
        <FormatByte value={1_500_000} locale="de-DE" />
        <FormatByte value={2_000_000} unit="bit" unitDisplay="long" />
      </Flex>
    ),
    ["Uses Intl's unit formatting, so units are spelled the reader's way."],
    [{ name: "value", type: "number (bytes)", description: "Required." }, { name: "unit", type: `"byte" | "bit"`, default: `"byte"`, description: "Bytes or bits." }, { name: "unitDisplay", type: `"short" | "long" | "narrow"`, default: `"short"`, description: "kB or kilobytes." }],
  ),
  icon: one(
    `import { Icon } from "@yaykit/ui";`,
    "Sizes, tones and stickers",
    `<Icon size="lg" tone="sunny"><StarSvg /></Icon>
<Icon label="Verified" sticker tone="mint"><CheckSvg /></Icon>`,
    () => (
      <Flex gap={4} align="center">
        <Icon size="sm" tone="muted"><Star /></Icon>
        <Icon size="md" tone="primary"><Heart /></Icon>
        <Icon size="xl" tone="sunny"><Star /></Icon>
        <Icon label="Verified" sticker tone="mint" size="lg"><Check /></Icon>
        <Icon label="Favourite" sticker tone="primary" size="lg"><Heart /></Icon>
      </Flex>
    ),
    ["Without label it's hidden from screen readers (decorative). With label it's an image with that name."],
    [
      { name: "size", type: `"xs" | "sm" | "md" | "lg" | "xl"`, default: `"md"`, description: "Size." },
      { name: "tone", type: `"current" | "fg" | "muted" | "primary" | "sunny" | "mint" | "danger"`, default: `"current"`, description: "Colour." },
      { name: "label", type: "string", description: "Makes it meaningful." },
      { name: "sticker", type: "boolean", description: "On a round chip." },
    ],
  ),
  "link-overlay": one(
    `import { LinkBox, LinkOverlay } from "@yaykit/ui";`,
    "A whole card, one link",
    `<LinkBox className="…card…">
  <h3><LinkOverlay href="/packs/summer">Summer stickers</LinkOverlay></h3>
  <p>by <a href="/u/ani">Ani</a></p>
</LinkBox>`,
    () => (
      <LinkBox className="w-full max-w-xs rounded-card border-[3px] border-edge bg-surface p-5 shadow-sticker transition-[translate,box-shadow] hover:-translate-y-1 hover:shadow-sticker-lift">
        <p className="font-display text-xl font-extrabold"><LinkOverlay href="#example">Summer stickers</LinkOverlay></p>
        <p className="mt-1 text-sm text-fg-muted">12 stickers · by <a href="#example" className="font-semibold text-fg underline" onClick={(e) => { e.preventDefault(); toast("Opened Ani’s profile"); }}>Ani</a></p>
      </LinkBox>
    ),
    ["Screen readers hear one link (the title), not a link wrapping the whole card.", "Nested links stay clickable on top; the focus ring wraps the whole card."],
    [{ name: "asChild", type: "boolean", description: "On LinkOverlay: use your own link component." }],
  ),
};

