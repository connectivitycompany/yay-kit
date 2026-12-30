"use client";

import type { ReactNode } from "react";
import { Blueprint, Circuit, HarpStrings, KoiPond, Meadow, PaperPlanes, Rainfall, Skyline } from "@yaykit/ui";
import type { ComponentDoc, PropRow } from "./doc-types";

const a11y = [
  "Decorative and hidden from screen readers; it never catches clicks meant for your content.",
  "Stops while it is off screen or the tab is hidden, and paints one still picture in calm mode.",
];

const Panel = ({ children, title, note, low }: { children: ReactNode; title: string; note: string; low?: boolean }) => (
  <div className={`relative isolate grid min-h-96 w-full justify-items-center overflow-hidden rounded-card border-2 border-line bg-surface ${low ? "items-start pt-10" : "items-center"}`}>
    {children}
    <div className="pointer-events-none relative z-10 mx-4 flex min-w-0 flex-col items-center gap-2 rounded-card bg-surface/85 px-6 py-4 text-center">
      <strong className="font-display text-3xl font-extrabold tracking-[-0.03em] max-w-full wrap-anywhere">{title}</strong>
      <span className="max-w-full wrap-anywhere text-sm text-fg-muted">{note}</span>
    </div>
  </div>
);

const interactive: PropRow = { name: "interactive", type: "boolean", default: "true", description: "React to pointer and clicks." };

const Bare = ({ children }: { children: ReactNode }) => <div className="relative h-72 w-full overflow-hidden rounded-card border-2 border-line bg-surface">{children}</div>;

export const sceneryDocs: Record<string, ComponentDoc> = {
  "harp-strings": {
    importLine: `import { HarpStrings } from "@yaykit/ui";`,
    sections: [
      { id: "strings", title: "In tune", description: "Pull your pointer across the lines to pluck them. Click for a chord.", code: `<HarpStrings className="absolute inset-0" />`, render: () => <Panel title="In tune" note="Go on, pluck it."><HarpStrings className="absolute inset-0" /></Panel>, motion: true },
      { id: "few", title: "Fewer lines, slower", code: `<HarpStrings count={16} speed={0.5} className="absolute inset-0" />`, render: () => <Bare><HarpStrings count={16} speed={0.5} className="absolute inset-0" /></Bare>, motion: true },
    ],
    a11y,
    props: [{ name: "count", type: "number", default: "42", description: "How many strings." }, { name: "speed", type: "number", default: "1", description: "How fast the sheet moves." }, interactive],
  },
  skyline: {
    importLine: `import { Skyline } from "@yaykit/ui";`,
    sections: [
      { id: "bars", title: "A steady quarter", description: "Bars grow where you point. Click and a wave runs out both ways.", code: `<Skyline className="absolute inset-0" />`, render: () => <Panel low title="Steady growth" note="Past results, and so on."><Skyline className="absolute inset-0" /></Panel>, motion: true },
      { id: "fine", title: "Finer bars", code: `<Skyline bar={6} height={0.8} className="absolute inset-0" />`, render: () => <Bare><Skyline bar={6} height={0.8} className="absolute inset-0" /></Bare>, motion: true },
    ],
    a11y: [...a11y, "It's scenery, not a chart: the bars don't stand for real numbers. Use Chart for those."],
    props: [{ name: "bar", type: "number", default: "11", description: "Width of one bar and its gap, in px." }, { name: "height", type: "number", default: "0.62", description: "How tall the bars can grow, as a share of the area." }, { name: "speed", type: "number", default: "1", description: "How fast they rise and fall." }, interactive],
  },
  circuit: {
    importLine: `import { Circuit } from "@yaykit/ui";`,
    sections: [
      { id: "board", title: "Signals on a board", description: "Tracks light up near your pointer. Click to send a burst.", code: `<Circuit className="absolute inset-0" />`, render: () => <Panel title="All systems" note="Nominal, mostly."><Circuit className="absolute inset-0" /></Panel>, motion: true },
      { id: "dense", title: "A denser board", code: `<Circuit cell={14} className="absolute inset-0" />`, render: () => <Bare><Circuit cell={14} className="absolute inset-0" /></Bare>, motion: true },
    ],
    a11y,
    props: [{ name: "cell", type: "number", default: "22", description: "Distance between neighbouring tracks, in px." }, { name: "speed", type: "number", default: "1", description: "How fast signals travel." }, interactive],
  },
  blueprint: {
    importLine: `import { Blueprint } from "@yaykit/ui";`,
    sections: [
      { id: "plan", title: "First draft", description: "Point at a room to measure it. Click for a new plan.", code: `<Blueprint className="absolute inset-0" />`, render: () => <Panel title="First draft" note="Measure twice."><Blueprint className="absolute inset-0" /></Panel>, motion: true },
      { id: "feet", title: "Bigger rooms, in feet", code: `<Blueprint room={280} metre={12} unit="ft" className="absolute inset-0" />`, render: () => <Bare><Blueprint room={280} metre={12} unit="ft" className="absolute inset-0" /></Bare>, motion: true },
    ],
    a11y,
    props: [{ name: "room", type: "number", default: "190", description: "Roughly how wide a room is, in px." }, { name: "metre", type: "number", default: "38", description: "What one unit measures on screen, in px." }, { name: "unit", type: "string", default: "\"m\"", description: "The unit after each number." }, interactive],
  },
  rainfall: {
    importLine: `import { Rainfall } from "@yaykit/ui";`,
    sections: [
      { id: "rain", title: "A wet afternoon", description: "An umbrella opens where you point, and the rain splashes off it. Click for a puddle.", code: `<Rainfall className="absolute inset-0" />`, render: () => <Panel title="Stay in" note="Or bring your pointer."><Rainfall className="absolute inset-0" /></Panel>, motion: true },
      { id: "storm", title: "Heavier, with wind", code: `<Rainfall density={16} wind={0.7} speed={1.5} className="absolute inset-0" />`, render: () => <div className="relative h-72 w-full overflow-hidden rounded-card border-2 border-line bg-surface"><Rainfall density={16} wind={0.7} speed={1.5} className="absolute inset-0" /></div>, motion: true },
    ],
    a11y,
    props: [
      { name: "density", type: "number", default: "7", description: "Drops per 10,000 square px, up to 320 in all." },
      { name: "wind", type: "number", default: "0.18", description: "Sideways lean, from -1 to 1." },
      { name: "speed", type: "number", default: "1", description: "How hard it falls." },
      interactive,
    ],
  },
  meadow: {
    importLine: `import { Meadow } from "@yaykit/ui";`,
    sections: [
      { id: "grass", title: "Long grass", description: "Run your pointer through it. Click and seeds float up.", code: `<Meadow className="absolute inset-0" />`, render: () => <Panel low title="Out of office" note="Back when the daisies close."><Meadow className="absolute inset-0" /></Panel>, motion: true },
      { id: "lawn", title: "Short grass, no flowers", code: `<Meadow height={0.25} flowers={0} className="absolute inset-0" />`, render: () => <div className="relative h-60 w-full overflow-hidden rounded-card border-2 border-line bg-surface"><Meadow height={0.25} flowers={0} className="absolute inset-0" /></div>, motion: true },
    ],
    a11y,
    props: [
      { name: "height", type: "number", default: "0.5", description: "How tall the grass grows, as a share of the area." },
      { name: "flowers", type: "number", default: "9", description: "One flower for about every this many blades. 0 for none." },
      { name: "wind", type: "number", default: "1", description: "How strong the breeze is." },
      interactive,
    ],
  },
  "paper-planes": {
    importLine: `import { PaperPlanes } from "@yaykit/ui";`,
    sections: [{ id: "glide", title: "Back of the class", description: "They swerve around your pointer. Click to throw another one.", code: `<PaperPlanes className="absolute inset-0" />`, render: () => <Panel title="Pay attention" note="Click to throw one."><PaperPlanes className="absolute inset-0" /></Panel>, motion: true }],
    a11y,
    props: [
      { name: "count", type: "number", default: "6", description: "Planes in the air at the start. Clicks add up to ten more." },
      { name: "speed", type: "number", default: "1", description: "How fast they glide." },
      interactive,
    ],
  },
  "koi-pond": {
    importLine: `import { KoiPond } from "@yaykit/ui";`,
    sections: [{ id: "pond", title: "A quiet pond", description: "The fish come to see your pointer. Click the water and they dart away.", code: `<KoiPond className="absolute inset-0" />`, render: () => <Panel title="Please don't tap" note="They remember."><KoiPond className="absolute inset-0" /></Panel>, motion: true }],
    a11y,
    props: [
      { name: "count", type: "number", default: "7", description: "How many fish." },
      { name: "speed", type: "number", default: "1", description: "How fast they swim." },
      interactive,
    ],
  },
};
