"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import {
  Badge,
  ParticleBurst,
  AnimatedIcon,
  AutoHeight,
  Button,
  ClickSpark,
  CursorLabel,
  DotMatrix,
  FillButton,
  Fireworks,
  FlipButton,
  GlideHighlight,
  GlideItem,
  GlyphField,
  GradientText,
  GradientWash,
  HexGrid,
  HighlighterText,
  HoverZoom,
  MorphText,
  PaintBlobs,
  PinnedList,
  RepoStars,
  RippleButton,
  ScrollFade,
  SegmentedControl,
  Shine,
  ShimmerText,
  SpringToy,
  Starfield,
  ThemeWipeButton,
  Topography,
  Tunnel,
  TypingText,
  animatedIconNames,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const calmLine = "Calm mode (the OS “reduce motion” setting, or data-motion=\"reduce\" on a parent): no movement, finished state shown.";
const backdropLine = "Stops while it is off screen or the tab is hidden, and paints one still picture in calm mode.";
const hiddenLine = "Decorative and hidden from screen readers; it never catches clicks meant for your content.";

const Panel = ({ children, title, note, tone = "bg-surface" }: { children: ReactNode; title: string; note: string; tone?: string }) => (
  <div className={`relative isolate grid min-h-80 w-full place-items-center overflow-hidden py-6 rounded-card border-2 border-line ${tone}`}>
    {children}
    <div className="pointer-events-none relative z-10 flex flex-col items-center gap-2 rounded-card bg-surface/85 px-6 py-4 text-center">
      <strong className="font-display text-3xl font-extrabold tracking-[-0.03em] max-w-full wrap-anywhere">{title}</strong>
      <span className="max-w-full wrap-anywhere text-sm text-fg-muted">{note}</span>
    </div>
  </div>
);

const NavDemo = () => {
  const [tab, setTab] = useState("home");
  return (
    <GlideHighlight value={tab} className="flex flex-wrap gap-1 rounded-[18px] border-2 border-line bg-surface p-1.5" highlightClassName="bg-accent">
      {["Home", "Packs", "Prices", "About"].map((t) => (
        <GlideItem key={t} value={t.toLowerCase()} asChild>
          <button
            type="button"
            aria-pressed={tab === t.toLowerCase()}
            onClick={() => setTab(t.toLowerCase())}
            className="max-w-full wrap-anywhere rounded-[12px] px-4 py-2 font-display font-bold outline-none transition-colors duration-200 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus data-active:text-on-accent"
          >
            {t}
          </button>
        </GlideItem>
      ))}
    </GlideHighlight>
  );
};

const CardsDemo = () => (
  <GlideHighlight className="grid w-full max-w-2xl gap-2 sm:grid-cols-3">
    {([["bell", "Alerts", "Know when a pack ships."], ["gift", "Gifts", "Send a sheet to a friend."], ["lock", "Privacy", "Your designs stay yours."]] as const).map(([icon, t, d]) => (
      <GlideItem key={t} value={t} data-icon-host="" className="flex flex-col gap-1.5 rounded-[12px] p-4">
        <AnimatedIcon name={icon} className="mb-1 text-primary" />
        <strong className="wrap-anywhere font-display text-lg font-extrabold">{t}</strong>
        <span className="wrap-anywhere text-sm text-fg-muted">{d}</span>
      </GlideItem>
    ))}
  </GlideHighlight>
);

const HeightDemo = () => {
  const [n, setN] = useState("one");
  const notes: Record<string, string[]> = {
    one: ["Packed on Monday."],
    two: ["Packed on Monday.", "Picked up on Tuesday morning."],
    all: ["Packed on Monday.", "Picked up on Tuesday morning.", "In Yerevan on Wednesday.", "At your door on Thursday. Yay!"],
  };
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <SegmentedControl aria-label="How much to show" value={n} onValueChange={setN} options={[{ value: "one", label: "Short" }, { value: "two", label: "Medium" }, { value: "all", label: "Long" }]} />
      <AutoHeight className="rounded-card border-2 border-line bg-surface">
        <ul className="m-0 flex list-none flex-col gap-3 p-5">
          {notes[n]!.map((l) => <li key={l}>{l}</li>)}
        </ul>
      </AutoHeight>
    </div>
  );
};

const PinnedDemo = () => {
  const [items, setItems] = useState([
    { id: "inbox", label: "Inbox", icon: <AnimatedIcon name="mail" className="size-5" />, pinned: true },
    { id: "orders", label: "Orders", icon: <AnimatedIcon name="cart" className="size-5" /> },
    { id: "gifts", label: "Gifts", icon: <AnimatedIcon name="gift" className="size-5" /> },
    { id: "settings", label: "Settings", icon: <AnimatedIcon name="settings" className="size-5" /> },
  ]);
  return <PinnedList className="w-full max-w-sm" items={items} onPinnedChange={(id, pinned) => setItems((all) => all.map((i) => (i.id === id ? { ...i, pinned } : i)))} />;
};

const setSiteTheme = (dark: boolean) => {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  try {
    localStorage.setItem("yay-theme", dark ? "dark" : "light");
  } catch {}
};

const watchTheme = (tell: () => void) => {
  const mo = new MutationObserver(tell);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};

const ThemeDemo = () => {
  const dark = useSyncExternalStore(watchTheme, () => document.documentElement.dataset.theme === "dark", () => false);
  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      {(["button", "left", "top", "bottom"] as const).map((from) => (
        <div key={from} className="flex max-w-full flex-col items-center gap-2 text-center text-sm font-semibold wrap-anywhere">
          <ThemeWipeButton from={from} dark={dark} label={`Dark mode, from ${from}`} onDarkChange={setSiteTheme} />
          {from}
        </div>
      ))}
    </div>
  );
};

const BurstDemo = () => (
  <div className="flex flex-wrap items-center justify-center gap-10">
    <ParticleBurst radius={44}><Button size="icon" variant="paper" aria-label="Like"><AnimatedIcon name="heart" /></Button></ParticleBurst>
    <ParticleBurst radius={44} count={12}><Button size="icon" variant="sunny" aria-label="Add to favourites"><AnimatedIcon name="star" /></Button></ParticleBurst>
    <ParticleBurst side="top" spread={120} radius={40}><Button variant="mint">Add to cart</Button></ParticleBurst>
  </div>
);

const BurstAfterDemo = () => {
  const [saves, setSaves] = useState(0);
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <Button variant="paper" onClick={() => setSaves((n) => n + 1)}>Save</Button>
      <ParticleBurst on="none" play={saves} side="top" spread={140}><Badge>Saved {saves} {saves === 1 ? "time" : "times"}</Badge></ParticleBurst>
    </div>
  );
};

const IconsDemo = () => (
  <ul className="m-0 grid w-full list-none grid-cols-3 gap-2 p-0 sm:grid-cols-6">
    {animatedIconNames.slice(-48).map((n) => (
      <li key={n} data-icon-host="" className="flex flex-col items-center gap-2 min-w-0 text-center wrap-anywhere rounded-[12px] border-2 border-line bg-surface px-2 py-4 text-xs font-semibold text-fg-muted">
        <AnimatedIcon name={n} className="size-7 text-fg" />
        {n}
      </li>
    ))}
  </ul>
);

export const motionMoreDocs: Record<string, ComponentDoc> = {
  "typing-text": {
    importLine: `import { TypingText } from "@yaykit/ui";`,
    sections: [
      {
        id: "lines",
        title: "Several lines",
        description: "Types a line, erases it, types the next. It settles on the first one after two rounds.",
        code: `<TypingText text={["Print a sticker.", "Peel it.", "Stick it anywhere."]} />`,
        render: () => <h3 className="m-0 font-display text-4xl font-extrabold tracking-[-0.03em]"><TypingText text={["Print a sticker.", "Peel it.", "Stick it anywhere."]} /></h3>,
        motion: true,
      },
      { id: "one", title: "One line", code: `<TypingText text="Your order is on its way." cursor={false} />`, render: () => <p className="m-0 text-xl"><TypingText text="Your order is on its way." cursor={false} /></p>, motion: true },
    ],
    a11y: ["Screen readers hear the first line once, in full.", "Stops by itself after a couple of rounds (WCAG 2.2.2).", "Keeps the size of the longest line, so nothing around it jumps.", calmLine],
    props: [
      { name: "text", type: "string | string[]", description: "One line, or several that take turns." },
      { name: "speed", type: "number", default: "60", description: "ms per character." },
      { name: "hold", type: "number", default: "1600", description: "ms a finished line stays." },
      { name: "rounds", type: "number", default: "2", description: "Times through the list before settling. 0 = forever." },
      { name: "cursor", type: "boolean", default: "true", description: "Show the blinking cursor." },
    ],
  },

  "shimmer-text": {
    importLine: `import { ShimmerText } from "@yaykit/ui";`,
    sections: [
      { id: "waiting", title: "While something works", code: `<ShimmerText>Drawing your sticker…</ShimmerText>`, render: () => <ShimmerText className="font-display text-2xl font-bold">Drawing your sticker…</ShimmerText>, motion: true },
      { id: "wave", title: "With a wave", description: "Each letter hops as the glint passes.", code: `<ShimmerText wave>Drawing your sticker…</ShimmerText>`, render: () => <ShimmerText wave className="font-display text-2xl font-bold">Drawing your sticker…</ShimmerText>, motion: true },
    ],
    a11y: ["Real text: it can be read, selected and searched.", "Remove it, or swap it for plain text, when the work is done.", calmLine],
    props: [{ name: "duration", type: "number", default: "2.4", description: "Seconds per sweep." }, { name: "wave", type: "boolean", default: "false", description: "Letters hop too. Needs plain text inside." }],
  },

  "gradient-text": {
    importLine: `import { GradientText } from "@yaykit/ui";`,
    sections: [
      { id: "theme", title: "Your theme's colours", code: `<h2><GradientText>Stick with us</GradientText></h2>`, render: () => <h3 className="m-0 font-display text-6xl font-extrabold tracking-[-0.04em]"><GradientText>Stick with us</GradientText></h3>, motion: true },
      { id: "own", title: "Your own colours", code: `<GradientText colors={["#c2410c", "#be185d", "#6d28d9"]} duration={8}>Sunset pack</GradientText>`, render: () => <span className="rounded-card bg-[#fff] px-6 py-4 font-display text-5xl font-extrabold tracking-[-0.04em]"><GradientText colors={["#c2410c", "#be185d", "#6d28d9"]} duration={8}>Sunset pack</GradientText></span>, motion: true },
      { id: "glow", title: "Neon", description: "Best on a dark background.", code: `<GradientText glow colors={["#ff5c8a", "#ffc531", "#5aa9ff"]}>Open late</GradientText>`, render: () => <span className="rounded-card bg-[#14121f] px-10 py-8 font-display text-5xl font-extrabold tracking-[-0.03em]"><GradientText glow colors={["#ff5c8a", "#ffc531", "#5aa9ff"]}>Open late</GradientText></span>, motion: true },
    ],
    a11y: ["Best on big headings: check every colour against your background.", "Falls back to plain text in high-contrast mode.", calmLine],
    props: [
      { name: "colors", type: "string[]", default: "theme colours", description: "Any CSS colours; the first repeats at the end so the loop is seamless." },
      { name: "duration", type: "number", default: "12", description: "Seconds for one drift." },
      { name: "glow", type: "boolean", default: "false", description: "A neon halo from the first two colours." },
    ],
  },

  "highlighter-text": {
    importLine: `import { HighlighterText } from "@yaykit/ui";`,
    sections: [
      {
        id: "pen",
        title: "Marker pen",
        description: "Three colours, each with a text colour that stays readable on it.",
        code: `<p>
  Stickers that <HighlighterText>survive the dishwasher</HighlighterText>, come off
  <HighlighterText tone="mint" delay={500}>without a mark</HighlighterText> and ship
  <HighlighterText tone="tomato" delay={1000}>the next day</HighlighterText>.
</p>`,
        render: () => (
          <p className="m-0 max-w-xl text-2xl font-semibold leading-relaxed">
            Stickers that <HighlighterText>survive the dishwasher</HighlighterText>, come off <HighlighterText tone="mint" delay={500}>without a mark</HighlighterText> and ship <HighlighterText tone="tomato" delay={1000}>the next day</HighlighterText>.
          </p>
        ),
        motion: true,
      },
    ],
    a11y: ["A real <mark> element.", "The text is readable before and after the sweep.", calmLine],
    props: [
      { name: "tone", type: `"sunny" | "tomato" | "mint"`, default: `"sunny"`, description: "Ink colour." },
      { name: "delay", type: "number", default: "0", description: "ms before the pen starts." },
    ],
  },

  "morph-text": {
    importLine: `import { MorphText } from "@yaykit/ui";`,
    sections: [
      { id: "words", title: "Shared letters travel", description: "Letters both words have glide to their new place; the rest pop in.", code: `<MorphText words={["stickers", "sketches", "stitches", "speeches"]} />`, render: () => <h3 className="m-0 font-display text-6xl font-extrabold tracking-[-0.03em] text-primary"><MorphText words={["stickers", "sketches", "stitches", "speeches"]} /></h3>, motion: true },
    ],
    a11y: ["Screen readers hear only the first word, once.", "Pauses on hover and settles after a few rounds (WCAG 2.2.2).", calmLine],
    props: [
      { name: "words", type: "string[]", description: "The first one is the resting word." },
      { name: "interval", type: "number", default: "2200", description: "ms per word." },
      { name: "rounds", type: "number", default: "3", description: "Rounds before settling. 0 = forever." },
    ],
  },

  "ripple-button": {
    importLine: `import { RippleButton } from "@yaykit/ui";`,
    sections: [
      { id: "press", title: "Press anywhere on it", code: `<RippleButton>Add to pack</RippleButton>`, render: () => <><RippleButton size="lg">Add to pack</RippleButton><RippleButton size="lg" variant="paper">Maybe later</RippleButton></>, motion: true },
    ],
    a11y: ["A normal button: the wave is decoration.", "Pressed from the keyboard, the wave starts in the middle.", calmLine],
    props: [
      { name: "variant", type: `"solid" | "sunny" | "mint" | "paper" | "ghost"`, default: `"solid"`, description: "Same looks as Button." },
      { name: "size", type: `"sm" | "md" | "lg" | "icon"`, default: `"md"`, description: "Same sizes as Button." },
    ],
  },

  "fill-button": {
    importLine: `import { FillButton } from "@yaykit/ui";`,
    sections: [
      { id: "paint", title: "Paint rises on hover", code: `<FillButton fill="mint">Start free</FillButton>`, render: () => <><FillButton size="lg">Tomato</FillButton><FillButton size="lg" fill="sunny">Sunny</FillButton><FillButton size="lg" fill="mint">Mint</FillButton></>, motion: true },
    ],
    a11y: ["Fills on keyboard focus too.", "The text colour changes with the paint, so it stays readable.", calmLine],
    props: [
      { name: "fill", type: `"tomato" | "sunny" | "mint"`, default: `"tomato"`, description: "The paint." },
      { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: "Same sizes as Button." },
    ],
  },

  "flip-button": {
    importLine: `import { FlipButton } from "@yaykit/ui";`,
    sections: [
      { id: "flip", title: "A second message", code: `<FlipButton back="It's free">Get the pack</FlipButton>
<FlipButton back="See you soon" from="top" variant="paper">Log out</FlipButton>`, render: () => <><FlipButton size="lg" back="It's free">Get the pack</FlipButton><FlipButton size="lg" back="See you soon" from="top" variant="paper">Log out</FlipButton></>, motion: true },
      { id: "sideways", title: "Sideways", code: `<FlipButton back="Page 2" from="right">Next</FlipButton>`, render: () => <><FlipButton size="lg" back="Page 1" from="left" variant="paper">Back</FlipButton><FlipButton size="lg" back="Page 3" from="right">Next</FlipButton></>, motion: true },
    ],
    a11y: ["Named by its front, so don't put anything essential only on the back.", "Turns over on keyboard focus too. Touch screens keep the front.", calmLine],
    props: [
      { name: "back", type: "ReactNode", description: "The message on the other side." },
      { name: "from", type: `"bottom" | "top" | "left" | "right"`, default: `"bottom"`, description: "Where the back comes from." },
      { name: "variant", type: `"solid" | "sunny" | "mint" | "paper"`, default: `"solid"`, description: "Look of the front." },
    ],
  },

  "repo-stars": {
    importLine: `import { RepoStars } from "@yaykit/ui";`,
    sections: [
      { id: "count", title: "With a count", description: "Pass the count from your server and the browser asks GitHub for nothing.", code: `<RepoStars repo="facebook/react" stars={240000} />`, render: () => <RepoStars repo="facebook/react" stars={240000} />, motion: true },
      { id: "live", title: "Live from GitHub", description: "Leave the count out and it asks GitHub's public API. If that fails, you get a plain link.", code: `<RepoStars repo="vercel/next.js" />`, render: () => <RepoStars repo="vercel/next.js" /> },
    ],
    a11y: ["A link with the repository and star count in its name.", "Without `stars`, visitors' browsers contact api.github.com: mention it if your privacy policy needs it.", calmLine],
    props: [
      { name: "repo", type: "string", description: `"owner/name" on GitHub.` },
      { name: "stars", type: "number", description: "Known count. Skips the request." },
      { name: "label", type: "string", default: `"Star"`, description: "Text on the button." },
    ],
  },

  "theme-wipe": {
    importLine: `import { ThemeWipeButton, themeWipe } from "@yaykit/ui";`,
    sections: [
      {
        id: "wipe",
        title: "Try it on this page",
        description: "The new theme grows out of the button, or comes down like a curtain.",
        code: `const [dark, setDark] = useState(false);

<ThemeWipeButton dark={dark} onDarkChange={setDark} />
<ThemeWipeButton dark={dark} onDarkChange={setDark} from="left" />

// or with your own control
<button onClick={(e) => themeWipe(() => setDark(!dark), e.currentTarget)}>Theme</button>`,
        render: () => <ThemeDemo />,
      },
    ],
    a11y: ["aria-pressed says whether dark is on.", "Browsers without View Transitions, and calm mode, switch at once."],
    props: [
      { name: "dark", type: "boolean", description: "Your theme state." },
      { name: "onDarkChange", type: "(dark: boolean) => void", description: "Change the theme here." },
      { name: "from", type: `"button" | "left" | "right" | "top" | "bottom"`, default: `"button"`, description: "Where the new theme comes from." },
      { name: "label", type: "string", default: `"Dark mode"`, description: "Names the button." },
    ],
  },

  "glide-highlight": {
    importLine: `import { GlideHighlight, GlideItem } from "@yaykit/ui";`,
    sections: [
      {
        id: "nav",
        title: "In a menu",
        description: "Rests on the current item, visits the one you hover, then goes home.",
        code: `<GlideHighlight value={tab} highlightClassName="bg-accent">
  <GlideItem value="home" asChild><button onClick={…}>Home</button></GlideItem>
  <GlideItem value="packs" asChild><button onClick={…}>Packs</button></GlideItem>
</GlideHighlight>`,
        render: () => <NavDemo />,
        motion: true,
      },
      { id: "cards", title: "Across cards", description: "Without a value there is no highlight until you hover.", code: `<GlideHighlight className="grid grid-cols-3">
  <GlideItem value="alerts">…</GlideItem>
</GlideHighlight>`, render: () => <CardsDemo />, motion: true },
    ],
    a11y: ["Only a background: say which item is current with aria-current or aria-pressed.", "Follows keyboard focus as well as the pointer.", "Leaves no hover mark behind when the pointer goes.", calmLine],
    props: [
      { name: "value", type: "string", description: "The item it rests on." },
      { name: "follow", type: "boolean", default: "true", description: "Visit hovered and focused items." },
      { name: "highlightClassName", type: "string", description: "Style the moving background." },
      { name: "GlideItem value", type: "string", description: "Names the item. It gets data-active while highlighted." },
    ],
  },

  "auto-height": {
    importLine: `import { AutoHeight } from "@yaykit/ui";`,
    sections: [{ id: "grow", title: "Grows with its content", code: `<AutoHeight>{lines.map((l) => <p key={l}>{l}</p>)}</AutoHeight>`, render: () => <HeightDemo />, motion: true }],
    a11y: ["Content is in the page straight away; only the box animates.", "Change it again half-way and it carries on from where it is.", calmLine],
    props: [{ name: "duration", type: "number", default: "320", description: "ms." }],
  },

  shine: {
    importLine: `import { Shine } from "@yaykit/ui";`,
    sections: [
      { id: "hover", title: "On hover", code: `<Shine className="rounded-sticker"><Button size="lg">Go gold</Button></Shine>`, render: () => <Shine className="rounded-sticker"><Button size="lg">Go gold</Button></Shine>, motion: true },
      { id: "loop", title: "Again and again", code: `<Shine play="loop">…</Shine>`, render: () => <Shine play="loop"><div className="grid min-h-36 w-60 place-items-center rounded-card bg-primary font-display text-2xl font-extrabold text-on-primary py-1 min-w-0 wrap-anywhere">Limited pack</div></Shine>, motion: true },
    ],
    a11y: [hiddenLine, calmLine],
    props: [
      { name: "play", type: `"hover" | "once" | "loop"`, default: `"hover"`, description: "When the light passes." },
      { name: "intensity", type: "number", default: "0.55", description: "0–1." },
    ],
  },

  "scroll-fade": {
    importLine: `import { ScrollFade } from "@yaykit/ui";`,
    sections: [
      { id: "list", title: "Fades where there is more", code: `<ScrollFade label="Releases" className="h-64">…</ScrollFade>`, render: () => (
        <ScrollFade label="Releases" className="h-64 w-full max-w-sm bg-surface">
          <ul className="m-0 list-none p-0">
            {Array.from({ length: 14 }, (_, i) => <li key={i} className="flex justify-between border-b-2 border-dashed border-line px-4 py-3"><strong>Sheet {14 - i}</strong><span className="text-fg-muted">{12 + i * 3} stickers</span></li>)}
          </ul>
        </ScrollFade>
      ) },
      { id: "row", title: "Sideways", code: `<ScrollFade label="Tags" orientation="horizontal">…</ScrollFade>`, render: () => (
        <ScrollFade label="Tags" orientation="horizontal" className="w-full max-w-sm">
          <div className="flex gap-2 p-1">{["Animals", "Food", "Space", "Flowers", "Letters", "Travel", "Music", "Sports"].map((t) => <span key={t} className="rounded-[min(var(--yay-radius-pill),1.375rem)] border-2 border-line bg-surface px-4 py-1.5 font-semibold">{t}</span>)}</div>
        </ScrollFade>
      ) },
      { id: "both", title: "Both ways at once", code: `<ScrollFade label="Sticker sheet" orientation="both" className="h-64">…</ScrollFade>`, render: () => (
        <ScrollFade label="Sticker sheet" orientation="both" className="h-64 w-full max-w-sm">
          <div className="grid w-max grid-cols-8 gap-2 p-1">{Array.from({ length: 64 }, (_, i) => <span key={i} className="grid size-20 place-items-center rounded-[14px] border-2 border-line bg-surface font-display font-bold">{i + 1}</span>)}</div>
        </ScrollFade>
      ) },
    ],
    a11y: ["A named region you can tab to and scroll with the arrow keys, only when there is something to scroll.", "Works right to left."],
    props: [
      { name: "label", type: "string", description: "Names the scroll area." },
      { name: "orientation", type: `"vertical" | "horizontal" | "both"`, default: `"vertical"`, description: "Which way it scrolls." },
      { name: "size", type: "number", default: "40", description: "Depth of the fade in px." },
    ],
  },

  "hover-zoom": {
    importLine: `import { HoverZoom } from "@yaykit/ui";`,
    sections: [{ id: "look", title: "Look closer", description: "Move over the picture. On a phone, tap.", code: `<HoverZoom src="/harbour.svg" alt="A row of painted houses by the water" zoom={3} />`, render: () => <HoverZoom src="/media/harbour.svg" alt="A row of painted houses by the water" zoom={3} className="aspect-[32/21] w-full max-w-lg" />, motion: true }],
    a11y: ["A button named after the picture, with aria-pressed for zoomed in.", "Enter or Space zooms, arrow keys look around, Escape zooms out.", calmLine],
    props: [
      { name: "src", type: "string", description: "The picture. Use one big enough to zoom into." },
      { name: "alt", type: "string", description: "What it shows." },
      { name: "zoom", type: "number", default: "2.2", description: "How far in." },
      { name: "zoomLabel", type: "string", default: `"Zoom in"`, description: "For translation." },
    ],
  },

  "particle-burst": {
    importLine: `import { ParticleBurst } from "@yaykit/ui";`,
    sections: [
      { id: "press", title: "Around a button", description: "Press them, with the mouse or the keyboard.", code: `<ParticleBurst>
  <Button size="icon" aria-label="Like"><AnimatedIcon name="heart" /></Button>
</ParticleBurst>`, render: () => <BurstDemo />, motion: true },
      { id: "after", title: "When something is done", description: "Change the play prop to set it off yourself.", code: `const [saves, setSaves] = useState(0);

<ParticleBurst on="none" play={saves} side="top" spread={140}>
  <Badge>Saved {saves} times</Badge>
</ParticleBurst>`, render: () => <BurstAfterDemo />, motion: true },
    ],
    a11y: [hiddenLine, "It follows real clicks, so Enter and Space set it off too.", "Calm mode skips the burst: say what happened in words as well."],
    props: [
      { name: "on", type: `"click" | "view" | "none"`, default: `"click"`, description: "What sets it off. `view` fires once, when it scrolls into view." },
      { name: "play", type: "string | number", description: "Change it to fire a burst from code." },
      { name: "side", type: `"center" | "top" | "bottom" | "left" | "right"`, default: `"center"`, description: "Where the specks come from." },
      { name: "count", type: "number", default: "8", description: "How many specks." },
      { name: "radius", type: "number", default: "34", description: "How far they fly, in px." },
      { name: "spread", type: "number", default: "360", description: "Degrees they fan out over." },
    ],
  },

  "click-spark": {
    importLine: `import { ClickSpark } from "@yaykit/ui";`,
    sections: [
      { id: "kinds", title: "Click around", code: `<ClickSpark variant="burst">…</ClickSpark>`, render: () => (
        <div className="grid w-full gap-4 sm:grid-cols-3">
          {(["burst", "ring", "ripple", "cross", "stars"] as const).map((v) => <ClickSpark key={v} variant={v} className="grid min-h-40 select-none place-items-center rounded-card border-2 border-dashed border-line bg-surface font-display text-lg font-bold py-1 min-w-0 wrap-anywhere">{v}</ClickSpark>)}
        </div>
      ), motion: true },
    ],
    a11y: [hiddenLine, calmLine],
    props: [
      { name: "variant", type: `"burst" | "ring" | "ripple" | "cross" | "stars"`, default: `"burst"`, description: "What flies out." },
      { name: "count", type: "number", default: "8", description: "Pieces per click." },
    ],
  },

  "cursor-label": {
    importLine: `import { CursorLabel } from "@yaykit/ui";`,
    sections: [{ id: "tag", title: "A name on your pointer", code: `<CursorLabel label="Gor">…</CursorLabel>`, render: () => <CursorLabel label="Gor" className="grid h-64 w-full place-items-center rounded-card border-2 border-dashed border-line bg-surface text-fg-muted">Move your mouse in here</CursorLabel>, motion: true }],
    a11y: ["Decorative: put the same words in the content if they matter.", "Mouse only. Touch, pen and calm mode keep the normal pointer."],
    props: [
      { name: "label", type: "ReactNode", description: "What follows the pointer." },
      { name: "sticker", type: "boolean", default: "true", description: "Swap the arrow for a sticker pointer." },
    ],
  },

  "dot-matrix": {
    importLine: `import { DotMatrix } from "@yaykit/ui";`,
    sections: [
      { id: "patterns", title: "Four patterns", code: `<DotMatrix pattern="wave" label="Loading" />`, render: () => <div className="flex flex-wrap justify-center gap-10">{(["snake", "wave", "pulse", "heart"] as const).map((p) => <div key={p} className="flex flex-col items-center gap-3 text-sm font-semibold min-w-0 wrap-anywhere"><DotMatrix pattern={p} label={`Loading, ${p}`} />{p}</div>)}</div>, motion: true },
      { id: "own", title: "Draw your own", description: "Each frame lists the lit cells, 0 to 24 from the top left.", code: `<DotMatrix frames={[[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]]} speed={300} />`, render: () => <DotMatrix frames={[[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]]} speed={300} className="text-success" />, motion: true },
    ],
    a11y: ["A status with a label; the dots are hidden from screen readers.", "Calm mode holds the first frame."],
    props: [
      { name: "pattern", type: `"snake" | "wave" | "pulse" | "heart"`, default: `"snake"`, description: "Built-in animation." },
      { name: "frames", type: "number[][]", description: "Your own animation." },
      { name: "speed", type: "number", default: "110", description: "ms per frame." },
      { name: "label", type: "string", default: `"Loading"`, description: "What screen readers hear." },
    ],
  },

  "pinned-list": {
    importLine: `import { PinnedList } from "@yaykit/ui";`,
    sections: [{ id: "pin", title: "Pin what you use", code: `<PinnedList
  items={items}
  onPinnedChange={(id, pinned) => setItems((all) => all.map((i) => (i.id === id ? { ...i, pinned } : i)))}
/>`, render: () => <PinnedDemo />, motion: true }],
    a11y: ["Two named lists; each pin is a button with aria-pressed.", "Focus stays on the same row's pin after it moves.", calmLine],
    props: [
      { name: "items", type: "{ id, label, icon?, pinned? }[]", description: "Your rows." },
      { name: "onPinnedChange", type: "(id: string, pinned: boolean) => void", description: "Update your state here." },
      { name: "pinnedTitle", type: "string", default: `"Pinned"`, description: "First group's title." },
      { name: "restTitle", type: "string", default: `"All"`, description: "Second group's title." },
      { name: "pinLabel", type: "(name: string) => string", description: "Names each pin button, for translation." },
    ],
  },

  "spring-toy": {
    importLine: `import { SpringToy } from "@yaykit/ui";`,
    sections: [{ id: "drag", title: "Pull and let go", code: `<SpringToy><YourSticker /></SpringToy>`, render: () => <div className="grid h-56 place-items-center"><SpringToy><div className="grid min-h-24 w-24 place-items-center rounded-full border-[4px] p-2 text-center border-[#fff] bg-accent font-display text-xl font-extrabold text-on-accent shadow-sticker min-w-0 wrap-anywhere">Yay!</div></SpringToy></div>, motion: true }],
    a11y: ["A toy: don't hide anything behind it, it does nothing from the keyboard.", "In calm mode it returns home at once, without the wobble."],
    props: [
      { name: "stiffness", type: "number", default: "180", description: "Higher snaps back faster." },
      { name: "damping", type: "number", default: "9", description: "Higher stops wobbling sooner." },
    ],
  },

  "animated-icon": {
    importLine: `import { AnimatedIcon } from "@yaykit/ui";`,
    sections: [
      { id: "all", title: "A few of them", description: "Hover one to see it act. The Icons page has them all, with search.", code: `<AnimatedIcon name="bell" />`, render: () => <IconsDemo />, motion: true },
      { id: "button", title: "Inside a button", description: "Hovering or focusing the button plays its icon. Add data-icon-host to do the same with any other box.", code: `<Button><AnimatedIcon name="cart" /> Add to cart</Button>`, render: () => <><Button><AnimatedIcon name="cart" /> Add to cart</Button><Button variant="paper"><AnimatedIcon name="download" /> Download</Button></>, motion: true },
      { id: "playing", title: "Keep playing", code: `<AnimatedIcon name="refresh" playing label="Syncing" />`, render: () => <AnimatedIcon name="refresh" playing label="Syncing" className="size-10 text-primary" />, motion: true },
      { id: "filled", title: "Filled", description: "A light tint of the icon's color inside the lines. Icons made only of lines, like plus, stay as they are.", code: `<AnimatedIcon name="heart" filled />`, render: () => <>{(["heart", "bell", "mail", "gift", "rocket"] as const).map((n) => <AnimatedIcon key={n} name={n} filled className="size-10 text-primary" />)}</>, motion: true },
    ],
    a11y: ["Decorative by default; pass `label` when the icon stands alone.", "Plays on keyboard focus as well as hover.", calmLine],
    props: [
      { name: "name", type: "AnimatedIconName", description: "One of the icons above." },
      { name: "playing", type: "boolean", default: "false", description: "Loop, e.g. while something is happening." },
      { name: "filled", type: "boolean", default: "false", description: "Tint the inside with a light wash of the icon's color." },
      { name: "label", type: "string", description: "Names the icon when it stands alone." },
    ],
  },

  "paint-blobs": {
    importLine: `import { PaintBlobs } from "@yaykit/ui";`,
    sections: [{ id: "bg", title: "Behind a hero", code: `<section className="relative isolate">
  <PaintBlobs className="absolute inset-0 -z-10" />
  …
</section>`, render: () => <Panel title="Mix it up" note="The first colour follows you."><PaintBlobs className="absolute inset-0" /></Panel>, motion: true }],
    a11y: [hiddenLine, "Check your text on top of the colours, or give it a panel.", calmLine],
    props: [
      { name: "colors", type: "string[]", default: "theme colours", description: "Any CSS colours." },
      { name: "intensity", type: "number", default: "0.8", description: "0–1." },
      { name: "interactive", type: "boolean", default: "true", description: "One blob follows the pointer." },
    ],
  },

  "gradient-wash": {
    importLine: `import { GradientWash } from "@yaykit/ui";`,
    sections: [
      { id: "theme", title: "Your theme's colours", code: `<section className="relative isolate">
  <GradientWash className="absolute inset-0 -z-10" />
  …
</section>`, render: () => <Panel title="Slow colour" note="There and back in 18 seconds."><GradientWash className="absolute inset-0" /></Panel>, motion: true },
      { id: "own", title: "Your own colours", code: `<GradientWash colors={["#ff8a5c", "#e2569c", "#6d5cff"]} duration={12} angle={90} />`, render: () => <Panel title="Sunset" note="Three colours, a little faster."><GradientWash colors={["#ff8a5c", "#e2569c", "#6d5cff"]} duration={12} angle={90} className="absolute inset-0" /></Panel>, motion: true },
    ],
    a11y: [hiddenLine, "Check your text on every colour, or give it a panel.", calmLine],
    props: [
      { name: "colors", type: "string[]", default: "theme colours", description: "Any CSS colours." },
      { name: "duration", type: "number", default: "18", description: "Seconds there and back." },
      { name: "angle", type: "number", default: "120", description: "Direction of the colours, in degrees." },
    ],
  },

  starfield: {
    importLine: `import { Starfield } from "@yaykit/ui";`,
    sections: [
      { id: "pull", title: "Pulled to the pointer", code: `<Starfield className="absolute inset-0" />`, render: () => <Panel title="Night shift" note="Move your pointer around."><Starfield className="absolute inset-0" /></Panel>, motion: true },
      { id: "push", title: "Pushed away", code: `<Starfield pointer="push" className="absolute inset-0" />`, render: () => <Panel title="Personal space" note="They keep their distance."><Starfield pointer="push" className="absolute inset-0" /></Panel>, motion: true },
      { id: "parallax", title: "A deep sky", description: "Near stars shift more than far ones. With glow.", code: `<Starfield pointer="parallax" glow className="absolute inset-0" />`, render: () => <Panel title="Look around" note="The whole sky follows."><Starfield pointer="parallax" glow className="absolute inset-0" /></Panel>, motion: true },
    ],
    a11y: [hiddenLine, backdropLine],
    props: [
      { name: "glow", type: "boolean", default: "false", description: "A soft halo around each star." },
      { name: "count", type: "number", default: "140", description: "How many stars." },
      { name: "pointer", type: `"pull" | "push" | "parallax"`, default: `"pull"`, description: "What the pointer does to them." },
      { name: "speed", type: "number", default: "1", description: "Drift speed." },
      { name: "interactive", type: "boolean", default: "true", description: "React to the pointer." },
    ],
  },

  topography: {
    importLine: `import { Topography } from "@yaykit/ui";`,
    sections: [{ id: "map", title: "A living map", description: "A hill rises under the pointer; a click sends a wave out.", code: `<Topography className="absolute inset-0" />`, render: () => <Panel title="Off the map" note="Click for a wave."><Topography className="absolute inset-0" /></Panel>, motion: true }],
    a11y: [hiddenLine, backdropLine],
    props: [
      { name: "levels", type: "number", default: "11", description: "How many height lines." },
      { name: "speed", type: "number", default: "1", description: "How fast the land breathes." },
      { name: "interactive", type: "boolean", default: "true", description: "React to pointer and clicks." },
    ],
  },

  "glyph-field": {
    importLine: `import { GlyphField } from "@yaykit/ui";`,
    sections: [{ id: "torch", title: "Your pointer is a torch", code: `<GlyphField className="absolute inset-0" />`, render: () => <Panel title="Read between" note="Move around, then click."><GlyphField className="absolute inset-0" /></Panel>, motion: true }],
    a11y: [hiddenLine, backdropLine],
    props: [
      { name: "glyphs", type: "string", default: `"YAY★✦●+×/0123456789"`, description: "The characters to use." },
      { name: "cell", type: "number", default: "18", description: "Size of one cell in px." },
      { name: "interactive", type: "boolean", default: "true", description: "React to pointer and clicks." },
    ],
  },

  "hex-grid": {
    importLine: `import { HexGrid } from "@yaykit/ui";`,
    sections: [{ id: "comb", title: "Honeycomb", description: "Still until you touch it.", code: `<HexGrid className="absolute inset-0" />`, render: () => <Panel title="Busy bees" note="Draw a trail, or click."><HexGrid className="absolute inset-0" /></Panel>, motion: true }],
    a11y: [hiddenLine, "Nothing loops: it only moves when the pointer does.", backdropLine],
    props: [
      { name: "size", type: "number", default: "26", description: "Radius of one hexagon in px." },
      { name: "interactive", type: "boolean", default: "true", description: "Light up under the pointer." },
    ],
  },

  fireworks: {
    importLine: `import { Fireworks } from "@yaykit/ui";`,
    sections: [{ id: "show", title: "A quiet show", description: "Launches by itself. Click to send one up.", code: `<Fireworks className="absolute inset-0" />`, render: () => <Panel title="Order placed!" note="Click the sky."><Fireworks className="absolute inset-0" /></Panel>, motion: true }],
    a11y: [hiddenLine, "Sparks fade; nothing flashes the whole screen.", backdropLine],
    props: [
      { name: "rate", type: "number", default: "0.9", description: "Rockets per second, roughly." },
      { name: "colors", type: "string[]", default: "theme colours", description: "Your own colours." },
      { name: "interactive", type: "boolean", default: "true", description: "Launch on click." },
    ],
  },

  tunnel: {
    importLine: `import { Tunnel } from "@yaykit/ui";`,
    sections: [{ id: "hole", title: "Down the hole", code: `<Tunnel className="absolute inset-0" />`, render: () => (
      <div className="relative h-96 w-full overflow-hidden rounded-card border-2 border-line bg-surface"><Tunnel className="absolute inset-0" /></div>
    ), motion: true }],
    a11y: [hiddenLine, backdropLine],
    props: [
      { name: "rings", type: "number", default: "18", description: "How many rings." },
      { name: "speed", type: "number", default: "1", description: "How fast they fall." },
      { name: "glow", type: "boolean", default: "true", description: "Coloured light rising out of the hole." },
      { name: "interactive", type: "boolean", default: "true", description: "Lean toward the pointer." },
    ],
  },
};
