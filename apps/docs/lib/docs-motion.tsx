"use client";

import { useState } from "react";
import {
  Button,
  CardStack,
  CuttingMat,
  FlipCard,
  Halftone,
  HoloCard,
  HoloFoil,
  LabelText,
  Magnetic,
  PageTransition,
  Parallax,
  PeelButton,
  Reveal,
  RevealGroup,
  RollingNumber,
  ScrollMarquee,
  ScrollProgress,
  ScrollStory,
  SegmentedControl,
  SlapText,
  StickerBomb,
  StickerField,
  StickerLoader,
  WordSwap,
  type RevealEffect,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const calmLine = "Calm mode (the OS “reduce motion” setting, or data-motion=\"reduce\" on a parent): no movement, finished state shown.";

const Tile = ({ children, tone = "bg-surface" }: { children: React.ReactNode; tone?: string }) => (
  <div className={`grid h-24 w-36 place-items-center rounded-card border-[4px] border-[#fff] font-display text-lg font-extrabold shadow-sticker ${tone}`}>{children}</div>
);

/* ---- demos ------------------------------------------------------------------- */

function RevealDemo() {
  const effects: RevealEffect[] = ["slap", "peel", "stamp", "toss", "rise", "fade"];
  const tones = ["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success", "bg-sky text-ink", "bg-berry text-ink", "bg-surface"];
  return (
    <div className="grid w-full grid-cols-2 gap-5 sm:grid-cols-3">
      {effects.map((e, i) => (
        <Reveal key={e} effect={e} delay={i * 120}>
          <Tile tone={tones[i]}>{e}</Tile>
        </Reveal>
      ))}
    </div>
  );
}

function PageTransitionDemo() {
  const [page, setPage] = useState("home");
  const pages: Record<string, { title: string; tone: string }> = {
    home: { title: "Home", tone: "bg-primary text-on-primary" },
    packs: { title: "Packs", tone: "bg-accent text-on-accent" },
    about: { title: "About", tone: "bg-success text-on-success" },
  };
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <SegmentedControl aria-label="Page" value={page} onValueChange={setPage} options={Object.entries(pages).map(([value, p]) => ({ value, label: p.title }))} />
      <PageTransition id={page} className="w-full">
        <div className={`grid h-40 place-items-center rounded-card border-[5px] border-[#fff] font-display text-4xl font-extrabold shadow-sticker-lift ${pages[page]!.tone}`}>{pages[page]!.title}</div>
      </PageTransition>
    </div>
  );
}

const story = [
  { title: "Upload your art", body: "Drop in a PNG or a photo of a doodle." },
  { title: "Pick a finish", body: "Holo, matte or vinyl." },
  { title: "Peel and stick", body: "At your door in about three days." },
];
function StoryVisual({ i }: { i: number }) {
  const tones = ["bg-sky text-ink", "bg-accent text-on-accent", "bg-primary text-on-primary"];
  return (
    <div className="relative grid h-56 w-72 place-items-center rounded-[28px] border-[6px] border-edge bg-ink shadow-sticker-lift">
      {story.slice(0, i + 1).map((s, k) => (
        <span
          key={k}
          className={`absolute grid size-20 animate-yay-pop-in place-items-center rounded-full border-4 border-[#fff] font-display text-2xl font-extrabold shadow-sticker motion-reduce:animate-none ${tones[k]}`}
          style={{ left: `${18 + k * 26}%`, top: `${22 + (k % 2) * 30}%`, rotate: `${(k - 1) * 12}deg` }}
        >
          {k + 1}
        </span>
      ))}
    </div>
  );
}

const bombStickers = [
  ["yay!", "bg-primary text-on-primary"],
  ["★", "bg-accent text-on-accent"],
  ["holo", "bg-sky text-ink"],
  ["♥", "bg-berry text-ink"],
  ["new", "bg-success text-on-success"],
  ["wow", "bg-accent text-on-accent"],
  ["☺", "bg-primary text-on-primary"],
  ["cut", "bg-surface text-fg"],
].map(([t, c], i) => (
  <span key={i} className={`grid size-24 place-items-center rounded-full border-[5px] border-[#fff] font-display text-xl font-extrabold shadow-sticker-lift ${c}`}>{t}</span>
));

function ScrollProgressDemo() {
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="m-0 text-sm text-fg-muted">This one tracks the whole page — scroll and watch the star.</p>
      <ScrollProgress fixed={false} />
    </div>
  );
}

/* ---- docs -------------------------------------------------------------------- */

export const motionDocs: Record<string, ComponentDoc> = {
  reveal: {
    importLine: `import { Reveal, RevealGroup } from "@yaykit/ui";`,
    sections: [
      {
        id: "effects",
        title: "Six ways in",
        description: "Each tile plays when it scrolls into view. Hit Replay to see them again.",
        code: `<Reveal effect="slap">…</Reveal>
<Reveal effect="peel" delay={120}>…</Reveal>

<RevealGroup stagger={90} effect="toss">
  <Card />
  <Card />
</RevealGroup>`,
        render: () => <RevealDemo />,
        motion: true,
      },
      {
        id: "group",
        title: "Staggered group",
        code: `<RevealGroup stagger={90} effect="rise">…</RevealGroup>`,
        render: () => (
          <RevealGroup stagger={90} effect="rise" className="flex flex-wrap justify-center gap-4">
            {["Design", "Print", "Cut", "Ship"].map((t) => <Tile key={t}>{t}</Tile>)}
          </RevealGroup>
        ),
        motion: true,
      },
    ],
    a11y: ["Content is visible without JavaScript; it only hides once the page is ready to animate it.", calmLine],
    props: [
      { name: "effect", type: `"slap" | "peel" | "stamp" | "toss" | "rise" | "fade"`, default: `"slap"`, description: "How it arrives." },
      { name: "delay", type: "number", default: "0", description: "ms before it plays." },
      { name: "repeat", type: "boolean", default: "false", description: "Play every time it enters the view." },
      { name: "stagger", type: "number", default: "90", description: "On RevealGroup: ms between children." },
    ],
  },

  parallax: {
    importLine: `import { Parallax } from "@yaykit/ui";`,
    sections: [
      {
        id: "layers",
        title: "Layers at different speeds",
        description: "Scroll the page: each sticker drifts at its own speed.",
        code: `<Parallax speed={0.6}><Sticker /></Parallax>
<Parallax speed={-0.3} tilt={8}><Sticker /></Parallax>`,
        render: () => (
          <div className="flex min-h-56 w-full flex-wrap items-center justify-center gap-4 sm:gap-10">
            <Parallax speed={0.7}><Tile tone="bg-primary text-on-primary">0.7</Tile></Parallax>
            <Parallax speed={0.2} tilt={10}><Tile tone="bg-accent text-on-accent">0.2</Tile></Parallax>
            <Parallax speed={-0.5}><Tile tone="bg-success text-on-success">−0.5</Tile></Parallax>
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["Purely visual; content order is unchanged.", calmLine],
    props: [
      { name: "speed", type: "number", default: "0.2", description: "−1 … 1. Positive drifts up as you scroll down." },
      { name: "tilt", type: "number", default: "0", description: "Degrees of lean across the scroll." },
    ],
  },

  "scroll-progress": {
    importLine: `import { ScrollProgress } from "@yaykit/ui";`,
    sections: [
      {
        id: "page",
        title: "Reading progress",
        description: "Usually fixed to the top of an article. Pass `target` to track one element.",
        code: `<ScrollProgress />                    // fixed, whole page
<ScrollProgress target={articleRef} />   // one element
<ScrollProgress marker="♥" fixed={false} />`,
        render: () => <ScrollProgressDemo />,
        align: "start",
      },
    ],
    a11y: ["Decorative and hidden from screen readers, which already announce where you are."],
    props: [
      { name: "target", type: "RefObject<HTMLElement>", description: "Track this element instead of the page." },
      { name: "marker", type: "ReactNode", default: `"★"`, description: "The sticker on the line." },
      { name: "fixed", type: "boolean", default: "true", description: "Pin to the top of the viewport." },
    ],
  },

  "scroll-story": {
    importLine: `import { ScrollStory } from "@yaykit/ui";`,
    sections: [
      {
        id: "story",
        title: "A laptop gets stickered",
        description: "Scroll through the steps; the picture stays put and changes with each one.",
        code: `<ScrollStory
  label="How it works"
  steps={[{ title: "Upload", body: "…" }, …]}
  renderVisual={(i) => <Laptop stickers={i + 1} />}
/>`,
        render: () => <ScrollStory className="w-full" label="How it works" steps={story} renderVisual={(i) => <StoryVisual i={i} />} />,
        align: "start",
      },
    ],
    a11y: ["Every step's text is in the page; the current one has aria-current=\"step\".", "Works the same without motion — the picture just swaps."],
    props: [
      { name: "steps", type: "{ title; body? }[]", description: "The story." },
      { name: "renderVisual", type: "(active: number) => ReactNode", description: "The pinned picture for each step." },
      { name: "label", type: "string", description: "Names the section." },
    ],
  },

  "page-transition": {
    importLine: `import { PageTransition, withViewTransition } from "@yaykit/ui";`,
    sections: [
      {
        id: "pages",
        title: "Slap on the next page",
        description: "In Next.js, wrap your layout's children and pass the pathname as id.",
        code: `// app/template.tsx or a client layout
const pathname = usePathname();
<PageTransition id={pathname}>{children}</PageTransition>

// same-page swaps, using the browser's View Transitions when available
withViewTransition(() => setTab("packs"));`,
        render: () => <PageTransitionDemo />,
        motion: true,
      },
    ],
    a11y: ["Focus and scroll are left to your router; the animation never blocks input.", calmLine],
    props: [
      { name: "id", type: "string", description: "Changes per page — a new id plays the entrance." },
      { name: "withViewTransition(fn)", type: "function", description: "Runs a DOM update inside a View Transition when supported." },
    ],
  },

  "sticker-bomb": {
    importLine: `import { StickerBomb } from "@yaykit/ui";`,
    sections: [
      {
        id: "hero",
        title: "Scroll to pile them up",
        description: "Keep scrolling: stickers fly in and pile up, then peel away to reveal the headline.",
        code: `<StickerBomb stickers={[<YaySticker />, <StarSticker />, …]} length={2.6}>
  <h1>Stickers people keep.</h1>
  <Button>Start a pack</Button>
</StickerBomb>`,
        render: () => (
          <StickerBomb className="w-full" length={2} stickers={bombStickers}>
            <h3 className="m-0 font-display text-5xl font-extrabold tracking-[-0.04em]">Stickers people keep.</h3>
            <p className="mt-3 text-lg text-fg-muted">Print yours in three days.</p>
          </StickerBomb>
        ),
        align: "start",
        motion: true,
      },
    ],
    a11y: ["The headline is always in the page; stickers are decorative.", "Calm mode: no pinning — headline shown with stickers resting around it."],
    props: [
      { name: "stickers", type: "ReactNode[]", description: "6–12 stickers." },
      { name: "children", type: "ReactNode", description: "What's revealed." },
      { name: "length", type: "number", default: "2.6", description: "Scroll length in viewport heights." },
    ],
  },

  "scroll-marquee": {
    importLine: `import { ScrollMarquee } from "@yaykit/ui";`,
    sections: [
      {
        id: "row",
        title: "Scroll fast",
        description: "It drifts on its own; scroll quickly and it speeds up and leans. Hover to hold it.",
        code: `<ScrollMarquee label="Shops that print with us">
  <Sticker>Paper Cat Café</Sticker>
  …
</ScrollMarquee>`,
        render: () => (
          <ScrollMarquee label="Shops that print with us" className="w-full">
            {["Paper Cat Café", "Holo Records", "Fern & Co", "Tiny Tomato", "Night Owl Books", "Sunny Skates"].map((s, i) => (
              <span key={s} className={`whitespace-nowrap rounded-pill border-[3px] border-[#fff] px-4 py-2 font-display font-extrabold shadow-sticker ${["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success"][i % 3]}`}>{s}</span>
            ))}
          </ScrollMarquee>
        ),
        motion: true,
      },
    ],
    a11y: ["A named region with a pause button (WCAG 2.2.2); hover and focus also hold it.", "Calm mode: a still row you can scroll sideways."],
    props: [
      { name: "label", type: "string", description: "Names the row." },
      { name: "speed", type: "number", default: "40", description: "px per second at rest." },
      { name: "reverse", type: "boolean", default: "false", description: "Drift the other way." },
    ],
  },

  "holo-card": {
    importLine: `import { HoloCard } from "@yaykit/ui";`,
    sections: [
      {
        id: "card",
        title: "Tilt and shine",
        description: "Move the pointer over the card.",
        code: `<HoloCard className="w-64">
  <img src="/holo-cats.png" alt="Holo cats pack" />
  <h3>Holo cats</h3>
</HoloCard>`,
        render: () => (
          <div className="flex flex-wrap justify-center gap-8">
            {[["🐱", "Holo cats", "bg-primary"], ["⭐", "Night stars", "bg-ink"], ["🌿", "Fern pack", "bg-success"]].map(([e, t, c]) => (
              <HoloCard key={t} className="w-56">
                <div className={`grid h-44 place-items-center text-7xl ${c}`}>{e}</div>
                <div className="p-4">
                  <p className="m-0 font-display text-lg font-extrabold">{t}</p>
                  <p className="m-0 text-sm text-fg-muted">Rainbow holo · 6 stickers</p>
                </div>
              </HoloCard>
            ))}
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["The foil is a decorative layer; your content keeps its own semantics.", "Touch doesn't tilt (so scrolling never fights it).", calmLine],
    props: [
      { name: "tilt", type: "number", default: "12", description: "Max tilt in degrees." },
      { name: "shine", type: "number", default: "0.55", description: "Foil strength 0–1." },
    ],
  },

  "flip-card": {
    importLine: `import { FlipCard } from "@yaykit/ui";`,
    sections: [
      {
        id: "flip",
        title: "Turn it over",
        code: `<FlipCard className="h-56 w-72" front={<Front />} back={<Back />} />`,
        render: () => (
          <FlipCard
            className="h-56 w-72"
            front={<div className="grid size-full place-items-center bg-accent font-display text-5xl font-extrabold text-on-accent">HOLO</div>}
            back={
              <div className="flex size-full flex-col justify-center gap-1 p-6">
                <p className="m-0 font-display text-lg font-extrabold">Backing paper</p>
                <p className="m-0 text-sm text-fg-muted">Peel from the corner. Waterproof vinyl, 3 years outdoors.</p>
              </div>
            }
          />
        ),
        motion: true,
      },
    ],
    a11y: ["The flip button is a toggle (aria-pressed).", "The hidden side is inert, so Tab never lands on it.", calmLine],
    props: [
      { name: "front / back", type: "ReactNode", description: "The two faces." },
      { name: "flipped / defaultFlipped / onFlippedChange", type: "boolean", description: "Control it." },
      { name: "flipLabel", type: "string", default: `"Flip card"`, description: "Button label." },
    ],
  },

  "card-stack": {
    importLine: `import { CardStack } from "@yaykit/ui";`,
    sections: [
      {
        id: "deck",
        title: "Flick through",
        description: "Drag the top card sideways and let go, or use the buttons or ← →.",
        code: `<CardStack label="Featured packs" cards={[<Card />, <Card />, <Card />]} />`,
        render: () => (
          <CardStack
            className="w-72"
            label="Featured packs"
            cards={[["Holo cats", "bg-primary text-on-primary", "🐱"], ["Vinyl suns", "bg-accent text-on-accent", "☀️"], ["Fern pack", "bg-success text-on-success", "🌿"], ["Night stars", "bg-ink text-[#fff]", "⭐"]].map(([t, c, e]) => (
              <div key={t} className={`flex h-72 flex-col justify-between rounded-card border-[5px] border-[#fff] p-5 shadow-sticker-lift ${c}`}>
                <span className="text-6xl">{e}</span>
                <span className="font-display text-2xl font-extrabold">{t}</span>
              </div>
            ))}
          />
        ),
        motion: true,
      },
    ],
    a11y: ["A focusable region; ← → move through it and the position is announced.", "Cards behind the top one are inert.", calmLine],
    props: [
      { name: "cards", type: "ReactNode[]", description: "The deck." },
      { name: "label", type: "string", description: "Names the stack." },
      { name: "labels", type: "object", description: "Translate the buttons and the position text." },
    ],
  },

  "peel-button": {
    importLine: `import { PeelButton } from "@yaykit/ui";`,
    sections: [
      {
        id: "peel",
        title: "Hover to peel",
        code: `<PeelButton>Start a pack</PeelButton>
<PeelButton tone="ink" under="mint">Peel me</PeelButton>`,
        render: () => (
          <div className="flex flex-wrap justify-center gap-5">
            <PeelButton>Start a pack</PeelButton>
            <PeelButton tone="sunny" under="tomato">Holo week</PeelButton>
            <PeelButton tone="ink" under="mint">Peel me</PeelButton>
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["A normal button with one accessible name.", "Keyboard focus peels it too.", calmLine],
    props: [
      { name: "tone", type: `"tomato" | "sunny" | "mint" | "ink"`, default: `"tomato"`, description: "Sticker colour." },
      { name: "under", type: `"sunny" | "mint" | "tomato" | "ink"`, default: `"sunny"`, description: "Colour underneath." },
    ],
  },

  magnetic: {
    importLine: `import { Magnetic } from "@yaykit/ui";`,
    sections: [
      {
        id: "pull",
        title: "Come closer",
        description: "Bring the mouse near the button.",
        code: `<Magnetic strength={0.4}>
  <Button>Pull me</Button>
</Magnetic>`,
        render: () => (
          <div className="flex gap-16 py-8">
            <Magnetic><Button size="lg">Pull me</Button></Magnetic>
            <Magnetic strength={0.6} radius={120}><Button size="lg" variant="sunny">Stronger</Button></Magnetic>
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["Only fine pointers (mouse, trackpad) — never touch.", calmLine],
    props: [
      { name: "strength", type: "number", default: "0.35", description: "0–1: how far it follows." },
      { name: "radius", type: "number", default: "90", description: "px around it that start pulling." },
    ],
  },

  "slap-text": {
    importLine: `import { SlapText } from "@yaykit/ui";`,
    sections: [
      {
        id: "text",
        title: "Letter by letter",
        code: `<SlapText as="h2">Make it stick!</SlapText>`,
        render: () => <SlapText as="h3" className="m-0 font-display text-6xl font-extrabold tracking-[-0.04em]">Make it stick!</SlapText>,
        motion: true,
      },
    ],
    a11y: ["Read as the whole phrase once — the letters are hidden from screen readers.", calmLine],
    props: [
      { name: "children", type: "string", description: "The text." },
      { name: "gap", type: "number", default: "45", description: "ms between letters." },
      { name: "as", type: `"span" | "h1" | "h2" | "h3" | "p"`, default: `"span"`, description: "Element." },
    ],
  },

  "word-swap": {
    importLine: `import { WordSwap } from "@yaykit/ui";`,
    sections: [
      {
        id: "swap",
        title: "Components that make you…",
        code: `<h2>Components that make you <WordSwap words={["say yay", "ship", "smile"]} /></h2>`,
        render: () => (
          <h3 className="m-0 text-center font-display text-5xl font-extrabold leading-tight tracking-[-0.04em]">
            Components that make you <WordSwap className="text-primary" words={["say yay", "ship", "smile", "dance"]} />
          </h3>
        ),
        motion: true,
      },
    ],
    a11y: ["Screen readers hear only the first word, once.", "Pauses on hover and settles after a few rounds (WCAG 2.2.2).", calmLine],
    props: [
      { name: "words", type: "string[]", description: "The first one is the resting word." },
      { name: "interval", type: "number", default: "2200", description: "ms per word." },
      { name: "rounds", type: "number", default: "3", description: "Rounds before settling. 0 = forever." },
    ],
  },

  "rolling-number": {
    importLine: `import { RollingNumber } from "@yaykit/ui";`,
    sections: [
      {
        id: "stats",
        title: "Odometer stats",
        code: `<RollingNumber value={12480} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />`,
        render: () => (
          <div className="flex flex-wrap justify-center gap-10 text-center">
            {[
              [12480, { style: "currency", currency: "USD", maximumFractionDigits: 0 }, "Revenue"],
              [342, {}, "Orders"],
              [98.6, { style: "percent", maximumFractionDigits: 1 }, "Happy"],
            ].map(([v, f, l]) => (
              <div key={l as string}>
                <RollingNumber className="font-display text-5xl font-extrabold" value={(l === "Happy" ? (v as number) / 100 : v) as number} format={f as Intl.NumberFormatOptions} />
                <p className="m-0 text-sm text-fg-muted">{l as string}</p>
              </div>
            ))}
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["The real formatted number is what's read out.", "Uses Intl, so separators and currency follow the locale.", calmLine],
    props: [
      { name: "value", type: "number", description: "The number." },
      { name: "format", type: "Intl.NumberFormatOptions", description: "Currency, percent, …" },
      { name: "locale", type: "string", default: `"en-US"`, description: "Formatting locale." },
    ],
  },

  "label-text": {
    importLine: `import { LabelText } from "@yaykit/ui";`,
    sections: [
      {
        id: "tape",
        title: "Label maker",
        code: `<LabelText>FRAGILE · HOLO</LabelText>
<LabelText tone="tomato">SOLD OUT</LabelText>`,
        render: () => (
          <div className="flex flex-col items-center gap-4">
            <LabelText className="text-xl">FRAGILE · HOLO INSIDE</LabelText>
            <LabelText tone="tomato" className="-rotate-2">SOLD OUT</LabelText>
            <LabelText tone="mint" className="rotate-1">NEW DROP FRIDAY</LabelText>
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["Read as the whole text at once.", calmLine],
    props: [
      { name: "children", type: "string", description: "The label." },
      { name: "speed", type: "number", default: "70", description: "ms per character." },
      { name: "tone", type: `"ink" | "tomato" | "mint" | "sky"`, default: `"ink"`, description: "Tape colour." },
    ],
  },

  "sticker-loader": {
    importLine: `import { StickerLoader } from "@yaykit/ui";`,
    sections: [
      {
        id: "loaders",
        title: "Three loops",
        code: `<StickerLoader />
<StickerLoader variant="tape" label="Printing" />
<StickerLoader variant="bounce" />`,
        render: () => (
          <div className="flex items-center gap-12">
            <StickerLoader size={56} />
            <StickerLoader variant="tape" size={56} label="Printing" />
            <StickerLoader variant="bounce" size={56} />
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["role=\"status\" with a label (“Loading” by default).", calmLine],
    props: [
      { name: "variant", type: `"peel" | "tape" | "bounce"`, default: `"peel"`, description: "Which loop." },
      { name: "label", type: "string", default: `"Loading"`, description: "Read by screen readers." },
      { name: "size", type: "number", default: "48", description: "px." },
    ],
  },

  "holo-foil": {
    importLine: `import { HoloFoil } from "@yaykit/ui";`,
    sections: [
      {
        id: "foil",
        title: "Behind a hero",
        description: "Move the pointer and scroll.",
        code: `<section className="relative">
  <HoloFoil className="absolute inset-0" />
  <h1 className="relative">…</h1>
</section>`,
        render: () => (
          <div className="relative grid h-64 w-full place-items-center overflow-hidden rounded-card border-[5px] border-[#fff] shadow-sticker-lift">
            <HoloFoil className="absolute inset-0" />
            <p className="relative m-0 font-display text-5xl font-extrabold tracking-[-0.04em] text-ink">Holo week ✦</p>
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["Decorative (aria-hidden). Put text on it in ink — the foil is light in both themes.", calmLine],
    props: [
      { name: "interactive", type: "boolean", default: "true", description: "Follow pointer and scroll; otherwise just drift." },
      { name: "intensity", type: "number", default: "0.8", description: "0–1." },
    ],
  },

  halftone: {
    importLine: `import { Halftone } from "@yaykit/ui";`,
    sections: [
      {
        id: "dots",
        title: "Printed dots",
        code: `<Halftone className="absolute inset-0 text-primary/40" dot={2} gap={16} />`,
        render: () => (
          <div className="relative grid h-64 w-full place-items-center overflow-hidden rounded-card border-2 border-line bg-surface">
            <Halftone className="absolute inset-0 text-primary/45" dot={2.2} gap={16} />
            <p className="relative m-0 font-display text-4xl font-extrabold">Riso vibes</p>
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["Decorative (aria-hidden).", calmLine],
    props: [
      { name: "dot / gap", type: "number", default: "1.6 / 14", description: "Dot radius and spacing in px." },
      { name: "fade", type: "string", description: "A CSS mask gradient for where the dots fade." },
    ],
  },

  "sticker-field": {
    importLine: `import { StickerField } from "@yaykit/ui";`,
    sections: [
      {
        id: "field",
        title: "Floating stickers",
        code: `<StickerField className="absolute inset-0" count={18} />`,
        render: () => (
          <div className="relative grid h-72 w-full place-items-center overflow-hidden rounded-card border-2 border-line bg-sunken">
            <StickerField className="absolute inset-0" count={20} />
            <p className="relative m-0 rounded-pill bg-surface px-5 py-2 font-display text-2xl font-extrabold shadow-sticker">Join the club</p>
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["Decorative (aria-hidden).", calmLine],
    props: [
      { name: "shapes", type: "ReactNode[]", description: "What floats; repeats to fill." },
      { name: "count", type: "number", default: "18", description: "How many." },
    ],
  },

  "cutting-mat": {
    importLine: `import { CuttingMat } from "@yaykit/ui";`,
    sections: [
      {
        id: "mat",
        title: "Bend the grid",
        description: "Move the pointer across it.",
        code: `<CuttingMat className="absolute inset-0 text-fg/15" cell={28} warp={18} />`,
        render: () => (
          <div className="relative grid h-72 w-full place-items-center overflow-hidden rounded-card border-2 border-line bg-success/15">
            <CuttingMat className="absolute inset-0 text-fg/20" />
            <p className="relative m-0 font-display text-3xl font-extrabold">Cut here ✂</p>
          </div>
        ),
        motion: true,
      },
    ],
    a11y: ["Decorative (aria-hidden); a canvas that only redraws while the pointer moves.", calmLine],
    props: [
      { name: "cell", type: "number", default: "28", description: "Grid size in px." },
      { name: "warp", type: "number", default: "18", description: "How far lines bend." },
    ],
  },
};
