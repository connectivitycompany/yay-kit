"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  AutoFitInput,
  ClientOnly,
  EventCalendar,
  Avatar,
  AvatarFallback,
  AvatarStatus,
  Citation,
  CoverflowCarousel,
  DynamicIsland,
  Field,
  Markdown,
  MorphIcon,
  ProgressiveBlur,
  Sparkline,
  ThemeSwitch,
  Timestamp,
  Token,
  type MorphIconName,
  Badge,
  Banner,
  Gauge,
  Button,
  Card,
  HoloCard,
  LikeButton,
  Progress,
  Rating,
  Reveal,
  SlapText,
  Spinner,
  Stamp,
  Sticker,
  StickerLoader,
  Tag,
  WordSwap,
  type RevealEffect,
} from "@yaykit/ui";
import type { PlaygroundSpec, Values } from "@/components/playground";
import { sampleCalendars, sampleEvents } from "./calendar-sample";

const s = (v: Values, k: string) => String(v[k]);
const n = (v: Values, k: string) => Number(v[k]);
const b = (v: Values, k: string) => Boolean(v[k]);
/** Only print props that differ from the default. */
const attrs = (pairs: [string, unknown, unknown][]) =>
  pairs
    .filter(([, val, def]) => val !== def)
    .map(([k, val]) => (typeof val === "boolean" ? (val ? ` ${k}` : ` ${k}={false}`) : typeof val === "number" ? ` ${k}={${val}}` : ` ${k}="${val}"`))
    .join("");

export const playgrounds: Record<string, PlaygroundSpec> = {
  "event-calendar": {
    controls: [
      { name: "defaultView", type: "select", options: ["week", "day", "month", "agenda"], default: "week" },
      { name: "slotMinutes", type: "select", options: ["15", "30", "60"], default: "15" },
      { name: "hourHeight", type: "range", min: 32, max: 80, step: 4, default: 48 },
      { name: "weekStartsOn", type: "select", options: ["from language", "Monday", "Sunday"], default: "from language" },
      { name: "locale", type: "select", options: ["en-US", "en-GB", "hy-AM", "de-DE", "ja-JP", "ar-EG"], default: "en-US" },
    ],
    render: (v) => (
      <ClientOnly fallback={<div className="h-[560px] w-full" />}>
        <EventCalendar
          key={JSON.stringify(v)}
          className="w-full"
          events={sampleEvents()}
          calendars={sampleCalendars}
          defaultView={s(v, "defaultView") as "week"}
          slotMinutes={n(v, "slotMinutes")}
          hourHeight={n(v, "hourHeight")}
          weekStartsOn={s(v, "weekStartsOn") === "Monday" ? 1 : s(v, "weekStartsOn") === "Sunday" ? 0 : undefined}
          locale={s(v, "locale")}
        />
      </ClientOnly>
    ),
    code: (v) =>
      `<EventCalendar events={events} onEventsChange={setEvents}${attrs([["defaultView", v.defaultView, "week"]])}${v.slotMinutes !== "15" ? ` slotMinutes={${v.slotMinutes}}` : ""}${attrs([["hourHeight", v.hourHeight, 48]])}${v.weekStartsOn === "Monday" ? " weekStartsOn={1}" : v.weekStartsOn === "Sunday" ? " weekStartsOn={0}" : ""}${attrs([["locale", v.locale, "en-US"]])} />`,
  },
  sparkline: {
    controls: [
      { name: "values", type: "text", default: "12, 18, 15, 22, 26, 24, 30" },
      { name: "label", type: "text", default: "Orders" },
      { name: "area", type: "toggle", default: true },
      { name: "width", type: "range", min: 60, max: 240, default: 120 },
    ],
    render: (v) => {
      const vals = s(v, "values").split(/[\s,]+/).map(Number).filter((x) => Number.isFinite(x));
      return vals.length > 1 ? <Sparkline values={vals} label={s(v, "label")} area={b(v, "area")} width={n(v, "width")} height={Math.round(n(v, "width") / 3.4)} locale="en-US" /> : <p className="text-fg-muted">Type at least two numbers.</p>;
    },
    code: (v) => `<Sparkline label="${v.label}" values={[${v.values}]}${attrs([["area", v.area, true], ["width", v.width, 96]])} />`,
  },
  "morph-icon": {
    controls: [
      { name: "icon", type: "select", options: ["menu", "play", "check", "heart", "bell", "copy", "theme"], default: "menu" },
      { name: "active", type: "toggle", default: false },
    ],
    render: (v) => <span className="grid size-16 place-items-center rounded-[18px] border-[3px] border-edge bg-surface shadow-sticker"><MorphIcon icon={s(v, "icon") as MorphIconName} active={b(v, "active")} className="size-8" /></span>,
    code: (v) => `<MorphIcon icon="${v.icon}"${attrs([["active", v.active, false]])} />`,
  },
  "theme-switch": {
    controls: [
      { name: "dark", type: "toggle", default: false },
      { name: "label", type: "text", default: "Dark mode" },
    ],
    render: (v) => <ThemeSwitch dark={b(v, "dark")} label={s(v, "label")} />,
    code: (v) => `<ThemeSwitch dark={${v.dark}} onDarkChange={setDark}${attrs([["label", v.label, "Dark mode"]])} />`,
  },
  token: {
    controls: [
      { name: "kind", type: "select", options: ["mention", "tag", "variable", "plain"], default: "mention" },
      { name: "children", type: "text", default: "Amy" },
      { name: "removable", type: "toggle", default: false },
    ],
    render: (v) => <p className="text-lg">Shared with <Token kind={s(v, "kind") as "mention"} onRemove={b(v, "removable") ? () => {} : undefined}>{s(v, "children")}</Token> today.</p>,
    code: (v) => `<Token${attrs([["kind", v.kind, "plain"]])}${v.removable ? " onRemove={remove}" : ""}>${v.children}</Token>`,
  },
  timestamp: {
    controls: [
      { name: "format", type: "select", options: ["relative", "date", "datetime", "time"], default: "relative" },
      { name: "minutesAgo", type: "range", min: 0, max: 10080, step: 5, default: 90 },
      { name: "locale", type: "select", options: ["en-US", "en-GB", "hy-AM", "ru-RU", "de-DE", "ja-JP"], default: "en-US" },
    ],
    render: (v) => <Timestamp className="font-display text-2xl font-extrabold" date={Date.now() - n(v, "minutesAgo") * 60_000} format={s(v, "format") as "relative"} locale={s(v, "locale")} />,
    code: (v) => `<Timestamp date={createdAt}${attrs([["format", v.format, "relative"], ["locale", v.locale, "en-US"]])} />`,
  },
  "auto-fit-input": {
    controls: [
      { name: "defaultValue", type: "text", default: "Summer fruit stickers" },
      { name: "maxSize", type: "range", min: 24, max: 96, default: 56 },
      { name: "minSize", type: "range", min: 12, max: 32, default: 18 },
    ],
    render: (v) => (
      <div className="w-full max-w-md">
        <Field label="Pack name"><AutoFitInput key={`${v.defaultValue}-${v.maxSize}-${v.minSize}`} defaultValue={s(v, "defaultValue")} maxSize={n(v, "maxSize")} minSize={n(v, "minSize")} /></Field>
      </div>
    ),
    code: (v) => `<AutoFitInput${attrs([["maxSize", v.maxSize, 56], ["minSize", v.minSize, 18]])} />`,
  },
  "progressive-blur": {
    controls: [
      { name: "side", type: "select", options: ["bottom", "top", "left", "right"], default: "bottom" },
      { name: "size", type: "range", min: 24, max: 160, default: 64 },
    ],
    render: (v) => (
      <div className="relative h-56 w-full max-w-sm overflow-hidden rounded-[18px] border-[3px] border-edge bg-surface p-4 shadow-sticker">
        <p className="m-0 leading-relaxed">{"Stickers are tiny bits of joy. ".repeat(18)}</p>
        <ProgressiveBlur side={s(v, "side") as "bottom"} size={n(v, "size")} />
      </div>
    ),
    code: (v) => `<ProgressiveBlur${attrs([["side", v.side, "bottom"], ["size", v.size, 64]])} />`,
  },
  "dynamic-island": {
    controls: [
      { name: "text", type: "text", default: "Uploading 12 stickers" },
      { name: "label", type: "text", default: "Activity" },
    ],
    render: (v) => (
      <DynamicIsland label={s(v, "label")}>
        <p className="m-0 flex items-center gap-2 px-4 py-2 text-sm font-bold"><span className="size-2 shrink-0 rounded-full bg-accent" />{s(v, "text") || "…"}</p>
      </DynamicIsland>
    ),
    code: (v) => `<DynamicIsland${attrs([["label", v.label, "Activity"]])}>\n  <p>${v.text}</p>\n</DynamicIsland>`,
  },
  citation: {
    controls: [
      { name: "index", type: "range", min: 1, max: 20, default: 1 },
      { name: "title", type: "text", default: "Park opening hours" },
      { name: "snippet", type: "text", default: "Parks close thirty minutes after sunset." },
    ],
    render: (v) => <p className="text-lg">Parks close at dusk.<Citation index={n(v, "index")} source={{ title: s(v, "title"), url: "https://example.org/parks", snippet: s(v, "snippet") || undefined }} /></p>,
    code: (v) => `<Citation index={${v.index}} source={{ title: "${v.title}", url: "…"${v.snippet ? `, snippet: "${v.snippet}"` : ""} }} />`,
  },
  markdown: {
    controls: [{ name: "children", type: "text", default: "## Hello\\n\\nSome **bold**, *italic*, ==highlight== and `code`.\\n\\n- one\\n- [x] two" }],
    render: (v) => <div className="w-full max-w-md"><Markdown>{s(v, "children").replace(/\\n/g, "\n")}</Markdown></div>,
    code: (v) => `<Markdown>{\`${String(v.children).replace(/\\n/g, "\n")}\`}</Markdown>`,
  },
  coverflow: {
    controls: [
      { name: "cardWidth", type: "range", min: 140, max: 280, step: 10, default: 200 },
      { name: "count", type: "range", min: 2, max: 8, default: 5 },
    ],
    render: (v) => (
      <CoverflowCarousel
        key={`${v.cardWidth}-${v.count}`}
        className="w-full"
        label="Packs"
        cardWidth={n(v, "cardWidth")}
        defaultIndex={Math.floor(n(v, "count") / 2)}
        items={["🍋", "🍒", "🥝", "🫐", "🍇", "🍑", "🍐", "🍉"].slice(0, n(v, "count")).map((e, i) => ({ id: e, label: `Pack ${i + 1}`, content: <div className={`grid size-full place-items-center text-6xl ${["bg-accent", "bg-primary", "bg-success", "bg-sky", "bg-berry"][i % 5]}`}>{e}</div> }))}
      />
    ),
    code: (v) => `<CoverflowCarousel label="Packs" items={packs}${attrs([["cardWidth", v.cardWidth, 220]])} />`,
  },
  gauge: {
    controls: [
      { name: "value", type: "range", min: 0, max: 100, default: 72 },
      { name: "lowIsGood", type: "toggle", default: false },
      { name: "title", type: "text", default: "Shop health score" },
    ],
    render: (v) => <div className="w-full max-w-xs"><Gauge title={s(v, "title")} value={n(v, "value")} lowIsGood={b(v, "lowIsGood")} /></div>,
    code: (v) => `<Gauge title="${v.title}" value={${v.value}}${attrs([["lowIsGood", v.lowIsGood, false]])} />`,
  },
  button: {
    controls: [
      { name: "variant", type: "select", options: ["solid", "sunny", "mint", "paper", "ghost"], default: "solid" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "tilt", type: "select", options: ["none", "left", "right"], default: "none" },
      { name: "disabled", type: "toggle", default: false },
      { name: "children", type: "text", default: "Start a pack" },
    ],
    render: (v) => <Button variant={s(v, "variant") as "solid"} size={s(v, "size") as "md"} tilt={s(v, "tilt") as "none"} disabled={b(v, "disabled")}>{s(v, "children")}</Button>,
    code: (v) => `<Button${attrs([["variant", v.variant, "solid"], ["size", v.size, "md"], ["tilt", v.tilt, "none"], ["disabled", v.disabled, false]])}>${v.children}</Button>`,
  },
  badge: {
    controls: [
      { name: "variant", type: "select", options: ["sunny", "tomato", "mint", "paper"], default: "sunny" },
      { name: "tilt", type: "select", options: ["none", "left", "right"], default: "none" },
      { name: "children", type: "text", default: "New" },
    ],
    render: (v) => <Badge variant={s(v, "variant") as "sunny"} tilt={s(v, "tilt") as "none"}>{s(v, "children")}</Badge>,
    code: (v) => `<Badge${attrs([["variant", v.variant, "sunny"], ["tilt", v.tilt, "none"]])}>${v.children}</Badge>`,
  },
  sticker: {
    controls: [
      { name: "shape", type: "select", options: ["rounded", "circle", "pill"], default: "rounded" },
      { name: "edge", type: "select", options: ["thick", "thin"], default: "thick" },
      { name: "tilt", type: "select", options: ["none", "left", "right"], default: "none" },
      { name: "peel", type: "toggle", default: true },
    ],
    render: (v) => (
      <Sticker shape={s(v, "shape") as "rounded"} edge={s(v, "edge") as "thick"} tilt={s(v, "tilt") as "none"} peel={b(v, "peel")} className="grid min-h-24 min-w-24 place-items-center bg-primary px-6 py-4 font-display text-2xl font-extrabold text-on-primary">
        yay!
      </Sticker>
    ),
    code: (v) => `<Sticker${attrs([["shape", v.shape, "rounded"], ["edge", v.edge, "thick"], ["tilt", v.tilt, "none"], ["peel", v.peel, false]])}>yay!</Sticker>`,
  },
  card: {
    controls: [
      { name: "tilt", type: "select", options: ["none", "left", "right"], default: "none" },
      { name: "interactive", type: "toggle", default: false },
    ],
    render: (v) => (
      <Card tilt={s(v, "tilt") as "none"} interactive={b(v, "interactive")} className="w-64">
        <h3 className="m-0 font-display text-xl font-extrabold">Holo cats</h3>
        <p className="m-0 text-sm text-fg-muted">Six sleepy cats in rainbow holo.</p>
      </Card>
    ),
    code: (v) => `<Card${attrs([["tilt", v.tilt, "none"], ["interactive", v.interactive, false]])}>…</Card>`,
  },
  alert: {
    controls: [
      { name: "tone", type: "select", options: ["info", "success", "warning", "danger"], default: "info" },
      { name: "title", type: "text", default: "Heads up" },
      { name: "description", type: "text", default: "Holo packs ship on Friday." },
    ],
    render: (v) => (
      <Alert tone={s(v, "tone") as "info"} className="w-full max-w-md">
        <AlertTitle>{s(v, "title")}</AlertTitle>
        <AlertDescription>{s(v, "description")}</AlertDescription>
      </Alert>
    ),
    code: (v) => `<Alert${attrs([["tone", v.tone, "info"]])}>\n  <AlertTitle>${v.title}</AlertTitle>\n  <AlertDescription>${v.description}</AlertDescription>\n</Alert>`,
  },
  progress: {
    controls: [
      { name: "value", type: "range", min: 0, max: 100, default: 64 },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "tone", type: "select", options: ["primary", "sunny", "mint"], default: "primary" },
      { name: "animated", type: "toggle", default: false },
    ],
    render: (v) => <Progress className="w-full max-w-md" aria-label="Printed" value={n(v, "value")} size={s(v, "size") as "md"} tone={s(v, "tone") as "primary"} animated={b(v, "animated")} />,
    code: (v) => `<Progress aria-label="Printed" value={${v.value}}${attrs([["size", v.size, "md"], ["tone", v.tone, "primary"], ["animated", v.animated, false]])} />`,
  },
  rating: {
    controls: [
      { name: "defaultValue", type: "range", min: 0, max: 5, default: 4 },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "readOnly", type: "toggle", default: false },
    ],
    render: (v) => <Rating key={`${v.defaultValue}`} aria-label="Rating" defaultValue={n(v, "defaultValue")} size={s(v, "size") as "md"} readOnly={b(v, "readOnly")} />,
    code: (v) => `<Rating aria-label="Rating" defaultValue={${v.defaultValue}}${attrs([["size", v.size, "md"], ["readOnly", v.readOnly, false]])} />`,
  },
  avatar: {
    controls: [
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "tone", type: "select", options: ["sunny", "tomato", "mint", "sky", "berry"], default: "sunny" },
      { name: "initials", type: "text", default: "AP" },
      { name: "status", type: "select", options: ["none", "online", "away", "busy", "offline"], default: "none" },
    ],
    render: (v) => {
      const a = <Avatar size={s(v, "size") as "md"}><AvatarFallback tone={s(v, "tone") as "sunny"}>{s(v, "initials")}</AvatarFallback></Avatar>;
      return s(v, "status") === "none" ? a : <AvatarStatus status={s(v, "status") as "online"}>{a}</AvatarStatus>;
    },
    code: (v) => {
      const a = `<Avatar${attrs([["size", v.size, "md"]])}>\n  <AvatarFallback${attrs([["tone", v.tone, "sunny"]])}>${v.initials}</AvatarFallback>\n</Avatar>`;
      return v.status === "none" ? a : `<AvatarStatus status="${v.status}">\n  ${a.replace(/\n/g, "\n  ")}\n</AvatarStatus>`;
    },
  },
  tag: {
    controls: [
      { name: "tone", type: "select", options: ["paper", "tomato", "sunny", "mint", "sky"], default: "paper" },
      { name: "size", type: "select", options: ["sm", "md"], default: "md" },
      { name: "children", type: "text", default: "holo" },
    ],
    render: (v) => <Tag tone={s(v, "tone") as "paper"} size={s(v, "size") as "md"}>{s(v, "children")}</Tag>,
    code: (v) => `<Tag${attrs([["tone", v.tone, "paper"], ["size", v.size, "md"]])}>${v.children}</Tag>`,
  },
  spinner: {
    controls: [
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "tone", type: "select", options: ["current", "primary", "muted"], default: "current" },
    ],
    render: (v) => <Spinner size={s(v, "size") as "md"} tone={s(v, "tone") as "current"} />,
    code: (v) => `<Spinner${attrs([["size", v.size, "md"], ["tone", v.tone, "current"]])} />`,
  },
  stamp: {
    controls: [
      { name: "tone", type: "select", options: ["approved", "rejected", "sold", "new", "draft"], default: "approved" },
      { name: "size", type: "select", options: ["sm", "md", "lg"], default: "md" },
      { name: "angle", type: "select", options: ["left", "right", "none"], default: "left" },
      { name: "children", type: "text", default: "Approved" },
    ],
    render: (v) => <Stamp key={JSON.stringify(v)} tone={s(v, "tone") as "approved"} size={s(v, "size") as "md"} angle={s(v, "angle") as "left"}>{s(v, "children")}</Stamp>,
    code: (v) => `<Stamp${attrs([["tone", v.tone, "approved"], ["size", v.size, "md"], ["angle", v.angle, "left"]])}>${v.children}</Stamp>`,
  },
  banner: {
    controls: [
      { name: "tone", type: "select", options: ["sunny", "tomato", "mint", "ink", "paper"], default: "sunny" },
      { name: "dismissible", type: "toggle", default: true },
      { name: "children", type: "text", default: "Holo packs are back for one week only." },
    ],
    render: (v) => <div className="w-full overflow-hidden rounded-card border-2 border-line"><Banner key={JSON.stringify(v)} tone={s(v, "tone") as "sunny"} dismissible={b(v, "dismissible")}>{s(v, "children")}</Banner></div>,
    code: (v) => `<Banner${attrs([["tone", v.tone, "sunny"], ["dismissible", v.dismissible, false]])}>${v.children}</Banner>`,
  },
  reveal: {
    controls: [
      { name: "effect", type: "select", options: ["slap", "peel", "stamp", "toss", "rise", "fade"], default: "slap" },
      { name: "delay", type: "range", min: 0, max: 800, step: 50, default: 0 },
    ],
    render: (v) => (
      <Reveal key={JSON.stringify(v)} effect={s(v, "effect") as RevealEffect} delay={n(v, "delay")}>
        <div className="grid h-24 w-40 place-items-center rounded-card border-[4px] border-[#fff] bg-primary font-display text-xl font-extrabold text-on-primary shadow-sticker">{s(v, "effect")}</div>
      </Reveal>
    ),
    code: (v) => `<Reveal${attrs([["effect", v.effect, "slap"], ["delay", v.delay, 0]])}>…</Reveal>`,
  },
  "holo-card": {
    controls: [
      { name: "tilt", type: "range", min: 0, max: 30, default: 12 },
      { name: "shine", type: "range", min: 0, max: 1, step: 0.05, default: 0.55 },
    ],
    render: (v) => (
      <HoloCard tilt={n(v, "tilt")} shine={n(v, "shine")} className="w-56">
        <div className="grid h-40 place-items-center bg-primary text-6xl">🐱</div>
        <p className="m-0 p-4 font-display font-extrabold">Holo cats</p>
      </HoloCard>
    ),
    code: (v) => `<HoloCard${attrs([["tilt", v.tilt, 12], ["shine", v.shine, 0.55]])}>…</HoloCard>`,
  },
  "like-button": {
    controls: [
      { name: "count", type: "range", min: 0, max: 20000, step: 100, default: 1299 },
      { name: "label", type: "text", default: "Like" },
    ],
    render: (v) => <LikeButton count={n(v, "count")} label={s(v, "label")} />,
    code: (v) => `<LikeButton count={${v.count}}${attrs([["label", v.label, "Like"]])} />`,
  },
  "sticker-loader": {
    controls: [
      { name: "variant", type: "select", options: ["peel", "tape", "bounce"], default: "peel" },
      { name: "size", type: "range", min: 24, max: 96, step: 4, default: 48 },
    ],
    render: (v) => <StickerLoader variant={s(v, "variant") as "peel"} size={n(v, "size")} />,
    code: (v) => `<StickerLoader${attrs([["variant", v.variant, "peel"], ["size", v.size, 48]])} />`,
  },
  "word-swap": {
    controls: [
      { name: "words", type: "text", default: "say yay, ship, smile" },
      { name: "interval", type: "range", min: 800, max: 4000, step: 100, default: 2200 },
    ],
    render: (v) => (
      <p className="m-0 font-display text-4xl font-extrabold">
        Make you <WordSwap key={JSON.stringify(v)} className="text-primary" words={s(v, "words").split(",").map((w) => w.trim()).filter(Boolean)} interval={n(v, "interval")} />
      </p>
    ),
    code: (v) => `<WordSwap words={${JSON.stringify(s(v, "words").split(",").map((w) => w.trim()).filter(Boolean))}}${attrs([["interval", v.interval, 2200]])} />`,
  },
  "slap-text": {
    controls: [
      { name: "children", type: "text", default: "Make it stick!" },
      { name: "gap", type: "range", min: 10, max: 150, step: 5, default: 45 },
    ],
    render: (v) => <SlapText key={JSON.stringify(v)} gap={n(v, "gap")} className="font-display text-5xl font-extrabold">{s(v, "children")}</SlapText>,
    code: (v) => `<SlapText${attrs([["gap", v.gap, 45]])}>${v.children}</SlapText>`,
  },
};
