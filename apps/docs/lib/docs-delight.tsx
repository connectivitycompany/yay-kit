"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  AutoFitInput,
  BreakpointIndicator,
  Button,
  CoverflowCarousel,
  CursorTrail,
  DynamicIsland,
  ExpandableTabs,
  Field,
  FloatingHelpButton,
  HoverMembers,
  InfiniteCanvas,
  KnockoutBracket,
  MorphIcon,
  PowerSearch,
  ProgressiveBlur,
  RollLink,
  SmoothCaretInput,
  StickerPreloader,
  ThemeSwitch,
  VideoPlayer,
  type BracketRound,
  type MorphIconName,
  type PowerSearchQuery,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const calmNote = "Respects calm mode (reduced motion): the movement is skipped, the result stays.";

const PowerSearchDemo = () => {
  const [q, setQ] = useState<PowerSearchQuery>({ text: "", filters: [{ key: "status", value: "open" }] });
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <PowerSearch
        label="Search orders"
        defaultFilters={[{ key: "status", value: "open" }]}
        onQueryChange={setQ}
        filters={[
          { key: "status", label: "Order status", values: ["open", "paid", "shipped", "returned"] },
          { key: "finish", label: "Sticker finish", values: ["glossy", "matte", "holo"] },
          { key: "owner", label: "Who handles it" },
        ]}
      />
      <code className="rounded-[10px] bg-sunken px-3 py-2 font-mono text-xs">{JSON.stringify(q)}</code>
    </div>
  );
};

type IslandMode = "idle" | "upload" | "timer" | "music";
const IslandDemo = () => {
  const [mode, setMode] = useState<IslandMode>("idle");
  const [p, setP] = useState(0);
  useEffect(() => {
    if (mode !== "upload") return;
    setP(0);
    const t = setInterval(() => setP((x) => (x >= 100 ? 100 : x + 5)), 120);
    return () => clearInterval(t);
  }, [mode]);
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <DynamicIsland label="Activity">
        {mode === "idle" ? (
          <div className="flex min-h-9 min-w-28 items-center justify-center gap-2 px-3 py-2"><span className="size-2 rounded-full bg-success" /><span className="min-w-0 wrap-anywhere text-xs font-bold">Ready</span></div>
        ) : mode === "upload" ? (
          <div className="flex w-72 max-w-full flex-col gap-2 px-5 py-4">
            <div className="flex items-center justify-between text-sm font-bold"><span className="min-w-0 wrap-anywhere">Uploading 12 stickers</span><span className="tabular-nums">{p}%</span></div>
            <div className="h-2 overflow-hidden rounded-pill bg-white/20"><div className="h-full rounded-pill bg-accent transition-[width]" style={{ width: `${p}%` }} /></div>
          </div>
        ) : mode === "timer" ? (
          <div className="flex items-center gap-3 px-4 py-2"><span className="grid size-6 place-items-center rounded-full bg-primary text-xs">⏱</span><span className="font-mono text-lg font-bold tabular-nums">04:59</span><span className="text-xs text-white/70">Drying ink</span></div>
        ) : (
          <div className="flex w-80 max-w-full items-center gap-4 p-4">
            <span className="grid size-14 place-items-center rounded-[14px] bg-berry text-2xl">♪</span>
            <span className="flex min-w-0 flex-col"><span className="truncate font-bold">Peel & Stick</span><span className="text-sm text-white/70">The Lemon Band</span></span>
            <span className="ms-auto flex h-6 items-end gap-0.5" aria-hidden="true">{[10, 18, 8, 22, 14].map((h, i) => <span key={i} className="w-1 rounded-full bg-accent" style={{ height: h }} />)}</span>
          </div>
        )}
      </DynamicIsland>
      <div className="flex flex-wrap justify-center gap-2">
        {(["idle", "upload", "timer", "music"] as const).map((m) => (
          <Button key={m} size="sm" variant={m === mode ? "solid" : "paper"} onClick={() => setMode(m)} aria-pressed={m === mode}>
            {m === "idle" ? "Ready" : m[0]!.toUpperCase() + m.slice(1)}
          </Button>
        ))}
      </div>
    </div>
  );
};

const MorphIconsDemo = () => {
  const [on, setOn] = useState<Partial<Record<MorphIconName, boolean>>>({});
  const names: [MorphIconName, string, string][] = [
    ["menu", "Open menu", "Close menu"],
    ["play", "Play", "Pause"],
    ["check", "Mark done", "Mark not done"],
    ["heart", "Like", "Unlike"],
    ["bell", "Turn on alerts", "Turn off alerts"],
    ["copy", "Copy link", "Copied"],
    ["theme", "Dark mode", "Light mode"],
  ];
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {names.map(([n, a, b]) => (
        <button
          key={n}
          type="button"
          aria-label={on[n] ? b : a}
          onClick={() => setOn((s) => ({ ...s, [n]: !s[n] }))}
          className="grid size-14 place-items-center rounded-[16px] border-[3px] border-edge bg-surface text-fg shadow-sticker outline-none transition-[background-color] hover:bg-sunken focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <MorphIcon icon={n} active={Boolean(on[n])} />
        </button>
      ))}
    </div>
  );
};

const PreloaderDemo = () => {
  const [show, setShow] = useState(false);
  return (
    <>
      <Button onClick={() => setShow(true)}>Play the intro</Button>
      {show ? (
        <StickerPreloader onDone={() => setShow(false)}>
          <span className="rounded-[14px] border-[4px] border-edge bg-surface px-4 py-1 font-display text-2xl font-extrabold text-primary -rotate-3 shadow-sticker">YaYKit</span>
        </StickerPreloader>
      ) : null}
    </>
  );
};

const HelpDemo = () => {
  const [n, setN] = useState(0);
  return (
    <div className="relative grid h-64 w-full place-items-center rounded-[20px] border-[3px] border-dashed border-line">
      <p className="text-sm text-fg-muted" aria-live="polite">{n ? `Help opened ${n}×` : "Drag the ? to another corner"}</p>
      <FloatingHelpButton inline onClick={() => setN((x) => x + 1)} />
    </div>
  );
};

const fruit = [
  { id: "lemon", label: "Lemon pack", bg: "bg-accent", e: "🍋" },
  { id: "cherry", label: "Cherry pack", bg: "bg-primary", e: "🍒" },
  { id: "kiwi", label: "Kiwi pack", bg: "bg-success", e: "🥝" },
  { id: "blue", label: "Blueberry pack", bg: "bg-sky", e: "🫐" },
  { id: "grape", label: "Grape pack", bg: "bg-berry", e: "🍇" },
  { id: "peach", label: "Peach pack", bg: "bg-accent", e: "🍑" },
];

const bracket: BracketRound[] = [
  {
    name: "Quarter-finals",
    matches: [
      { id: "q1", a: { name: "Lemon", score: 42 }, b: { name: "Kiwi", score: 31 }, winner: "a" },
      { id: "q2", a: { name: "Happy cloud", score: 28 }, b: { name: "Cat in a box", score: 39 }, winner: "b" },
      { id: "q3", a: { name: "Holo star", score: 50 }, b: { name: "Taco", score: 12 }, winner: "a" },
      { id: "q4", a: { name: "Dino", score: 33 }, b: { name: "Mushroom", score: 35 }, winner: "b" },
    ],
  },
  {
    name: "Semi-finals",
    matches: [
      { id: "s1", a: { name: "Lemon", score: 51 }, b: { name: "Cat in a box", score: 47 }, winner: "a" },
      { id: "s2", a: { name: "Holo star" }, b: { name: "Mushroom" } },
    ],
  },
  { name: "Final", matches: [{ id: "f", a: { name: "Lemon" } }] },
];

const BracketDemo = () => {
  const [rounds, setRounds] = useState(bracket);
  return (
    <KnockoutBracket
      className="w-full"
      label="Sticker of the year"
      rounds={rounds}
      onPick={(id, side) =>
        setRounds((rs) => rs.map((r) => ({ ...r, matches: r.matches.map((m) => (m.id === id ? { ...m, winner: m.winner === side ? undefined : side } : m)) })))
      }
    />
  );
};

const Sticker = ({ bg, children }: { bg: string; children: ReactNode }) => <span className={`grid size-24 place-items-center rounded-full border-[5px] border-edge text-4xl shadow-sticker-lift ${bg}`}>{children}</span>;

const Note = ({ children }: { children: ReactNode }) => <span className="block w-36 rounded-[6px] bg-accent/80 p-3 font-display text-sm font-bold text-on-accent shadow-sticker">{children}</span>;

const canvasItems = [
  { id: "a", x: 40, y: 40, rotate: -6, label: "Lemon sticker", content: <Sticker bg="bg-accent">🍋</Sticker> },
  { id: "b", x: 220, y: 90, rotate: 5, label: "Note: brighter yellow", content: <Note>brighter yellow?</Note> },
  { id: "c", x: 120, y: 220, rotate: 8, label: "Cherry sticker", content: <Sticker bg="bg-primary">🍒</Sticker> },
  { id: "d", x: 380, y: 30, rotate: -3, label: "Swatch: mint", content: <span className="block h-20 w-28 rounded-[12px] border-[4px] border-edge bg-success shadow-sticker" /> },
  { id: "e", x: 420, y: 200, rotate: -8, label: "Kiwi sticker", content: <Sticker bg="bg-sky">🥝</Sticker> },
  { id: "f", x: 620, y: 110, rotate: 4, label: "Note: holo finish", content: <Note>holo finish ✦</Note> },
];
export const delightDocs: Record<string, ComponentDoc> = {
  "power-search": {
    importLine: `import { PowerSearch } from "@yaykit/ui";`,
    sections: [{ id: "orders", title: "Search orders", description: "Type “st”, pick status:, then a value. Try owner:gor then Space. Backspace removes the last chip.", code: `<PowerSearch label="Search orders" filters={[{ key: "status", values: ["open", "paid"] }, { key: "owner" }]} onQueryChange={setQuery} />`, render: () => <PowerSearchDemo /> }],
    a11y: ["An ARIA combobox: ↑ ↓ move through suggestions, Enter picks, Escape closes.", "Chips are a labelled list; each has a “Remove filter status: open” button.", "Adding or removing a filter is announced."],
    props: [
      { name: "filters", type: "{ key; label?; values? }[]", description: "Keys people can filter on; free text if no values." },
      { name: "onQueryChange", type: "({ text, filters }) => void", description: "Every change." },
      { name: "onSubmit", type: "(query) => void", description: "Enter with nothing to complete." },
      { name: "defaultFilters / label / placeholder", type: "…", description: "Starting chips and wording." },
    ],
  },
  "dynamic-island": {
    importLine: `import { DynamicIsland } from "@yaykit/ui";`,
    sections: [{ id: "island", title: "What's happening", description: "Swap what's inside; the pill reshapes itself around it.", code: `<DynamicIsland label="Activity">{uploading ? <UploadRow /> : <Ready />}</DynamicIsland>`, render: () => <IslandDemo /> }],
    a11y: ["A named region; its content is a polite live region, so changes are read without stealing focus.", calmNote],
    props: [{ name: "label", type: "string", default: `"Activity"`, description: "Names the region." }],
  },
  "smooth-caret-input": {
    importLine: `import { SmoothCaretInput } from "@yaykit/ui";`,
    sections: [{ id: "caret", title: "A gliding cursor", description: "Click around in the text or use the arrow keys.", code: `<Field label="Shop name"><SmoothCaretInput /></Field>`, render: () => <div className="w-full max-w-sm"><Field label="Shop name"><SmoothCaretInput defaultValue="The lemon sticker club" /></Field></div> }],
    a11y: ["A normal text input — the glide is drawn on top; selecting text shows the real caret.", calmNote],
    props: [{ name: "…input props", type: "ComponentProps<'input'>", description: "Text-like types only." }],
  },
  "auto-fit-input": {
    importLine: `import { AutoFitInput } from "@yaykit/ui";`,
    sections: [{ id: "fit", title: "A title that always fits", description: "Keep typing — it shrinks instead of hiding text.", code: `<Field label="Pack name"><AutoFitInput maxSize={56} minSize={18} /></Field>`, render: () => <div className="w-full max-w-md"><Field label="Pack name"><AutoFitInput defaultValue="Summer fruit" /></Field></div> }],
    a11y: ["A normal text input inside Field.", "Stops shrinking at minSize so text stays readable; after that it scrolls."],
    props: [{ name: "maxSize / minSize", type: "number", default: "56 / 18", description: "Font size range in px." }],
  },
  "expandable-tabs": {
    importLine: `import { ExpandableTabs } from "@yaykit/ui";`,
    sections: [
      {
        id: "tabs",
        title: "Icon tabs",
        code: `<ExpandableTabs label="Section" items={[{ value: "home", label: "Home", icon: <HomeIcon /> }, …]} />`,
        render: () => (
          <ExpandableTabs
            label="Section"
            items={[
              { value: "home", label: "Home", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /></svg> },
              { value: "shop", label: "Shop", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round"><path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0" /></svg> },
              { value: "saved", label: "Saved", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round"><path d="M6 4h12v16l-6-4-6 4z" /></svg> },
              { value: "you", label: "You", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg> },
            ]}
          />
        ),
      },
    ],
    a11y: ["A radio group: one Tab stop, arrow keys move and select, Home/End jump.", "Every button is named by its label even while collapsed."],
    props: [
      { name: "items", type: "{ value; label; icon }[]", description: "The choices." },
      { name: "value / defaultValue / onValueChange", type: "string", description: "Controlled or not." },
      { name: "label", type: "string", description: "Names the group." },
    ],
  },
  "roll-link": {
    importLine: `import { RollLink } from "@yaykit/ui";`,
    sections: [{ id: "nav", title: "Nav links", description: "Hover or Tab to them.", code: `<RollLink href="/shop">Shop</RollLink>`, render: () => <nav aria-label="Demo" className="flex flex-wrap gap-6 text-lg">{["Shop", "Custom packs", "About us", "Help"].map((t) => <RollLink key={t} href="#">{t}</RollLink>)}</nav> }, { id: "line", title: "The whole line", description: "by=\"line\" rolls the words as one piece.", code: `<RollLink by="line" href="/shop">See the shop</RollLink>`, render: () => <RollLink by="line" href="#line" className="text-lg">See the shop</RollLink> }],
    a11y: ["The words are read once (the rolling letters are hidden from screen readers).", "Rolls on keyboard focus too. In calm mode it underlines instead."],
    props: [{ name: "children", type: "string", description: "The link text." }, { name: "by", type: `"letter" | "line"`, default: `"letter"`, description: "What rolls at a time." }, { name: "asChild", type: "boolean", description: "Merge onto your router's Link." }],
  },
  "morph-icon": {
    importLine: `import { MorphIcon } from "@yaykit/ui";`,
    sections: [{ id: "set", title: "The set", description: "Click each one.", code: `<button aria-label={open ? "Close menu" : "Open menu"}>
  <MorphIcon icon="menu" active={open} />
</button>`, render: () => <MorphIconsDemo /> }],
    a11y: ["Always aria-hidden: name the button around it, and change that name with the state.", calmNote],
    props: [
      { name: "icon", type: `"menu" | "play" | "check" | "heart" | "bell" | "copy" | "theme"`, description: "Which icon." },
      { name: "active", type: "boolean", default: "false", description: "The second state." },
    ],
  },
  "theme-switch": {
    importLine: `import { ThemeSwitch } from "@yaykit/ui";`,
    sections: [{ id: "switch", title: "Sun to moon", code: `<ThemeSwitch dark={dark} onDarkChange={setDark} />`, render: () => <ThemeSwitch /> }],
    a11y: ["A toggle button named “Dark mode” with aria-pressed — the state is never icon-only."],
    props: [
      { name: "dark / defaultDark / onDarkChange", type: "boolean", description: "Controlled or not." },
      { name: "label", type: "string", default: `"Dark mode"`, description: "The button's name." },
    ],
  },
  "progressive-blur": {
    importLine: `import { ProgressiveBlur } from "@yaykit/ui";`,
    sections: [
      {
        id: "list",
        title: "A list that melts away",
        code: `<div className="relative">
  <div className="h-64 overflow-y-auto">…</div>
  <ProgressiveBlur side="bottom" />
</div>`,
        render: () => (
          <div className="relative w-full max-w-sm overflow-hidden rounded-[18px] border-[3px] border-edge bg-surface shadow-sticker">
            <ul className="h-64 overflow-y-auto p-4" tabIndex={0} aria-label="Packs">
              {Array.from({ length: 16 }, (_, i) => <li key={i} className="border-b-2 border-dashed border-line py-3 font-semibold">Sticker pack #{i + 1}</li>)}
            </ul>
            <ProgressiveBlur side="bottom" size={72} />
          </div>
        ),
      },
    ],
    a11y: ["Purely visual and aria-hidden; content underneath stays scrollable and reachable."],
    props: [{ name: "side", type: `"top" | "bottom" | "left" | "right"`, default: `"bottom"`, description: "Which edge." }, { name: "size", type: "number", default: "64", description: "Depth in px." }],
  },
  "sticker-preloader": {
    importLine: `import { StickerPreloader } from "@yaykit/ui";`,
    sections: [{ id: "intro", title: "Page intro", description: "Plays full screen, then peels away.", code: `<StickerPreloader duration={1600}><Logo /></StickerPreloader>`, render: () => <PreloaderDemo /> }],
    a11y: ["aria-hidden and short; it hides itself with CSS even if JavaScript fails.", "Skipped entirely in calm mode."],
    props: [{ name: "duration", type: "number", default: "1600", description: "Count-up time in ms." }, { name: "onDone", type: "() => void", description: "After it's gone." }],
  },
  "cursor-trail": {
    importLine: `import { CursorTrail } from "@yaykit/ui";`,
    sections: [{ id: "trail", title: "Move your pointer here", code: `<CursorTrail stickers={["★", "♥", "✦"]}>…</CursorTrail>`, render: () => <CursorTrail className="grid min-h-56 w-full place-items-center p-4 text-center rounded-[20px] border-[3px] border-dashed border-line"><p className="font-display text-2xl font-extrabold text-fg-muted">Wiggle the mouse ✦</p></CursorTrail> }],
    a11y: ["Decoration only (aria-hidden). Mouse and pen only; off in calm mode."],
    props: [{ name: "stickers", type: "ReactNode[]", description: "What falls off, in turn." }, { name: "spacing", type: "number", default: "48", description: "Pixels between stickers." }],
  },
  "hover-members": {
    importLine: `import { HoverMembers } from "@yaykit/ui";`,
    sections: [{ id: "team", title: "Who's on it", description: "Hover, or Tab to the stack and use ← →.", code: `<HoverMembers label="Project team" members={[{ name: "Gor Meshinyan" }, …]} />`, render: () => <HoverMembers label="Project team" members={[{ name: "Gor Meshinyan" }, { name: "Sam Lee" }, { name: "Lucy Hale" }, { name: "Kenji Park" }, { name: "Mia Chen" }]} /> }],
    a11y: ["A named list; every name is in the accessibility tree, not only on hover.", "Focusing the list fans it out; ← and → show each name in turn."],
    props: [{ name: "members", type: "{ name; src?; initials?; tone? }[]", description: "The people." }, { name: "label", type: "string", description: "Names the list." }],
  },
  "floating-help-button": {
    importLine: `import { FloatingHelpButton } from "@yaykit/ui";`,
    sections: [{ id: "help", title: "Drag it to a corner", description: "Drag it, or focus it and press Shift + arrows. Clicking still clicks.", code: `<FloatingHelpButton storageKey="help-corner" onClick={openHelp} />`, render: () => <HelpDemo /> }],
    a11y: ["A real button named “Help — drag, or Shift + arrow keys, to move”.", "Dragging is never needed: Shift + arrows move it between corners."],
    props: [
      { name: "defaultCorner", type: `"top-left" | … | "bottom-right"`, default: `"bottom-right"`, description: "Where it starts." },
      { name: "storageKey", type: "string", description: "Remember the corner." },
      { name: "inline", type: "boolean", description: "Stay inside the parent instead of the window." },
    ],
  },
  "breakpoint-indicator": {
    importLine: `import { BreakpointIndicator } from "@yaykit/ui";`,
    sections: [{ id: "bp", title: "Which screen size am I?", description: "Resize the window. In your app it sits in a corner and disappears in production.", code: `<BreakpointIndicator />`, render: () => <BreakpointIndicator inline showInProduction /> }],
    a11y: ["A developer tool; hidden in production builds unless showInProduction."],
    props: [{ name: "breakpoints", type: "Record<string, number>", description: "Defaults to Tailwind's sm–2xl." }, { name: "showInProduction", type: "boolean", default: "false", description: "Keep it in live builds." }],
  },
  coverflow: {
    importLine: `import { CoverflowCarousel } from "@yaykit/ui";`,
    sections: [
      {
        id: "packs",
        title: "Sticker packs",
        description: "Arrows, the buttons, a swipe, or click a side card.",
        code: `<CoverflowCarousel label="Sticker packs" items={[{ id: "lemon", label: "Lemon pack", content: <Card /> }, …]} />`,
        render: () => (
          <CoverflowCarousel
            className="w-full"
            label="Sticker packs"
            defaultIndex={2}
            items={fruit.map((f) => ({
              id: f.id,
              label: f.label,
              content: (
                <div className={`flex size-full flex-col items-center justify-center gap-3 ${f.bg}`}>
                  <span className="text-7xl min-w-0 wrap-anywhere">{f.e}</span>
                  <span className="rounded-[min(var(--yay-radius-pill),0.875rem)] border-[3px] border-edge bg-surface px-3 py-1 font-display font-extrabold text-fg min-w-0 wrap-anywhere">{f.label}</span>
                </div>
              ),
            }))}
          />
        ),
      },
    ],
    a11y: ["A carousel region; each slide is named “3 of 6: Kiwi pack”.", "Side slides are inert, so Tab only reaches the middle one.", "The position is announced as it changes.", calmNote],
    props: [
      { name: "items", type: "{ id; label; content }[]", description: "Slides." },
      { name: "label", type: "string", description: "Names the carousel." },
      { name: "defaultIndex / onIndexChange", type: "number", description: "Start and change." },
      { name: "cardWidth", type: "number", default: "220", description: "Card width in px." },
    ],
  },
  "video-player": {
    importLine: `import { VideoPlayer } from "@yaykit/ui";`,
    sections: [
      {
        id: "video",
        title: "With captions",
        description: "Sample clip: “flower” from MDN (CC0). Try K, ←/→, M, C and F with the player focused.",
        code: `<VideoPlayer title="Morning flower" src="/flower.webm" tracks={[{ src: "/flower.vtt", label: "English", srcLang: "en", default: true }]} />`,
        render: () => (
          <VideoPlayer
            className="w-full max-w-2xl"
            title="Morning flower"
            src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm"
            tracks={[{ src: "/media/sticker-demo.vtt", label: "English", srcLang: "en", default: true }]}
          />
        ),
      },
    ],
    a11y: [
      "Every control is a named button or slider; the seek slider says “1:05 of 3:20”.",
      "Keyboard: Space/K play, ←/→ 5 seconds, ↑/↓ volume, M mute, C captions, F full screen.",
      "Captions use real <track> files, so the browser's own caption settings apply.",
    ],
    props: [
      { name: "src / poster / title", type: "string", description: "The video and its name." },
      { name: "tracks", type: "{ src; label; srcLang; default? }[]", description: "Caption files (WebVTT)." },
      { name: "speeds", type: "number[]", default: "[0.5, 1, 1.25, 1.5, 2]", description: "Speed button steps." },
      { name: "crossOrigin", type: `"anonymous"`, description: "When captions are on another site." },
    ],
  },
  "knockout-bracket": {
    importLine: `import { KnockoutBracket } from "@yaykit/ui";`,
    sections: [{ id: "vote", title: "Sticker of the year", description: "Pick winners in the open matches.", code: `<KnockoutBracket label="Sticker of the year" rounds={rounds} onPick={(match, side) => …} />`, render: () => <BracketDemo /> }],
    a11y: ["Each round is a named list; each match reads “Lemon 42, Kiwi 31 — Lemon won”.", "With onPick, sides are toggle buttons (“Pick Cat”).", "Scrolls sideways on phones; the region can be focused to scroll with arrows."],
    props: [
      { name: "rounds", type: "{ name; matches: { id; a?; b?; winner? }[] }[]", description: "Left to right." },
      { name: "onPick", type: "(matchId, side) => void", description: "Turns it into a vote." },
    ],
  },
  "infinite-canvas": {
    importLine: `import { InfiniteCanvas } from "@yaykit/ui";`,
    sections: [{ id: "board", title: "A moodboard", description: "Drag the background to pan, drag stickers to move them, pinch or Ctrl/⌘ + scroll to zoom.", code: `<InfiniteCanvas label="Moodboard" items={[{ id: "a", x: 40, y: 40, label: "Lemon sticker", content: <Sticker /> }, …]} />`, render: () => <InfiniteCanvas className="w-full" label="Moodboard" items={canvasItems} /> }],
    a11y: ["Focus the board: arrows pan, + and − zoom, 0 resets.", "Items are listed for screen readers by their labels.", "Plain scrolling still scrolls the page, so it never traps you."],
    props: [
      { name: "items", type: "{ id; x; y; label; content; rotate? }[]", description: "What's on the board." },
      { name: "minZoom / maxZoom", type: "number", default: "0.4 / 2.5", description: "Zoom limits." },
      { name: "onItemsChange", type: "(items) => void", description: "After a sticker is moved." },
    ],
  },
};
