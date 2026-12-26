"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, Button, CountUp, LinkPreview, NumberWheel, SlideTabs, SplitText, SwapText, TiltCard, TooltipGroup, TooltipGroupItem } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const calmLine = "Calm mode (the OS “reduce motion” setting, or data-motion=\"reduce\" on a parent): no movement, finished state shown.";

const CountDemo = () => {
  const [n, setN] = useState(12480);
  return (
    <div className="flex flex-col items-center gap-5">
      <CountUp value={n} className="font-display text-6xl font-extrabold tracking-[-0.04em]" />
      <Button size="sm" variant="paper" onClick={() => setN((v) => v + 2350)}>Add 2,350</Button>
    </div>
  );
};

const WheelDemo = () => {
  const [n, setN] = useState(64);
  return (
    <div className="flex flex-col items-center gap-5">
      <NumberWheel value={n} />
      <div className="flex gap-3">
        {[12, 40, 97].map((v) => <Button key={v} size="sm" variant="paper" onClick={() => setN(v)}>{v}</Button>)}
      </div>
    </div>
  );
};

const SwapDemo = ({ words, direction }: { words: string[]; direction?: "up" | "down" }) => {
  const [i, setI] = useState(0);
  return (
    <div className="flex flex-col items-center gap-5">
      <SwapText direction={direction} className="font-display text-4xl font-extrabold tracking-[-0.03em]">{words[i]!}</SwapText>
      <Button size="sm" variant="paper" onClick={() => setI((i + 1) % words.length)}>Next</Button>
    </div>
  );
};

const SplitDemo = () => {
  const [turn, setTurn] = useState(0);
  const sets = [["letter", "rise"], ["word", "blur"], ["word", "slide"], ["line", "fade"], ["letter", "roll"], ["letter", "blur"]] as const;
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div key={turn} className="grid w-full gap-6 sm:grid-cols-2">
        {sets.map(([by, effect]) => (
          <div key={by + effect} className="overflow-hidden rounded-card border-2 border-line bg-surface p-6">
            <SplitText by={by} effect={effect} as="p" className="font-display text-2xl font-extrabold tracking-[-0.02em]">{"Peel it, stick it,\nshow it off."}</SplitText>
            <span className="mt-2 block text-sm text-fg-muted">by {by}, {effect}</span>
          </div>
        ))}
      </div>
      <Button size="sm" variant="paper" onClick={() => setTurn(turn + 1)}>Replay</Button>
    </div>
  );
};

const SlideTabsDemo = () => (
  <SlideTabs
    label="Sticker packs"
    className="max-w-md"
    tabs={[
      { value: "size", label: "Size", content: <p className="rounded-card border-2 border-line bg-surface p-5">Three sizes: 50, 75 and 100 mm.</p> },
      { value: "finish", label: "Finish", content: <ul className="space-y-2 rounded-card border-2 border-line bg-surface p-5"><li><strong>Matte</strong> has no glare.</li><li><strong>Gloss</strong> makes colours pop.</li><li><strong>Holo</strong> shifts in the light.</li></ul> },
      { value: "post", label: "Delivery", content: <p className="rounded-card border-2 border-line bg-surface p-5">Printed in a day and posted flat. Most packs arrive in three days.</p> },
    ]}
  />
);

const people = [["Gor Meshinyan", "GM", "sky"], ["Mia Laurent", "ML", "sunny"], ["Jonas Berg", "JB", "mint"], ["Priya Shah", "PS", "sky"], ["Leo Costa", "LC", "sunny"]] as const;

const Preview = ({ word, tone }: { word: string; tone: string }) => <span className={`grid size-full place-items-center font-display text-2xl font-extrabold ${tone}`}>{word}</span>;

const row = "flex flex-wrap items-center justify-center gap-6";

export const motionThirdDocs: Record<string, ComponentDoc> = {
  "count-up": {
    importLine: `import { CountUp } from "@yaykit/ui";`,
    sections: [
      { id: "number", title: "A number that grows", description: "Counts when it scrolls into view. Change the value and it counts on from there.", code: `<CountUp value={12480} />`, render: () => <CountDemo />, motion: true },
      { id: "format", title: "Prices and percentages", description: "Takes any Intl.NumberFormat options.", code: `<CountUp value={48.5} format={{ style: "currency", currency: "USD" }} />
<CountUp value={0.94} format={{ style: "percent" }} />`, render: () => <div className={`${row} font-display text-4xl font-extrabold`}><CountUp value={48.5} format={{ style: "currency", currency: "USD" }} /><CountUp value={0.94} format={{ style: "percent" }} /></div>, motion: true },
    ],
    a11y: ["Screen readers get the final number at once, never the count.", "The final width is reserved, so nothing around it moves.", calmLine],
    props: [
      { name: "value", type: "number", description: "Where it stops." },
      { name: "from", type: "number", default: "0", description: "Where it starts the first time." },
      { name: "duration", type: "number", default: "1400", description: "ms for the whole count." },
      { name: "format / locale", type: "Intl.NumberFormatOptions / string", default: `"en-US"`, description: "How the number is written." },
    ],
  },
  "number-wheel": {
    importLine: `import { NumberWheel } from "@yaykit/ui";`,
    sections: [
      { id: "spin", title: "Spin to a number", description: "Pick a number and the drum spins to it.", code: `<NumberWheel value={64} />`, render: () => <WheelDemo />, motion: true },
      { id: "steps", title: "Steps and labels", code: `<NumberWheel value={350} max={500} step={50} rows={3} formatValue={(n) => \`$\${n}\`} />`, render: () => <NumberWheel value={350} max={500} step={50} rows={3} formatValue={(n) => `$${n}`} />, motion: true },
    ],
    a11y: ["Read as one number. It is for show: use Number Input or Slider when people choose the value.", calmLine],
    props: [
      { name: "value", type: "number", description: "The number it stops on." },
      { name: "min / max / step", type: "number", default: "0 / 100 / 1", description: "What is on the drum, up to 400 rows." },
      { name: "rows", type: "number", default: "5", description: "Rows in view; odd keeps one in the middle." },
      { name: "formatValue", type: "(n: number) => string", description: "How each row is written." },
    ],
  },
  "swap-text": {
    importLine: `import { SwapText } from "@yaykit/ui";`,
    sections: [
      { id: "status", title: "A changing label", description: "Only the letters that differ move.", code: `<SwapText>{status}</SwapText>`, render: () => <SwapDemo words={["Printing", "Packing", "Posted"]} />, motion: true },
      { id: "price", title: "A price", code: `<SwapText direction="down">$24.00</SwapText>`, render: () => <SwapDemo direction="down" words={["$24.00", "$21.50", "$29.00"]} />, motion: true },
    ],
    a11y: ["The new text is there at once for screen readers. Wrap it in a live region if the change should be announced.", calmLine],
    props: [
      { name: "children", type: "string", description: "The text. Change it to swap." },
      { name: "direction", type: `"up" | "down"`, default: `"up"`, description: "Which way new letters arrive." },
    ],
  },
  "split-text": {
    importLine: `import { SplitText } from "@yaykit/ui";`,
    sections: [
      { id: "ways", title: "By letter, word or line", description: "Plays when it scrolls into view.", code: `<SplitText by="letter" as="h1">Peel it, stick it</SplitText>
<SplitText by="word" effect="blur">…</SplitText>
<SplitText by="line" effect="fade">{"First line\\nSecond line"}</SplitText>`, render: () => <SplitDemo />, motion: true },
    ],
    a11y: ["Read as one phrase, not letter by letter.", "Words never break in the middle; emoji and accents stay whole.", "Visible without JavaScript.", calmLine],
    props: [
      { name: "children", type: "string", description: "The text. With by=\"line\", \\n marks where each line ends." },
      { name: "by", type: `"letter" | "word" | "line"`, default: `"word"`, description: "What arrives at a time." },
      { name: "effect", type: `"rise" | "blur" | "slide" | "fade" | "roll"`, default: `"rise"`, description: "How each piece arrives." },
      { name: "gap", type: "number", default: "30 / 80 / 160", description: "ms between letters / words / lines." },
      { name: "as", type: `"span" | "h1" | "h2" | "h3" | "p"`, default: `"span"`, description: "The element to use." },
    ],
  },
  "slide-tabs": {
    importLine: `import { SlideTabs } from "@yaykit/ui";`,
    sections: [
      { id: "tabs", title: "Panels that slide", description: "The highlight glides, the panel slides across and the height follows.", code: `<SlideTabs
  label="Sticker packs"
  tabs={[
    { value: "size", label: "Size", content: <Sizes /> },
    { value: "finish", label: "Finish", content: <Finishes /> },
  ]}
/>`, render: () => <SlideTabsDemo />, motion: true },
    ],
    a11y: ["Real tabs: arrow keys move, Home and End jump to the ends.", "Panels off to the side are inert, so Tab never lands in them.", calmLine],
    props: [
      { name: "tabs", type: "{ value, label, content }[]", description: "The tabs, in order." },
      { name: "label", type: "string", description: "Names the row of tabs." },
      { name: "value / defaultValue / onValueChange", type: "string", description: "Controlled or not." },
    ],
  },
  "tooltip-group": {
    importLine: `import { TooltipGroup, TooltipGroupItem } from "@yaykit/ui";`,
    sections: [
      { id: "avatars", title: "A stack of people", description: "Move along the row: one tooltip follows, and each face rises.", code: `<TooltipGroup className="-space-x-2">
  <TooltipGroupItem tip="Mia Laurent">
    <button className="transition-transform data-tip-open:-translate-y-2">
      <Avatar><AvatarFallback>ML</AvatarFallback></Avatar>
    </button>
  </TooltipGroupItem>
  …
</TooltipGroup>`, render: () => <TooltipGroup className="-space-x-2">{people.map(([name, initials, tone]) => <TooltipGroupItem key={name} tip={name}><button type="button" aria-label={name} className="rounded-full outline-none transition-transform duration-300 ease-pop focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus data-tip-open:z-10 data-tip-open:-translate-y-2 motion-reduce:transition-none"><Avatar aria-hidden="true"><AvatarFallback tone={tone}>{initials}</AvatarFallback></Avatar></button></TooltipGroupItem>)}</TooltipGroup>, motion: true },
      { id: "toolbar", title: "A toolbar", code: `<TooltipGroup side="bottom" className="gap-2">…</TooltipGroup>`, render: () => <TooltipGroup side="bottom" className="gap-2">{[["B", "Bold"], ["I", "Italic, for a gentle emphasis"], ["U", "Underline"]].map(([k, tip]) => <TooltipGroupItem key={k} tip={tip}><Button size="sm" variant="paper" aria-label={tip}>{k}</Button></TooltipGroupItem>)}</TooltipGroup>, motion: true },
    ],
    a11y: ["Each item is described by its tooltip, whether or not it is showing.", "Opens on keyboard focus, closes on Escape, and stays while you point at it.", "Doesn't open on touch: never put anything here people can't find elsewhere.", calmLine],
    props: [
      { name: "side", type: `"top" | "bottom"`, default: `"top"`, description: "Where it sits (TooltipGroup)." },
      { name: "tip", type: "ReactNode", description: "What it says (TooltipGroupItem)." },
      { name: "children", type: "ReactElement", description: "One focusable element. It gets data-tip-open while its tooltip shows." },
    ],
  },
  "link-preview": {
    importLine: `import { LinkPreview } from "@yaykit/ui";`,
    sections: [
      { id: "text", title: "In a sentence", description: "Hover a link to peek at its page.", code: `<LinkPreview
  href="/primitives"
  image="/previews/primitives.png"
  title="Primitives"
  description="Every piece in the kit."
>
  primitives
</LinkPreview>`, render: () => <p className="max-w-md text-center text-lg leading-relaxed">Start with the <LinkPreview href="/primitives" preview={<Preview word="Primitives" tone="bg-accent text-on-accent" />} title="Primitives" description="Every piece in the kit, with live examples.">primitives</LinkPreview>, or open a ready-made page from the <LinkPreview href="/templates" preview={<Preview word="Templates" tone="bg-primary text-on-primary" />} title="Templates" description="Whole screens you can copy.">templates</LinkPreview>.</p>, motion: true },
    ],
    a11y: ["An ordinary link for keyboards, touch and screen readers; the preview is an extra.", "You supply the picture. Nothing about your visitors is sent to a screenshot service.", calmLine],
    props: [
      { name: "href", type: "string", description: "Where the link and the card go." },
      { name: "image / preview", type: "string / ReactNode", description: "A picture of the page, or your own element." },
      { name: "title / description", type: "string", description: "Text under the picture." },
      { name: "delay", type: "number", default: "300", description: "ms before it opens." },
    ],
  },
  "tilt-card": {
    importLine: `import { TiltCard } from "@yaykit/ui";`,
    sections: [
      { id: "card", title: "Lean toward the pointer", description: "Give a child translateZ to float it above the card.", code: `<TiltCard>
  <Card>
    <Mug style={{ transform: "translateZ(40px)" }} />
  </Card>
</TiltCard>`, render: () => <TiltCard><div className="w-64 rounded-card border-[3px] border-edge bg-surface p-5 shadow-sticker-lift [transform-style:preserve-3d]"><div className="grid h-36 place-items-center rounded-[14px] bg-accent [transform-style:preserve-3d]"><span className="block size-20 rounded-full border-4 border-edge bg-primary shadow-sticker" style={{ transform: "translateZ(40px)" }} /></div><strong className="mt-4 block font-display text-xl font-extrabold">Matte dot</strong><span className="text-fg-muted">$4 a sheet</span></div></TiltCard>, motion: true },
    ],
    a11y: ["Only the look changes: links and buttons inside work as usual.", "Doesn't tilt on touch, so scrolling stays smooth.", calmLine],
    props: [
      { name: "max", type: "number", default: "10", description: "The most it leans, in degrees." },
      { name: "perspective", type: "number", default: "800", description: "px. Smaller looks deeper." },
    ],
  },
};
