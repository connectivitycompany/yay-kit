"use client";

import type { ReactNode } from "react";
import { Dandelions, HotAirBalloons, Jellyfish, Kaleidoscope, PaperSea, RollerText, Spirograph, TippyText, ToyTrain, WashingLine } from "@yaykit/ui";
import type { ComponentDoc, PropRow } from "./doc-types";

const interactive: PropRow = { name: "interactive", type: "boolean", default: "true", description: "React to pointer and clicks." };
const scene = (name: string, id: string, title: string, description: string, node: ReactNode, props: PropRow[]): ComponentDoc => ({
  importLine: `import { ${name} } from "@yaykit/ui";`,
  sections: [{ id, title, description, code: `<section className="relative isolate overflow-hidden">\n  <${name} className="absolute inset-0 -z-1" />\n  <h2>Your content</h2>\n</section>`, render: () => <div className="relative isolate h-96 w-full overflow-hidden rounded-card border-2 border-line bg-surface">{node}</div>, motion: true }],
  a11y: ["Decorative and hidden from screen readers; it never catches clicks meant for your content.", "Stops while it is off screen or the tab is hidden, and paints one still picture in calm mode."],
  props: [...props, interactive],
});
const fill = "absolute inset-0";

export const outdoorDocs: Record<string, ComponentDoc> = {
  kaleidoscope: scene("Kaleidoscope", "glass", "Coloured glass", "Move sideways to turn the tube. Click to shake it.", <Kaleidoscope className={fill} />, [{ name: "slices", type: "number", default: "12", description: "Mirrored slices." }]),
  spirograph: scene("Spirograph", "gears", "One more flower", "Two plastic wheels draw it. Click and the next one starts there.", <Spirograph className={fill} />, [{ name: "pace", type: "number", default: "9", description: "Seconds one drawing takes." }]),
  jellyfish: scene("Jellyfish", "tank", "Shy ones", "They swim off when you come close.", <Jellyfish className={fill} />, [{ name: "count", type: "number", default: "7", description: "How many." }]),
  "washing-line": scene("WashingLine", "monday", "Monday's wash", "Sweep past to swing it. Click for a gust.", <WashingLine className={fill} />, [{ name: "lines", type: "number", default: "2", description: "Lines across the area." }]),
  dandelions: scene("Dandelions", "clocks", "Make a wish", "Brush the seeds off, or click to blow. They grow back.", <Dandelions className={fill} />, [{ name: "count", type: "number", default: "11", description: "How many stems." }]),
  "hot-air-balloons": scene("HotAirBalloons", "launch", "Six in the morning", "Point at one and its burner lights.", <HotAirBalloons className={fill} />, [{ name: "count", type: "number", default: "7", description: "How many." }]),
  "toy-train": scene("ToyTrain", "track", "All aboard", "It slows down to look at your pointer. Click for steam.", <ToyTrain className={fill} />, [{ name: "cars", type: "number", default: "4", description: "Wagons behind the engine." }]),
  "paper-sea": scene("PaperSea", "boat", "A folded boat", "It sails to your pointer. A click makes a swell.", <PaperSea className={fill} />, [{ name: "layers", type: "number", default: "5", description: "Sheets of water." }, { name: "horizon", type: "number", default: "0.46", description: "Where the water starts, from 0 at the top to 1." }]),
  "tippy-text": {
    importLine: `import { TippyText } from "@yaykit/ui";`,
    sections: [{ id: "push", title: "Don't lean on it", description: "Push a letter from the left or the right.", code: `<TippyText>Mind the gap</TippyText>`, render: () => <TippyText className="px-8 font-display text-5xl font-extrabold tracking-[-0.03em] sm:text-6xl">Mind the gap</TippyText>, motion: true }],
    a11y: ["Read as whole words, not letter by letter.", "Letters stay upright with reduced motion."],
    props: [{ name: "children", type: "string", description: "The words." }, { name: "rest", type: "number", default: "900", description: "Milliseconds before they stand up again." }],
  },
  "roller-text": {
    importLine: `import { RollerText } from "@yaykit/ui";`,
    sections: [
      { id: "wall", title: "Fresh paint", description: "Press it for another coat.", code: `<RollerText>Fresh paint</RollerText>`, render: () => <RollerText className="font-display text-5xl font-extrabold tracking-[-0.03em] sm:text-6xl">Fresh paint</RollerText>, motion: true },
      { id: "colour", title: "Your colour", code: `<RollerText colour="#2f6b4f">Open again</RollerText>`, render: () => <RollerText colour="#2f6b4f" className="font-display text-4xl font-extrabold tracking-[-0.03em]">Open again</RollerText>, motion: true },
    ],
    a11y: ["Ordinary text that can be selected and copied.", "With reduced motion the wall is already painted."],
    props: [{ name: "children", type: "string", description: "The words, in white." }, { name: "colour", type: "string", default: "your primary colour", description: "The paint. Keep it dark enough for white letters." }, { name: "duration", type: "number", default: "1500", description: "Milliseconds for the coat." }, { name: "again", type: "boolean", default: "true", description: "Paint it again when it's pressed." }],
  },
};
