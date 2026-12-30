"use client";

import { useEffect, useRef, useState } from "react";
import {
  BentoGrid,
  BentoTile,
  Button,
  ComparisonTable,
  DeviceFrame,
  DeviceScroll,
  Dock,
  FloatingNavbar,
  Kanban,
  LogoCloud,
  MediaExpand,
  PromptInput,
  ScrollMorph,
  StreamingText,
  SuggestionChips,
  ThinkingPanel,
  TimeSlotPicker,
  ToolCallCard,
  WeekSchedule,
  type KanbanColumn,
  type ScheduleEvent,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const art = (bg: string, fg: string, text: string, w = 1200, h = 750) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/><text x="${w / 2}" y="${h / 2}" font-family="system-ui" font-size="90" font-weight="800" fill="${fg}" text-anchor="middle" dominant-baseline="middle">${text}</text></svg>`)}`;
// eslint-disable-next-line @next/next/no-img-element
const Img = ({ src }: { src: string }) => <img src={src} alt="" className="block size-full object-cover" />;
const icon = (d: string) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;

const reply =
  "Here's a plan for your holo pack: six cats, each with a 3 mm white edge, printed on rainbow vinyl. I'd keep the tails chunky so the cut stays clean, and add one surprise sticker as a thank-you.";

const ChatDemo = () => {
  const [draft, setDraft] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    setBusy(false);
  };
  const ask = () => {
    setDraft("");
    setText("");
    setBusy(true);
    let i = 0;
    const words = reply.split(" ");
    timer.current = setInterval(() => {
      i++;
      setText(words.slice(0, i).join(" "));
      if (i >= words.length) stop();
    }, 70);
  };
  useEffect(() => () => stop(), []);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {text ? (
        <div className="flex flex-col gap-2 rounded-card border-2 border-line bg-surface p-4">
          <ThinkingPanel active={busy && text.split(" ").length < 4} summary={busy ? undefined : "Thought for 2 seconds"}>Checked sticker sizes and which shapes cut cleanly.</ThinkingPanel>
          <StreamingText text={text} streaming={busy} />
        </div>
      ) : (
        <SuggestionChips suggestions={["Plan a holo cat pack", "Write a sticker caption", "Which finish for laptops?"]} onSelect={(s) => (setDraft(s), setTimeout(ask, 200))} />
      )}
      <PromptInput
        value={draft}
        onValueChange={setDraft}
        onSubmit={ask}
        busy={busy}
        onStop={stop}
        tools={
          <Button type="button" variant="ghost" size="sm" aria-label="Attach a file">
            {icon("M21 12l-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 8")}
          </Button>
        }
      />
    </div>
  );
};

const KanbanDemo = () => {
  const [cols, setCols] = useState<KanbanColumn[]>([
    { id: "todo", title: "To do", cards: [{ id: "1", title: "Draw holo cats" }, { id: "2", title: "Pick vinyl" }] },
    { id: "doing", title: "Printing", cards: [{ id: "3", title: "Fern pack ×40" }] },
    { id: "done", title: "Shipped", cards: [{ id: "4", title: "Night stars ×12" }] },
  ]);
  return <Kanban label="Studio board" columns={cols} onColumnsChange={setCols} />;
};

const SlotsDemo = () => {
  const [t, setT] = useState<string | null>("10:30");
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <TimeSlotPicker label="Pick a time on Tuesday" value={t} onValueChange={setT} slots={[{ time: "09:00" }, { time: "09:30", available: false }, { time: "10:30", note: "2 left" }, { time: "12:00" }, { time: "14:00", available: false }, { time: "15:30" }, { time: "17:00", note: "1 left" }, { time: "18:30" }]} />
      <p className="m-0 text-sm text-fg-muted">Picked: {t ?? "—"}</p>
    </div>
  );
};

const classes: ScheduleEvent[] = [
  { id: "1", title: "Reformer", day: 0, start: "08:00", end: "09:00", tone: "tomato", note: "Ana" },
  { id: "2", title: "Mat flow", day: 0, start: "18:00", end: "19:00", tone: "mint" },
  { id: "3", title: "Beginners", day: 1, start: "10:00", end: "11:30", tone: "sky" },
  { id: "4", title: "Reformer", day: 2, start: "08:00", end: "09:00", tone: "tomato" },
  { id: "5", title: "Stretch", day: 3, start: "12:30", end: "13:15", tone: "sunny" },
  { id: "6", title: "Mat flow", day: 4, start: "17:00", end: "18:00", tone: "mint" },
  { id: "7", title: "Weekend jam", day: 5, start: "10:00", end: "12:00", tone: "berry" },
];

export const phase2Docs: Record<string, ComponentDoc> = {
  "device-scroll": {
    importLine: `import { DeviceScroll } from "@yaykit/ui";`,
    sections: [{ id: "scroll", title: "Tilt up as you scroll", code: `<DeviceScroll title={<h2>Everything in one place</h2>}>\n  <img src="/dashboard.png" alt="The dashboard" />\n</DeviceScroll>`, render: () => <DeviceScroll className="w-full" title={<h3 className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Everything in one place</h3>}><Img src={art("#fffbf4", "#d7381b", "Your dashboard ✦")} /></DeviceScroll>, motion: true, align: "start" }],
    a11y: ["Your screen content keeps its own semantics.", "Calm mode: shown flat, no tilt."],
    props: [
      { name: "children", type: "ReactNode", description: "The screen." },
      { name: "title", type: "ReactNode", description: "Above the device." },
      { name: "device", type: `"laptop" | "tablet"`, default: `"laptop"`, description: "Frame." },
    ],
  },
  "media-expand": {
    importLine: `import { MediaExpand } from "@yaykit/ui";`,
    sections: [{ id: "expand", title: "Grow to full screen", description: "Scroll down slowly.", code: `<MediaExpand media={<img src="/studio.jpg" alt="" />} title={<h2>Inside the studio</h2>} />`, render: () => <MediaExpand className="w-full" media={<Img src={art("#3fc1a0", "#1d1a2b", "the studio")} />} title={<h3 className="m-0 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.04em] text-[#fff] drop-shadow-lg min-w-0 wrap-anywhere">Inside the studio</h3>} />, motion: true, align: "start" }],
    a11y: ["The title is real text over the picture.", "Calm mode: a normal large picture, no pinning."],
    props: [
      { name: "media", type: "ReactNode", description: "Image or video." },
      { name: "title", type: "ReactNode", description: "Fades as the picture grows." },
      { name: "children", type: "ReactNode", description: "Shown at the end." },
    ],
  },
  "scroll-morph": {
    importLine: `import { ScrollMorph } from "@yaykit/ui";`,
    sections: [
      {
        id: "morph",
        title: "One sticker, many shapes",
        code: `<ScrollMorph stages={[{ title: "Draw", tone: "bg-primary" }, { title: "Cut", tone: "bg-accent" }, …]} />`,
        render: () => (
          <ScrollMorph
            className="w-full"
            stages={[
              { title: "Draw it", body: "Any doodle, any shape.", tone: "bg-primary" },
              { title: "Cut it", body: "A thick white edge, every time.", tone: "bg-accent" },
              { title: "Stick it", body: "Laptops, bottles, planners.", tone: "bg-success" },
              { title: "Love it", body: "Reprints are free.", tone: "bg-berry" },
            ]}
          />
        ),
        motion: true,
        align: "start",
      },
    ],
    a11y: ["The current stage's text is announced politely.", "Calm mode: no pinning."],
    props: [{ name: "stages", type: "{ title; body?; tone }[]", description: "tone is a background class." }],
  },
  "floating-navbar": {
    importLine: `import { FloatingNavbar } from "@yaykit/ui";`,
    sections: [
      {
        id: "nav",
        title: "Floats, hides, returns",
        description: "This one is pinned to the top of this page — scroll down and up.",
        code: `<FloatingNavbar>\n  <strong>Holo Studio</strong>\n  <nav>…</nav>\n</FloatingNavbar>`,
        render: () => (
          <>
            <FloatingNavbar>
              <span className="font-display font-extrabold min-w-0 wrap-anywhere">Holo Studio</span>
              <nav aria-label="Demo" className="ms-auto flex max-w-full flex-wrap justify-end gap-1">
                <Button variant="ghost" size="sm">Packs</Button>
                <Button size="sm">Start</Button>
              </nav>
            </FloatingNavbar>
            <p className="m-0 text-fg-muted">↑ It's floating at the top of the window.</p>
          </>
        ),
      },
    ],
    a11y: ["A banner landmark; focusing anything inside brings it back."],
    props: [{ name: "autoHide", type: "boolean", default: "true", description: "Hide on scroll down." }],
  },
  dock: {
    importLine: `import { Dock } from "@yaykit/ui";`,
    sections: [
      {
        id: "dock",
        title: "Pass the pointer over it",
        code: `<Dock items={[{ label: "Home", icon: <HomeIcon />, href: "/", active: true }, …]} />`,
        render: () => (
          <div className="flex h-44 items-end">
            <Dock
              items={[
                { label: "Home", icon: icon("M4 11l8-7 8 7v9h-5v-6H9v6H4z"), active: true, onSelect: () => {} },
                { label: "Packs", icon: icon("M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"), onSelect: () => {} },
                { label: "Orders", icon: icon("M5 7h14l-1.5 11h-11zM9 7a3 3 0 0 1 6 0"), onSelect: () => {} },
                { label: "Messages", icon: icon("M4 5h16v11H9l-5 4z"), onSelect: () => {} },
                { label: "Settings", icon: icon("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"), onSelect: () => {} },
              ]}
            />
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["A nav of labelled links or buttons; names show on hover and focus.", "Calm mode: no magnifying."],
    props: [
      { name: "items", type: "{ label; icon; href?; onSelect?; active? }[]", description: "Icons." },
      { name: "magnify", type: "number", default: "1.6", description: "Biggest scale." },
    ],
  },
  "prompt-input": {
    importLine: `import { PromptInput, StreamingText, ThinkingPanel, SuggestionChips } from "@yaykit/ui";`,
    sections: [{ id: "chat", title: "A tiny AI chat", description: "Pick a suggestion or type, then press Enter.", code: `<PromptInput value={draft} onValueChange={setDraft} onSubmit={ask} busy={streaming} onStop={stop} />`, render: () => <ChatDemo />, align: "start" }],
    a11y: ["A labelled textarea; Enter sends, Shift+Enter adds a line.", "While busy, Send becomes a labelled Stop button."],
    props: [
      { name: "value / onValueChange / onSubmit", type: "string", description: "The text." },
      { name: "busy / onStop", type: "boolean / () => void", description: "Streaming state." },
      { name: "tools / attachments", type: "ReactNode", description: "Extra controls and chips." },
    ],
  },
  "streaming-text": {
    importLine: `import { StreamingText } from "@yaykit/ui";`,
    sections: [{ id: "stream", title: "Word by word", code: `<StreamingText text={partial} streaming={!done} />`, render: () => <ChatDemo />, align: "start" }],
    a11y: ["aria-busy while streaming, so screen readers read the reply once, when it's complete."],
    props: [
      { name: "text", type: "string", description: "Everything so far." },
      { name: "streaming", type: "boolean", default: "false", description: "Shows the cursor." },
    ],
  },
  "thinking-panel": {
    importLine: `import { ThinkingPanel } from "@yaykit/ui";`,
    sections: [{ id: "think", title: "Folded reasoning", code: `<ThinkingPanel summary="Thought for 6 seconds">…</ThinkingPanel>`, render: () => <ThinkingPanel className="w-full max-w-lg" summary="Thought for 6 seconds">I compared holo and matte for laptops: holo catches light, matte photographs better. Laptops get handled a lot, so vinyl is the safest base.</ThinkingPanel> }],
    a11y: ["A native details/summary disclosure."],
    props: [
      { name: "active", type: "boolean", default: "false", description: "Still thinking (pulses)." },
      { name: "summary", type: "ReactNode", description: "The line you click." },
    ],
  },
  "suggestion-chips": {
    importLine: `import { SuggestionChips } from "@yaykit/ui";`,
    sections: [{ id: "chips", title: "Try asking…", code: `<SuggestionChips suggestions={["Plan a holo pack", …]} onSelect={ask} />`, render: () => <SuggestionChips suggestions={["Plan a holo cat pack", "Write a sticker caption", "Which finish for laptops?"]} onSelect={() => {}} /> }],
    a11y: ["A labelled group of buttons."],
    props: [{ name: "suggestions / onSelect", type: "string[] / (s) => void", description: "Prompts." }],
  },
  "tool-call-card": {
    importLine: `import { ToolCallCard } from "@yaykit/ui";`,
    sections: [
      {
        id: "tool",
        title: "What the assistant did",
        code: `<ToolCallCard name="search_packs" status="done" input={{ query: "cats" }} output={results} />`,
        render: () => (
          <div className="flex w-full max-w-lg flex-col gap-2">
            <ToolCallCard name="search_packs" status="done" input={{ query: "holo cats", limit: 3 }} output={["Holo cats", "Sleepy cats", "Cat café"]} />
            <ToolCallCard name="create_proof" status="running" input={{ pack: "Holo cats", finish: "holo" }} />
            <ToolCallCard name="send_email" status="error" output="Mailbox full" />
          </div>
        ),
      },
    ],
    a11y: ["A disclosure; the status is text, not just colour."],
    props: [
      { name: "name / status", type: `string / "running" | "done" | "error"`, description: "Header." },
      { name: "input / output", type: "unknown", description: "Shown as JSON." },
    ],
  },
  kanban: {
    importLine: `import { Kanban } from "@yaykit/ui";`,
    sections: [{ id: "board", title: "Drag between columns", description: "Drag a card by its grip — or focus the grip, press Space, use the arrows, Space again.", code: `<Kanban label="Studio board" columns={cols} onColumnsChange={setCols} />`, render: () => <KanbanDemo />, align: "start" }],
    a11y: ["Grips are toggle buttons; ↑↓ move within a column, ←→ across columns, Escape cancels.", "Every pick-up, move and drop is announced with the column and position."],
    props: [
      { name: "columns / onColumnsChange", type: "{ id; title; cards }[]", description: "Your board." },
      { name: "renderCard", type: "(card) => ReactNode", description: "Custom card content." },
      { name: "label", type: "string", description: "Names the board." },
    ],
  },
  "time-slot-picker": {
    importLine: `import { TimeSlotPicker } from "@yaykit/ui";`,
    sections: [{ id: "slots", title: "Book a class", code: `<TimeSlotPicker label="Pick a time" slots={[{ time: "09:00" }, { time: "09:30", available: false }]} value={t} onValueChange={setT} />`, render: () => <SlotsDemo /> }],
    a11y: ["A radio group; arrows skip full slots. Times follow the reader's clock."],
    props: [
      { name: "slots", type: `{ time: "HH:mm"; available?; note? }[]`, description: "Times." },
      { name: "value / onValueChange", type: "string", description: "Picked time." },
    ],
  },
  "week-schedule": {
    importLine: `import { WeekSchedule } from "@yaykit/ui";`,
    sections: [{ id: "week", title: "A class timetable", code: `<WeekSchedule label="Classes" start={monday} events={classes} onSelect={open} />`, render: () => <WeekSchedule className="w-full" label="Classes this week" start={new Date(2026, 10, 30)} days={6} events={classes} hours={[7, 20]} />, align: "start" }],
    a11y: ["Each day is a region with a list of event buttons, in time order."],
    props: [
      { name: "start / days", type: "Date / number", description: "Range shown." },
      { name: "events", type: "{ id; title; day; start; end; tone?; note? }[]", description: "Events." },
      { name: "hours", type: "[number, number]", default: "[8, 20]", description: "Visible hours." },
    ],
  },
  "device-frame": {
    importLine: `import { DeviceFrame } from "@yaykit/ui";`,
    sections: [
      {
        id: "frames",
        title: "Phone, laptop, browser",
        code: `<DeviceFrame device="phone"><img … /></DeviceFrame>`,
        render: () => (
          <div className="grid w-full items-center gap-8 md:grid-cols-[auto_1fr]">
            <DeviceFrame device="phone" className="w-44"><Img src={art("#d7381b", "#fff", "app", 390, 845)} /></DeviceFrame>
            <DeviceFrame device="browser" url="holostudio.example"><Img src={art("#ffc531", "#1d1a2b", "website")} /></DeviceFrame>
          </div>
        ),
        align: "start",
      },
    ],
    a11y: ["Purely a frame; your screenshot needs its own alt text."],
    props: [
      { name: "device", type: `"phone" | "laptop" | "browser"`, default: `"phone"`, description: "Frame." },
      { name: "url", type: "string", description: "Browser bar text." },
    ],
  },
  "bento-grid": {
    importLine: `import { BentoGrid, BentoTile } from "@yaykit/ui";`,
    sections: [
      {
        id: "bento",
        title: "Mixed-size tiles",
        code: `<BentoGrid>\n  <BentoTile size="2x2" tone="tomato">…</BentoTile>\n  <BentoTile>…</BentoTile>\n</BentoGrid>`,
        render: () => (
          <BentoGrid className="w-full">
            <BentoTile size="2x2" tone="tomato"><h3 className="m-0 font-display text-3xl font-extrabold min-w-0 wrap-anywhere">Any shape</h3><p className="m-0 mt-auto">We cut around your art.</p></BentoTile>
            <BentoTile tone="sunny"><h3 className="m-0 font-display text-xl font-extrabold min-w-0 wrap-anywhere">Holo</h3></BentoTile>
            <BentoTile><h3 className="m-0 font-display text-xl font-extrabold min-w-0 wrap-anywhere">3 days</h3><p className="m-0 mt-auto text-sm text-fg-muted min-w-0 wrap-anywhere">To your door</p></BentoTile>
            <BentoTile size="2x1" tone="mint"><h3 className="m-0 font-display text-xl font-extrabold min-w-0 wrap-anywhere">Free reprints</h3></BentoTile>
          </BentoGrid>
        ),
        align: "start",
      },
    ],
    a11y: ["Plain layout; reading order follows your markup."],
    props: [
      { name: "size", type: `"1x1" | "2x1" | "1x2" | "2x2"`, default: `"1x1"`, description: "On BentoTile." },
      { name: "tone", type: `"paper" | "tomato" | "sunny" | "mint" | "sky" | "ink"`, default: `"paper"`, description: "On BentoTile." },
    ],
  },
  "logo-cloud": {
    importLine: `import { LogoCloud } from "@yaykit/ui";`,
    sections: [
      {
        id: "logos",
        title: "Grid or strip",
        code: `<LogoCloud logos={[{ name: "Paper Cat Café" }, …]} />\n<LogoCloud variant="marquee" logos={…} />`,
        render: () => {
          const logos = ["Paper Cat Café", "Holo Records", "Fern & Co", "Tiny Tomato", "Night Owl", "Sunny Skates"].map((name) => ({ name }));
          return (
            <div className="flex w-full flex-col gap-10">
              <LogoCloud logos={logos} />
              <LogoCloud variant="marquee" title="As seen on laptops at" logos={logos} />
            </div>
          );
        },
        align: "start",
      },
    ],
    a11y: ["A named section; the strip uses Marquee, so it can be paused."],
    props: [
      { name: "logos", type: "{ name; logo? }[]", description: "Clients." },
      { name: "variant", type: `"grid" | "marquee"`, default: `"grid"`, description: "Layout." },
    ],
  },
  "comparison-table": {
    importLine: `import { ComparisonTable } from "@yaykit/ui";`,
    sections: [
      {
        id: "compare",
        title: "Compare plans",
        code: `<ComparisonTable caption="Plans" plans={[{ name: "Doodle" }, { name: "Holo", highlight: true }]} rows={[{ feature: "Holo finish", values: [false, true] }]} />`,
        render: () => (
          <ComparisonTable
            className="w-full"
            caption="Compare plans"
            plans={[{ name: "Doodle", price: "Free" }, { name: "Holo", price: "$12/mo", highlight: true }, { name: "Studio", price: "$39/mo" }]}
            rows={[
              { feature: "Designs a month", values: ["10", "Unlimited", "Unlimited"] },
              { feature: "Holo finish", values: [false, true, true] },
              { feature: "Custom shapes", values: [false, false, true] },
              { feature: "Team seats", values: ["1", "1", "5"] },
            ]}
          />
        ),
        align: "start",
      },
    ],
    a11y: ["A real table with a caption, column and row headers; ticks and dashes are read as “Included” / “Not included”."],
    props: [
      { name: "plans", type: "{ name; price?; highlight? }[]", description: "Columns." },
      { name: "rows", type: "{ feature; values: (boolean | string)[] }[]", description: "Rows." },
      { name: "caption", type: "string", description: "Names the table." },
    ],
  },
};

