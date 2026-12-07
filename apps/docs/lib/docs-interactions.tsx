"use client";

import { useState } from "react";
import {
  AsciiWave,
  ContextMeter,
  EmojiReactions,
  EyeTracker,
  FlowCanvas,
  FoldingReceipt,
  GenerateButton,
  HeatMap,
  HoldToConfirm,
  HuddleCard,
  ImageAccordion,
  ImageCompare,
  LikeButton,
  MoodSlider,
  Particles,
  SignaturePad,
  SlideToConfirm,
  SwapPanel,
  SwipeActions,
  Textarea,
  TimeScrubber,
  TodoTower,
  VoiceNote,
  toast,
  type Reaction,
  type TodoItem,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const calm = "Calm mode (reduce motion): it still works, without the movement.";
const art = (bg: string, fg: string, text: string, w = 600, h = 400) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/><text x="${w / 2}" y="${h / 2}" font-family="system-ui" font-size="64" font-weight="800" fill="${fg}" text-anchor="middle" dominant-baseline="middle">${text}</text></svg>`)}`;
// eslint-disable-next-line @next/next/no-img-element
const Img = ({ src, alt = "" }: { src: string; alt?: string }) => <img src={src} alt={alt} className="block size-full object-cover" />;

/* ---- demos ------------------------------------------------------------------- */

function ReactionsDemo() {
  const [rs, setRs] = useState<Reaction[]>([
    { emoji: "🎉", label: "Party", count: 12, reacted: true },
    { emoji: "❤️", label: "Love", count: 8 },
    { emoji: "👀", label: "Eyes", count: 3 },
  ]);
  const choices = [{ emoji: "🔥", label: "Fire" }, { emoji: "😂", label: "Laugh" }, { emoji: "🙌", label: "Hooray" }, { emoji: "❤️", label: "Love" }];
  const react = (emoji: string) =>
    setRs((list) => {
      const found = list.find((r) => r.emoji === emoji);
      if (!found) return [...list, { emoji, label: choices.find((c) => c.emoji === emoji)?.label ?? emoji, count: 1, reacted: true }];
      return list.map((r) => (r.emoji === emoji ? { ...r, reacted: !r.reacted, count: r.count + (r.reacted ? -1 : 1) } : r));
    });
  return <EmojiReactions reactions={rs} onReact={react} choices={choices} />;
}

function GenerateDemo() {
  const [status, setStatus] = useState<"idle" | "working" | "done">("idle");
  return (
    <GenerateButton
      status={status}
      onClick={() => {
        setStatus("working");
        setTimeout(() => setStatus("done"), 1800);
        setTimeout(() => setStatus("idle"), 3600);
      }}
    >
      Generate stickers
    </GenerateButton>
  );
}

function SwapDemo() {
  const [flip, setFlip] = useState(false);
  const a = { label: "You pay", amount: "0.05", fiat: "$4,885.00", coin: "BTC", tone: "bg-accent text-on-accent" };
  const b = { label: "You receive", amount: "127.496", fiat: "$4,870.35", coin: "HYPE", tone: "bg-success text-on-success" };
  const [top, bottom] = flip ? [b, a] : [a, b];
  const row = (x: typeof a, label: string) => (
    <div className="flex items-end justify-between gap-3">
      <div>
        <p className="m-0 text-sm text-fg-muted">{label}</p>
        <p className="m-0 font-display text-3xl font-extrabold tabular-nums">{x.amount}</p>
        <p className="m-0 text-sm text-fg-muted tabular-nums">{x.fiat}</p>
      </div>
      <span className={`rounded-pill px-3 py-1 font-display font-extrabold ${x.tone}`}>{x.coin}</span>
    </div>
  );
  return <SwapPanel top={row(top, "You pay")} bottom={row(bottom, "You receive")} onSwap={() => setFlip((f) => !f)} />;
}

function ScrubDemo() {
  const [t, setT] = useState(42);
  return <TimeScrubber className="max-w-xl" duration={272} value={t} onValueChange={setT} markers={[{ time: 0, label: "Intro" }, { time: 60, label: "Printing" }, { time: 150, label: "Cutting" }, { time: 220, label: "Packing" }]} />;
}

function TodoDemo() {
  const [items, setItems] = useState<TodoItem[]>([
    { id: "1", text: "Draw the cat" },
    { id: "2", text: "Pick holo or matte" },
    { id: "3", text: "Approve the proof" },
  ]);
  return <TodoTower items={items} onItemsChange={setItems} />;
}

function ContextDemo() {
  const [text, setText] = useState("Write a sticker caption that makes people smile…");
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Textarea aria-label="Caption" value={text} onChange={(e) => setText(e.target.value)} rows={3} />
      <ContextMeter className="self-end" value={text.length} max={80} />
    </div>
  );
}

const heat = (() => {
  const out: Record<string, number> = {};
  const end = new Date(2026, 10, 27);
  for (let i = 0; i < 26 * 7; i++) {
    const d = new Date(end);
    d.setDate(end.getDate() - i);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    out[k] = (i * 7919) % 11 > 6 ? (i * 31) % 9 : 0;
  }
  return out;
})();

function HuddleDemo() {
  const [joined, setJoined] = useState(false);
  return (
    <HuddleCard
      title="Design huddle"
      joined={joined}
      onJoinedChange={setJoined}
      people={[{ name: "Ines", speaking: true }, { name: "Tom", muted: true }, ...(joined ? [{ name: "You" }] : [])]}
    />
  );
}

/* ---- docs -------------------------------------------------------------------- */

export const interactionDocs: Record<string, ComponentDoc> = {
  "like-button": {
    importLine: `import { LikeButton } from "@yaykit/ui";`,
    sections: [{ id: "like", title: "Press it", code: `<LikeButton count={1299} onLikedChange={save} />`, render: () => <LikeButton count={1299} />, motion: true }],
    a11y: ["A toggle button (aria-pressed) whose name includes the count.", calm],
    props: [
      { name: "liked / defaultLiked / onLikedChange", type: "boolean", description: "Control it." },
      { name: "count", type: "number", default: "0", description: "Likes before yours." },
      { name: "label", type: "string", default: `"Like"`, description: "Accessible name." },
    ],
  },
  "emoji-reactions": {
    importLine: `import { EmojiReactions } from "@yaykit/ui";`,
    sections: [{ id: "react", title: "React to a message", code: `<EmojiReactions reactions={reactions} onReact={toggle} choices={[{ emoji: "🔥", label: "Fire" }]} />`, render: () => <ReactionsDemo />, motion: true }],
    a11y: ["Each reaction is a toggle button named “Party: 12”.", "The picker is a popover of labelled buttons."],
    props: [
      { name: "reactions", type: "{ emoji; label; count; reacted? }[]", description: "What's shown." },
      { name: "onReact", type: "(emoji) => void", description: "Toggle yours." },
      { name: "choices", type: "{ emoji; label }[]", description: "Adds the + picker." },
    ],
  },
  "hold-to-confirm": {
    importLine: `import { HoldToConfirm } from "@yaykit/ui";`,
    sections: [{ id: "hold", title: "Hold to delete", description: "Press and hold. Let go early and nothing happens.", code: `<HoldToConfirm onConfirm={deleteProject}>Delete project</HoldToConfirm>`, render: () => <HoldToConfirm onConfirm={() => toast.danger("Deleted (not really)")}>Delete project</HoldToConfirm> }],
    a11y: ["Works with Space/Enter held down, not just pointers.", "A description tells screen readers to press and hold."],
    props: [
      { name: "onConfirm", type: "() => void", description: "Runs after a full hold." },
      { name: "duration", type: "number", default: "1200", description: "ms to hold." },
      { name: "tone", type: `"danger" | "primary"`, default: `"danger"`, description: "Fill colour." },
    ],
  },
  "generate-button": {
    importLine: `import { GenerateButton } from "@yaykit/ui";`,
    sections: [{ id: "gen", title: "Working… done", code: `<GenerateButton status={status} onClick={run}>Generate stickers</GenerateButton>`, render: () => <GenerateDemo />, motion: true }],
    a11y: ["aria-busy while working; progress and completion are announced."],
    props: [{ name: "status", type: `"idle" | "working" | "done"`, default: `"idle"`, description: "You control it." }],
  },
  "slide-to-confirm": {
    importLine: `import { SlideToConfirm } from "@yaykit/ui";`,
    sections: [{ id: "slide", title: "Slide to send", code: `<SlideToConfirm onConfirm={send} label="Slide to pay" doneLabel="Paid!" />`, render: () => <SlideToConfirm onConfirm={() => toast.success("Sent!")} /> }],
    a11y: ["A slider: arrows move it, End or Enter confirms."],
    props: [
      { name: "onConfirm", type: "() => void", description: "Runs at the end." },
      { name: "label / doneLabel", type: "string", description: "Texts." },
      { name: "resetAfter", type: "number", default: "1600", description: "ms before it resets (0 = stay)." },
    ],
  },
  "swap-panel": {
    importLine: `import { SwapPanel } from "@yaykit/ui";`,
    sections: [{ id: "swap", title: "Swap two sides", code: `<SwapPanel top={<Pay />} bottom={<Receive />} onSwap={flip} />`, render: () => <SwapDemo />, motion: true }],
    a11y: ["The swap button is labelled; the panels are plain content you control."],
    props: [
      { name: "top / bottom", type: "ReactNode", description: "The two panels." },
      { name: "onSwap", type: "() => void", description: "Swap your data." },
    ],
  },
  "image-compare": {
    importLine: `import { ImageCompare } from "@yaykit/ui";`,
    sections: [
      {
        id: "compare",
        title: "Before and after",
        code: `<ImageCompare before={<img src="/sketch.png" alt="" />} after={<img src="/sticker.png" alt="" />} />`,
        render: () => <ImageCompare className="aspect-[3/2] w-full max-w-xl" before={<Img src={art("#eadfcb", "#5e5870", "sketch")} />} after={<Img src={art("#d7381b", "#fff", "sticker!")} />} beforeLabel="Sketch" afterLabel="Sticker" />,
      },
    ],
    a11y: ["The divider is a slider (arrows, Page Up/Down, Home/End)."],
    props: [
      { name: "before / after", type: "ReactNode", description: "Usually images." },
      { name: "beforeLabel / afterLabel", type: "string", description: "Corner tags and names." },
      { name: "defaultPosition", type: "number", default: "50", description: "Starting %." },
    ],
  },
  "time-scrubber": {
    importLine: `import { TimeScrubber } from "@yaykit/ui";`,
    sections: [{ id: "scrub", title: "Scrub a video", code: `<TimeScrubber duration={272} value={t} onValueChange={setT} markers={[{ time: 60, label: "Printing" }]} />`, render: () => <ScrubDemo />, align: "start" }],
    a11y: ["A slider that reads “1:23 of 4:32”; arrows step 5 s, Page keys 30 s."],
    props: [
      { name: "duration", type: "number", description: "Seconds." },
      { name: "value / onValueChange", type: "number", description: "Current second." },
      { name: "markers", type: "{ time; label }[]", description: "Chapters." },
    ],
  },
  "mood-slider": {
    importLine: `import { MoodSlider } from "@yaykit/ui";`,
    sections: [{ id: "mood", title: "How was your order?", code: `<MoodSlider label="How was your order?" onValueChange={setMood} />`, render: () => <MoodSlider label="How was your order?" />, motion: true }],
    a11y: ["A native range input — it reads the mood name, not a number."],
    props: [
      { name: "moods", type: "string[]", description: "One label per step." },
      { name: "value / onValueChange", type: "number", description: "Index." },
    ],
  },
  "signature-pad": {
    importLine: `import { SignaturePad } from "@yaykit/ui";`,
    sections: [{ id: "sign", title: "Sign here", code: `<SignaturePad onValueChange={({ image, typed }) => save(image ?? typed)} />`, render: () => <SignaturePad /> }],
    a11y: ["“Type it instead” swaps the drawing area for a text box — signing never needs fine motor control.", "Undo and Clear are buttons."],
    props: [
      { name: "onValueChange", type: "({ image, typed }) => void", description: "A PNG data URL or the typed name." },
      { name: "height", type: "number", default: "180", description: "Pad height." },
    ],
  },
  "swipe-actions": {
    importLine: `import { SwipeActions } from "@yaykit/ui";`,
    sections: [
      {
        id: "swipe",
        title: "Swipe a row",
        description: "Swipe left on a row (or Tab into it).",
        code: `<SwipeActions actions={[{ label: "Archive", tone: "success", onSelect: archive }, { label: "Delete", tone: "danger", onSelect: remove }]}>
  <Row />
</SwipeActions>`,
        render: () => (
          <div className="flex w-full max-w-md flex-col gap-2">
            {["Ana: Your stickers shipped!", "Ben: Can I get holo?", "Cleo: Proof looks great"].map((m) => (
              <SwipeActions key={m} actions={[{ label: "Archive", tone: "success", onSelect: () => toast("Archived") }, { label: "Delete", tone: "danger", onSelect: () => toast.danger("Deleted") }]}>
                <p className="m-0 px-4 py-3 font-semibold">{m}</p>
              </SwipeActions>
            ))}
          </div>
        ),
      },
    ],
    a11y: ["Actions are real buttons; focusing the row slides them out, Escape slides them back."],
    props: [{ name: "actions", type: "{ label; icon?; tone?; onSelect }[]", description: "Shown behind the row." }],
  },
  "todo-tower": {
    importLine: `import { TodoTower } from "@yaykit/ui";`,
    sections: [{ id: "todo", title: "Stack them up", code: `<TodoTower items={items} onItemsChange={setItems} />`, render: () => <TodoDemo />, motion: true }],
    a11y: ["A list of real checkboxes; the remaining count is announced."],
    props: [
      { name: "items / onItemsChange", type: "{ id; text; done? }[]", description: "Your to-dos." },
      { name: "label / placeholder", type: "string", description: "Texts." },
    ],
  },
  "context-meter": {
    importLine: `import { ContextMeter } from "@yaykit/ui";`,
    sections: [{ id: "meter", title: "With a text box", code: `<ContextMeter value={text.length} max={80} />`, render: () => <ContextDemo /> }],
    a11y: ["A meter that reads “64 of 80 characters”."],
    props: [
      { name: "value / max", type: "number", description: "Usage." },
      { name: "unit", type: "string", default: `"characters"`, description: "e.g. tokens." },
    ],
  },
  "voice-note": {
    importLine: `import { VoiceNote } from "@yaykit/ui";`,
    sections: [{ id: "voice", title: "A voice message", description: "Add your own audio file as `src`.", code: `<VoiceNote src="/note.mp3" />`, render: () => <VoiceNote src="/media/voice-note.wav" /> }],
    a11y: ["Play/Pause and speed are labelled buttons; the waveform is a seek slider."],
    props: [
      { name: "src", type: "string", description: "Audio URL." },
      { name: "peaks", type: "number[]", description: "Bar heights 0–1 (generated if missing)." },
    ],
  },
  "heat-map": {
    importLine: `import { HeatMap } from "@yaykit/ui";`,
    sections: [{ id: "heat", title: "Six months of orders", code: `<HeatMap label="Orders" data={{ "2026-11-25": 4, … }} weeks={26} unit="orders" />`, render: () => <HeatMap label="Orders" data={heat} end={new Date(2026, 10, 27)} unit="orders" />, align: "start" }],
    a11y: ["An image with a summary (total and busiest day); hover shows each day."],
    props: [
      { name: "data", type: "Record<isoDate, number>", description: "Counts per day." },
      { name: "weeks", type: "number", default: "26", description: "How far back." },
      { name: "end", type: "Date", description: "Last day (default today)." },
    ],
  },
  "huddle-card": {
    importLine: `import { HuddleCard } from "@yaykit/ui";`,
    sections: [{ id: "huddle", title: "Join the call", code: `<HuddleCard title="Design huddle" people={[{ name: "Ines", speaking: true }]} joined={joined} onJoinedChange={setJoined} />`, render: () => <HuddleDemo />, motion: true }],
    a11y: ["Speaking and muted states are spoken, not just shown."],
    props: [
      { name: "people", type: "{ name; avatar?; speaking?; muted? }[]", description: "Who's in." },
      { name: "joined / onJoinedChange", type: "boolean", description: "Your state." },
    ],
  },
  "folding-receipt": {
    importLine: `import { FoldingReceipt } from "@yaykit/ui";`,
    sections: [{ id: "bill", title: "Split the bill", code: `<FoldingReceipt title="Dinner at Paper Cat" lines={[{ label: "Pizza", amount: 18 }]} />`, render: () => <FoldingReceipt title="Dinner at Paper Cat Café" lines={[{ label: "2 × Pizza", amount: 36 }, { label: "Lemonade", amount: 6.5 }, { label: "Tiramisu", amount: 8 }, { label: "Tip", amount: 7 }]} />, motion: true }],
    a11y: ["A disclosure button (aria-expanded) controls the lines."],
    props: [
      { name: "lines", type: "{ label; amount }[]", description: "Items." },
      { name: "currency / locale", type: "string", default: `"USD"`, description: "Formatting." },
    ],
  },
  "image-accordion": {
    importLine: `import { ImageAccordion } from "@yaykit/ui";`,
    sections: [
      {
        id: "acc",
        title: "Hover the panels",
        code: `<ImageAccordion items={[{ title: "Holo", body: "…", media: <img … /> }]} />`,
        render: () => (
          <ImageAccordion
            className="max-w-3xl"
            items={[
              ["Holo", "#d7381b", "#fff", "Rainbow shimmer"],
              ["Matte", "#ffc531", "#1d1a2b", "Soft and writable"],
              ["Vinyl", "#3fc1a0", "#1d1a2b", "Outdoor-proof"],
              ["Glitter", "#5aa9ff", "#1d1a2b", "Sparkly everywhere"],
            ].map(([t, bg, fg, b]) => ({ title: t!, body: b, media: <Img src={art(bg!, fg!, "✦", 400, 600)} /> }))}
          />
        ),
        motion: true,
      },
    ],
    a11y: ["Each panel is a button with aria-expanded; focus opens it too."],
    props: [{ name: "items", type: "{ title; body?; media }[]", description: "Panels." }],
  },
  "eye-tracker": {
    importLine: `import { EyeTracker } from "@yaykit/ui";`,
    sections: [{ id: "eyes", title: "Say hi to Yay", description: "Move the pointer around.", code: `<EyeTracker size={140} />`, render: () => <div className="flex gap-10"><EyeTracker size={140} /><EyeTracker size={90} /></div>, motion: true }],
    a11y: ["Decorative unless you give it a label.", calm],
    props: [
      { name: "size", type: "number", default: "120", description: "px." },
      { name: "label", type: "string", description: "Makes it an image with a name." },
    ],
  },
  "flow-canvas": {
    importLine: `import { FlowCanvas } from "@yaykit/ui";`,
    sections: [
      {
        id: "flow",
        title: "An order workflow",
        code: `<FlowCanvas label="Order workflow" nodes={[{ id: "a", x: 20, y: 40, title: "New order" }, …]} edges={[{ from: "a", to: "b" }]} />`,
        render: () => (
          <FlowCanvas
            className="w-full"
            label="Order workflow"
            nodes={[
              { id: "a", x: 20, y: 40, title: "New order", subtitle: "From the shop", status: "done", icon: <span>🛒</span> },
              { id: "b", x: 280, y: 40, title: "Make proof", subtitle: "AI draft", status: "running", icon: <span>✦</span> },
              { id: "c", x: 540, y: 10, title: "Email customer", subtitle: "Proof ready", status: "idle", icon: <span>✉</span> },
              { id: "d", x: 540, y: 120, title: "Print queue", subtitle: "Holo · 40", status: "idle", icon: <span>🖨</span> },
            ]}
            edges={[{ from: "a", to: "b" }, { from: "b", to: "c" }, { from: "b", to: "d" }]}
            height={230}
          />
        ),
        align: "start",
      },
    ],
    a11y: ["Read as an ordered list; each node says its status and what comes next."],
    props: [
      { name: "nodes", type: "{ id; x; y; title; subtitle?; icon?; status? }[]", description: "Positioned in px." },
      { name: "edges", type: "{ from; to }[]", description: "Wires." },
      { name: "label", type: "string", description: "Names the list." },
    ],
  },
  particles: {
    importLine: `import { Particles } from "@yaykit/ui";`,
    sections: [
      {
        id: "particles",
        title: "Drift and trail",
        description: "Move the pointer over the right box.",
        code: `<Particles className="absolute inset-0" />
<Particles mode="trail" className="absolute inset-0" />`,
        render: () => (
          <div className="grid w-full gap-4 sm:grid-cols-2">
            <div className="relative h-48 overflow-hidden rounded-card border-2 border-line bg-surface"><Particles className="absolute inset-0" /></div>
            <div className="relative h-48 overflow-hidden rounded-card border-2 border-line bg-surface"><Particles mode="trail" className="absolute inset-0" /><p className="relative m-4 text-sm text-fg-muted">Draw here ✨</p></div>
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["Decorative (aria-hidden).", calm],
    props: [
      { name: "mode", type: `"drift" | "trail"`, default: `"drift"`, description: "Floating or following." },
      { name: "density", type: "number", default: "40", description: "Specks (drift)." },
      { name: "colors", type: "string[]", description: "Palette." },
    ],
  },
  "ascii-wave": {
    importLine: `import { AsciiWave } from "@yaykit/ui";`,
    sections: [{ id: "ascii", title: "Loading, retro style", code: `<AsciiWave label="Printing your stickers" />`, render: () => <AsciiWave label="Printing your stickers" cols={44} rows={10} />, motion: true }],
    a11y: ["A status with a label; pass status={false} to use it as decoration.", calm],
    props: [
      { name: "cols / rows", type: "number", default: "36 / 8", description: "Grid size." },
      { name: "label", type: "string", default: `"Loading"`, description: "Spoken." },
    ],
  },
};
