"use client";

import { useState } from "react";
import {
  AudioPlayer,
  BentoCard,
  Card,
  ClientOnly,
  IncidentTimeline,
  NutritionBars,
  OnboardingChecklist,
  PostCard,
  SeatPicker,
  Skeleton,
  SleepChart,
  StoryRing,
  StoryViewer,
  UptimeBars,
  seatRows,
  type Story,
  type UptimeDay,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const pic = (emoji: string, from: string, to: string) => (
  <div className="grid size-full place-items-center text-[6rem]" style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
    <span aria-hidden="true">{emoji}</span>
  </div>
);

const gor = { name: "Gor M.", initials: "GM", tone: "tomato" as const, handle: "gor" };
const sam = { name: "Sam Lee", initials: "SL", tone: "sky" as const, handle: "samlee" };
const mia = { name: "Mia Chen", initials: "MC", tone: "berry" as const, handle: "mia" };

const stories: Story[] = [
  { id: "sam", author: sam, items: [{ id: "1", content: pic("☕", "#ffd6a5", "#fdffb6"), label: "A coffee with a lemon sticker" }, { id: "2", content: pic("🛹", "#a0c4ff", "#bdb2ff"), label: "A sticker-covered skateboard" }] },
  { id: "mia", author: mia, items: [{ id: "1", content: pic("🖨️", "#caffbf", "#9bf6ff"), label: "The print shop at 7am" }] },
  { id: "gor", author: gor, seen: true, items: [{ id: "1", content: pic("🌄", "#ffadad", "#bdb2ff"), label: "Sunrise over the mountains" }] },
];

const StoriesDemo = () => {
  const [open, setOpen] = useState<number | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const list = stories.map((s) => ({ ...s, seen: s.seen || seen.includes(s.id) }));
  return (
    <>
      <StoryRing stories={list} onOpenStory={setOpen} />
      <StoryViewer stories={list} openIndex={open} onOpenIndexChange={setOpen} onSeen={(id) => setSeen((x) => [...x, id])} onReply={() => {}} />
    </>
  );
};

const SeatsDemo = () => {
  const [v, setV] = useState<string[]>([]);
  return (
    <SeatPicker
      rows={seatRows(["aaxx_aaaa_xxaa", "aaaa_axxa_aaaa", "waaa_aaaa_aaaw", "vvvv_vvvv_vvvv"])}
      value={v}
      onValueChange={setV}
      max={4}
    />
  );
};

const at = (h: number, m = 0) => new Date(2026, 10, 28, h, m);
const night = (() => {
  const plan: ["light" | "deep" | "rem" | "awake", number][] = [["light", 25], ["deep", 55], ["light", 35], ["rem", 20], ["awake", 6], ["light", 40], ["deep", 35], ["rem", 30], ["light", 45], ["rem", 25]];
  let t = at(23, 10).getTime();
  return plan.map(([stage, min]) => {
    const s = { stage, start: new Date(t), end: new Date(t + min * 60_000) };
    t += min * 60_000;
    return s;
  });
})();

const uptimeDays: UptimeDay[] = Array.from({ length: 45 }, (_, i) => ({
  date: new Date(2026, 9, 15 + i),
  status: i === 12 ? "down" : i === 30 || i === 31 ? "degraded" : "up",
  minutesDown: i === 12 ? 74 : i === 30 || i === 31 ? 40 : undefined,
  note: i === 12 ? "Queue stuck" : i >= 30 && i <= 31 ? "Slow card checks" : undefined,
}));

const ChecklistDemo = () => {
  const [done, setDone] = useState<string[]>(["logo"]);
  const steps = [
    { id: "logo", title: "Add your logo", description: "It shows on receipts." },
    { id: "product", title: "Add a product", description: "Start with your best seller." },
    { id: "pay", title: "Connect payments", description: "So people can pay by card." },
  ];
  return (
    <OnboardingChecklist
      className="w-full max-w-md"
      steps={steps.map((s) => ({ ...s, done: done.includes(s.id), action: { label: "Mark as done", onClick: () => setDone((d) => [...d, s.id]) } }))}
    />
  );
};

export const wave3Docs: Record<string, ComponentDoc> = {
  "story-viewer": {
    importLine: `import { StoryRing, StoryViewer } from "@yaykit/ui";`,
    sections: [
      {
        id: "stories",
        title: "Stories",
        description: "Tap a ring. Tap the right side (or →) for the next part, the left for back; Space pauses; Esc closes.",
        code: `const [open, setOpen] = useState<number | null>(null);
<StoryRing stories={stories} onOpenStory={setOpen} />
<StoryViewer stories={stories} openIndex={open} onOpenIndexChange={setOpen} onSeen={markSeen} onReply={sendReply} />`,
        render: () => <StoriesDemo />,
      },
    ],
    a11y: [
      "Each ring is a button that says whose story it is, how many parts and whether you've seen it.",
      "The viewer is a dialog named “Sam Lee's story, part 1 of 2”; each picture has its own description.",
      "Arrow keys move, Space pauses. With reduced motion it doesn't move on by itself.",
    ],
    props: [
      { name: "stories", type: "{ id; author; items: { id; content; label; duration? }[]; seen? }[]", description: "People and their story parts." },
      { name: "openIndex / onOpenIndexChange", type: "number | null", description: "Which story is open." },
      { name: "onSeen", type: "(id) => void", description: "Called when a story is opened." },
      { name: "onReply", type: "(id, text) => void", description: "Shows a reply box when given." },
    ],
    propsFor: "StoryViewer",
  },
  "post-card": {
    importLine: `import { PostCard } from "@yaykit/ui";`,
    sections: [
      {
        id: "post",
        title: "A post",
        description: "Like, save and share; swipe through photos; long text folds with “more”.",
        code: `<PostCard post={{ id, author, at, text, media, likes: 1284, comments: 46 }} onLikeChange={like} />`,
        render: () => (
          <ClientOnly fallback={<Skeleton className="h-[34rem] w-full max-w-md rounded-card" />}>
            <PostCard
              className="w-full max-w-md"
              locale="en-US"
              post={{
                id: "p1",
                author: mia,
                at: new Date(Date.now() - 2 * 3_600_000),
                place: "Yerevan",
                likes: 1284,
                comments: 46,
                text: "The winter holo pack is finally printed! 12 designs, each one a tiny bit of joy. Which one is your favourite? I can't decide between the fox and the mushroom.",
                media: [{ content: pic("🦊", "#ffd6a5", "#ffadad"), label: "A holographic fox sticker" }, { content: pic("🍄", "#caffbf", "#ffc6ff"), label: "A holographic mushroom sticker" }],
              }}
            />
          </ClientOnly>
        ),
      },
    ],
    a11y: ["An article named “Mia Chen's post”.", "Like and Save are toggle buttons that say the count (“Like, 1.3K likes”).", "Photos are a group “Photos, 1 of 2” with Previous / Next buttons; every photo has a description."],
    props: [
      { name: "post", type: "{ id; author; at; text?; media?; likes; comments; liked?; saved?; place? }", description: "The post." },
      { name: "onLikeChange / onSaveChange", type: "(on: boolean) => void", description: "Toggles." },
      { name: "onComment / onShare", type: "() => void", description: "Comment and Share buttons call these." },
      { name: "locale", type: "string", description: "Number and time formatting." },
    ],
  },
  "seat-picker": {
    importLine: `import { SeatPicker, seatRows } from "@yaykit/ui";`,
    sections: [
      {
        id: "seats",
        title: "Pick seats",
        description: "Arrow keys walk the seats and jump the aisles; Space picks.",
        code: `<SeatPicker
  rows={seatRows(["aaxx_aaaa_xxaa", "waaa_aaaa_aaaw", "vvvv_vvvv_vvvv"])}
  value={seats} onValueChange={setSeats} max={4}
/>
// a free · x taken · w wheelchair · v VIP · _ aisle`,
        render: () => <SeatsDemo />,
      },
    ],
    a11y: ["A grid: one Tab stop, arrows move between seats.", "Every seat says row, number, zone and state (“Row C, seat 1, wheelchair space”).", "Taken seats show ✕ and picked ones ✓, so colour isn't the only signal. Hitting the limit is announced."],
    props: [
      { name: "rows", type: "{ label; seats: (Seat | null)[] }[]", description: "null is an aisle. seatRows() builds rows from strings." },
      { name: "value / onValueChange", type: "string[]", description: "Picked seat ids." },
      { name: "max", type: "number", default: "6", description: "Most seats one person can pick." },
      { name: "front", type: "string", default: "\"Screen\"", description: "What's at the front (Stage, Front of bus)." },
    ],
  },
  "audio-player": {
    importLine: `import { AudioPlayer } from "@yaykit/ui";`,
    sections: [
      {
        id: "voice",
        title: "A voice note",
        description: "Click or drag the waveform to seek; change the speed.",
        code: `<AudioPlayer src="/voice-note.mp3" title="Voice note" byline="0:07" />`,
        render: () => <AudioPlayer className="w-full max-w-md" src="/media/voice-note.wav" title="Voice note" byline="0:07 · a little tune" />,
      },
    ],
    a11y: ["A group named “Audio: Voice note”.", "The waveform is a slider (“Seek, 0:03 of 0:07”); arrow keys jump 5 seconds.", "Play/Pause and the speed button say what they do."],
    props: [
      { name: "src / title", type: "string", description: "The file and its name." },
      { name: "byline", type: "ReactNode", description: "A line under the title." },
      { name: "peaks", type: "number[]", description: "Real waveform heights (0–1). Without them a steady pretend wave is drawn." },
      { name: "speeds", type: "number[]", default: "[1, 1.5, 2, 0.75]", description: "Speeds to cycle through." },
    ],
  },
  "sleep-chart": {
    importLine: `import { SleepChart, sleepTotals } from "@yaykit/ui";`,
    sections: [{ id: "night", title: "Last night", code: `<SleepChart title="Last night" segments={[{ stage: "deep", start, end }, …]} />`, render: () => <Card className="w-full p-5"><SleepChart title="Last night" segments={night} locale="en-US" /></Card>, align: "start" }],
    a11y: ["One image with the whole night in words: total sleep and each stage.", "Stages sit on their own rows (awake on top, deep at the bottom), so height says the stage too.", "A legend with totals is always shown."],
    props: [
      { name: "segments", type: "{ stage: \"awake\" | \"rem\" | \"light\" | \"deep\"; start; end }[]", description: "The night, in order." },
      { name: "title", type: "string", description: "Names the chart." },
      { name: "sleepTotals()", type: "function", description: "Minutes per stage, for your own summaries." },
    ],
  },
  "nutrition-bars": {
    importLine: `import { NutritionBars } from "@yaykit/ui";`,
    sections: [{ id: "food", title: "Food today", description: "Over the goal turns striped, not only a different colour.", code: `<NutritionBars title="Food today" items={[{ label: "Protein", value: 92, goal: 120 }, { label: "Fat", value: 71, goal: 65 }]} />`, render: () => <Card className="w-full max-w-md p-5"><NutritionBars title="Food today" items={[{ label: "Protein", value: 92, goal: 120 }, { label: "Carbs", value: 180, goal: 230 }, { label: "Fat", value: 71, goal: 65 }, { label: "Fibre", value: 21, goal: 30 }]} /></Card> }],
    a11y: ["Each row is a meter (“Fat, 71g of 65g, over the goal”).", "Over the goal shows stripes and words, so it works without colour."],
    props: [
      { name: "items", type: "{ label; value; goal; unit? }[]", description: "unit defaults to g." },
      { name: "title", type: "string", description: "Heading." },
    ],
  },
  "uptime-bars": {
    importLine: `import { UptimeBars, uptimePercent } from "@yaykit/ui";`,
    sections: [{ id: "uptime", title: "45 days of a service", description: "Focus the strip and use ← → to read each day.", code: `<UptimeBars name="Webhooks" days={[{ date, status: "up" | "degraded" | "down", minutesDown?, note? }, …]} />`, render: () => <Card className="w-full p-5"><UptimeBars name="Webhooks" days={uptimeDays} locale="en-US" /></Card>, align: "start" }],
    a11y: ["The strip is one image that sums it up (“98.9% uptime. 1 outage, 2 slow days”).", "Arrow keys read each day aloud with its note.", "Bad days are taller and marked, not only red."],
    props: [
      { name: "name", type: "string", description: "The service." },
      { name: "days", type: "UptimeDay[]", description: "Oldest first." },
      { name: "uptimePercent()", type: "function", description: "Slow minutes count half." },
    ],
  },
  "incident-timeline": {
    importLine: `import { IncidentTimeline } from "@yaykit/ui";`,
    sections: [
      {
        id: "incidents",
        title: "Past incidents",
        code: `<IncidentTimeline incidents={[{ id, title, impact: "major", updates: [{ at, stage: "investigating", text }, …] }]} />`,
        render: () => (
          <IncidentTimeline
            className="w-full"
            locale="en-US"
            incidents={[{ id: "i", title: "Webhooks were delayed", impact: "major", updates: [{ at: at(9, 10), stage: "investigating", text: "Webhooks aren't being sent. Payments still work." }, { at: at(9, 48), stage: "monitoring", text: "We restarted the queue." }, { at: at(10, 24), stage: "resolved", text: "All delayed webhooks were delivered." }] }]}
          />
        ),
        align: "start",
      },
    ],
    a11y: ["Each incident is a heading with its impact in words.", "Updates are a list, newest first, each with its stage and time."],
    props: [
      { name: "incidents", type: "{ id; title; impact; updates: { at; stage; text }[] }[]", description: "stage: investigating, identified, monitoring, resolved." },
      { name: "title", type: "string", description: "Section heading." },
    ],
  },
  "onboarding-checklist": {
    importLine: `import { OnboardingChecklist } from "@yaykit/ui";`,
    sections: [{ id: "setup", title: "Get set up", code: `<OnboardingChecklist steps={[{ id, title, description, done, action: { label, onClick } }]} onDismiss={hide} />`, render: () => <ChecklistDemo /> }],
    a11y: ["Progress is a progressbar (“1 of 3 done”).", "Each step is a button that opens its details; done steps say “(done)”.", "The hide button names the checklist it hides."],
    props: [
      { name: "steps", type: "{ id; title; description?; done; action? }[]", description: "The first step not done is open." },
      { name: "title", type: "string", default: "\"Get set up\"", description: "Heading and progress name." },
      { name: "onDismiss", type: "() => void", description: "Shows ✕ to hide it." },
      { name: "doneMessage", type: "ReactNode", description: "When every step is done." },
    ],
  },
  "bento-card": {
    importLine: `import { BentoCard } from "@yaykit/ui";`,
    sections: [
      {
        id: "bento",
        title: "A bento grid",
        code: `<div className="grid gap-4 sm:grid-cols-3">
  <BentoCard eyebrow="Paid this year" value="$26k" caption="Best month: November" colSpan={2} />
  <BentoCard tone="accent" eyebrow="Waiting" value="$2,350" href="/invoices" />
</div>`,
        render: () => (
          <div className="grid w-full gap-4 sm:grid-cols-3">
            <BentoCard eyebrow="Paid this year" value="$26,100" caption="Best month: November" colSpan={2} />
            <BentoCard tone="accent" eyebrow="Waiting to be paid" value="$2,350" caption="1 is late" href="#bento" />
            <BentoCard tone="ink" eyebrow="Hours this week" value="26h" caption="Of 32h planned" />
            <BentoCard tone="primary" eyebrow="New leads" value="3" caption="Reply within a day" colSpan={2} />
          </div>
        ),
        align: "start",
      },
    ],
    a11y: ["With href the whole tile is one link named by its title or eyebrow. Keep other buttons out of a linked tile.", "Keyboard focus outlines the whole tile."],
    props: [
      { name: "eyebrow / title / value / caption", type: "ReactNode", description: "Top label, heading, big number, line under it." },
      { name: "tone", type: "\"paper\" | \"ink\" | \"primary\" | \"accent\" | \"sunken\"", default: "\"paper\"", description: "Colour." },
      { name: "colSpan / rowSpan", type: "1 | 2 | 3 / 1 | 2", description: "Bigger tiles in a grid." },
      { name: "href", type: "string", description: "Makes the tile a link." },
    ],
  },
};
