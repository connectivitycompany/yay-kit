"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { CutLetters, Dominoes, Fireflies, FlipBook, IronFilings, Marbles, NeonSign, NewtonsCradle, NightWindows, PinArt, Pinwheels, SandGarden, Shredder, SnowGlobe, toast } from "@yaykit/ui";
import type { ComponentDoc, PropRow } from "./doc-types";

const a11y = [
  "Decorative and hidden from screen readers; it never catches clicks meant for your content.",
  "Stops while it is off screen or the tab is hidden, and paints one still picture in calm mode.",
];
const interactive: PropRow = { name: "interactive", type: "boolean", default: "true", description: "React to pointer and clicks." };

const Stage = ({ children }: { children: ReactNode }) => <div className="relative isolate h-96 w-full overflow-hidden rounded-card border-2 border-line bg-surface">{children}</div>;
const scene = (name: string, id: string, title: string, description: string, node: ReactNode, props: PropRow[]): ComponentDoc => ({
  importLine: `import { ${name} } from "@yaykit/ui";`,
  sections: [{ id, title, description, code: `<section className="relative isolate overflow-hidden">\n  <${name} className="absolute inset-0 -z-1" />\n  <h2>Your content</h2>\n</section>`, render: () => <Stage>{node}</Stage>, motion: true }],
  a11y,
  props: [...props, interactive],
});
const fill = "absolute inset-0";

const House = () => (
  <svg viewBox="0 0 140 130" role="img" aria-label="A small house beside two fir trees">
    <path d="M22 126V70l-14 26h9L4 116h18zM22 126V70l14 26h-9l13 20H22z" fill="#2f6b4f" /><path d="M118 126V54l-15 30h9l-15 24h21zM118 126V54l15 30h-9l15 24h-21z" fill="#27593f" />
    <path d="M42 74h50v54H42z" fill="#c8553d" /><path d="M34 78 67 44l33 34z" fill="#f4f8fa" /><path d="M80 52v-12h9v22z" fill="#8a3b2a" /><path d="M59 100h16v28H59z" fill="#5d3118" /><path d="M48 84h10v10H48zM77 84h10v10H77z" fill="#ffd76a" />
  </svg>
);

/* a ball that falls, squashes and bounces */
const ball = Array.from({ length: 24 }, (_, i) => {
  const h = Math.abs(Math.cos((i / 24) * Math.PI * 2)), y = 168 - h * 112, flat = h < 0.22 ? 1 + (0.22 - h) * 1.7 : 1;
  return (
    <svg key={i} viewBox="0 0 320 240" aria-hidden="true">
      <path d="M24 198h272" stroke="#23201d" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="160" cy="203" rx={16 + (1 - h) * 18} ry="4" fill="#23201d" opacity=".2" />
      <g transform={`translate(160 ${y + (flat - 1) * 22}) scale(${flat} ${1 / flat})`}><circle r="28" fill="#d94f35" stroke="#23201d" strokeWidth="3" /><path d={`M${-26 + (i % 12) * 0.4} -6q26 14 52 0`} fill="none" stroke="#23201d" strokeWidth="3" /></g>
      <text x="296" y="28" textAnchor="end" fontSize="13" fill="#6b655c">{i + 1}</text>
    </svg>
  );
});

const Shred = () => {
  const [round, setRound] = useState(0);
  return (
    <Shredder key={round} onShred={() => { toast("Plan deleted"); setTimeout(() => setRound((r) => r + 1), 5200); }}>
      <strong className="font-display text-xl">Plan B</strong>
      <ol className="m-0 mt-3 flex list-decimal flex-col gap-1.5 ps-5"><li>Buy a boat</li><li>Learn to sail</li><li>Sell the boat</li></ol>
    </Shredder>
  );
};
const Neon = () => {
  const [on, setOn] = useState(true);
  return <div className="flex flex-col items-center gap-5"><NeonSign on={on} faulty={6}>Open late</NeonSign><button type="button" onClick={() => setOn(!on)} className="min-h-11 max-w-full cursor-pointer wrap-anywhere rounded-control border-2 border-line bg-surface px-4 font-semibold text-fg outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-dashed focus-visible:outline-focus">{on ? "Switch it off" : "Switch it on"}</button></div>;
};

export const playgroundDocs: Record<string, ComponentDoc> = {
  dominoes: scene("Dominoes", "rows", "Don't touch", "Brush a tile and the row goes down. They stand back up on their own.", <Dominoes className={fill} />, [{ name: "row", type: "number", default: "62", description: "Space between rows in px." }]),
  "pin-art": scene("PinArt", "pins", "Leave a print", "Pins rise under your pointer and sink back slowly. Click for a ring.", <PinArt className={fill} />, [{ name: "gap", type: "number", default: "17", description: "Space between pins in px." }]),
  pinwheels: scene("Pinwheels", "breeze", "A bit of wind", "Sweep across them fast, or click for a gust.", <Pinwheels className={fill} />, [{ name: "gap", type: "number", default: "92", description: "Space between pinwheels in px." }, { name: "wind", type: "number", default: "1", description: "The breeze when nobody's there. 0 is still air." }]),
  "iron-filings": scene("IronFilings", "field", "Under the paper", "The magnet follows your pointer. Click to turn it round.", <IronFilings className={fill} />, [{ name: "gap", type: "number", default: "15", description: "Space between filings in px." }]),
  marbles: scene("Marbles", "tray", "On the tray", "Shove them about. They knock into each other, big ones harder.", <Marbles className={fill} />, [{ name: "count", type: "number", default: "18", description: "How many marbles." }]),
  "sand-garden": scene("SandGarden", "sand", "Take the rake", "Draw with your pointer. Leave it, and a gardener carries on.", <SandGarden className={fill} />, [{ name: "stones", type: "number", default: "3", description: "How many stones." }]),
  fireflies: scene("Fireflies", "dusk", "In step", "Keep your pointer still and they start to blink together.", <Fireflies className={fill} />, [{ name: "count", type: "number", default: "48", description: "How many fireflies." }]),
  "night-windows": scene("NightWindows", "street", "Who's up?", "Lights come on as you pass. Click a building to wake everybody.", <NightWindows className={fill} />, [{ name: "height", type: "number", default: "0.8", description: "How much of the area the houses fill, from 0 to 1." }]),
  "neon-sign": {
    importLine: `import { NeonSign } from "@yaykit/ui";`,
    sections: [
      { id: "late", title: "Open late", description: "The sixth letter has a bad connection.", code: `<NeonSign faulty={6}>Open late</NeonSign>`, render: () => <Neon />, motion: true },
      { id: "colours", title: "Other gases", code: `<NeonSign color="#35d0ff" className="text-4xl">Fish & chips</NeonSign>\n<NeonSign color="#ffb02e" className="text-4xl">Jazz</NeonSign>`, render: () => <div className="flex flex-wrap justify-center gap-4"><NeonSign color="#35d0ff" className="text-4xl">Fish & chips</NeonSign><NeonSign color="#ffb02e" className="text-4xl">Jazz</NeonSign></div>, motion: true },
    ],
    a11y: ["Read as whole words, not letter by letter.", "Flickers fewer than three times a second, and not at all with reduced motion.", "Brings its own dark board, so it's readable on any page."],
    props: [
      { name: "children", type: "string", description: "The words." },
      { name: "color", type: "string", default: `"#ff4d8d"`, description: "The gas. Bright colours glow best." },
      { name: "on", type: "boolean", default: "true", description: "Lit or not." },
      { name: "faulty", type: "number", description: "Which letter has a bad connection, counted from 1." },
    ],
  },
  "cut-letters": {
    importLine: `import { CutLetters } from "@yaykit/ui";`,
    sections: [{ id: "note", title: "We have your cat", description: "Touch a letter to swap it for another cutting.", code: `<CutLetters>We have your cat</CutLetters>`, render: () => <CutLetters className="text-5xl sm:text-6xl">We have your cat</CutLetters> }],
    a11y: ["Read as whole words.", "Every letter keeps its place when it's swapped, so nothing jumps."],
    props: [
      { name: "children", type: "string", description: "The words." },
      { name: "seed", type: "number", default: "1", description: "Another number, another set of letters." },
      { name: "interactive", type: "boolean", default: "true", description: "Swap letters the pointer touches." },
    ],
  },
  "snow-globe": {
    importLine: `import { SnowGlobe } from "@yaykit/ui";`,
    sections: [{ id: "house", title: "Home for the holidays", description: "Drag it about, or press the button.", code: `<SnowGlobe>\n  <svg role="img" aria-label="A small house">…</svg>\n</SnowGlobe>`, render: () => <SnowGlobe><House /></SnowGlobe> }],
    a11y: ["The button does what dragging does.", "With reduced motion the snow hangs still in the air.", "It stops drawing once the snow has settled."],
    props: [
      { name: "children", type: "ReactNode", description: "What's inside. An SVG or a picture without a background fits best." },
      { name: "flakes", type: "number", default: "130", description: "How much snow." },
      { name: "shakeLabel", type: "string", default: `"Shake it"`, description: "The button." },
    ],
  },
  "newtons-cradle": {
    importLine: `import { NewtonsCradle } from "@yaykit/ui";`,
    sections: [{ id: "click", title: "Click, clack", description: "Pull a ball back and let go. The numbers do it for you.", code: `<NewtonsCradle balls={5} />`, render: () => <NewtonsCradle /> }],
    a11y: ["Numbered buttons do what dragging does.", "Doesn't start by itself, and stays put with reduced motion."],
    props: [
      { name: "balls", type: "number", default: "5", description: "How many balls." },
      { name: "label", type: "string", default: `"Newton's cradle"`, description: "Names the toy." },
      { name: "liftLabel", type: "(n) => string", description: "Names the buttons." },
    ],
  },
  "flip-book": {
    importLine: `import { FlipBook } from "@yaykit/ui";`,
    sections: [{ id: "ball", title: "A bouncing ball", description: "Flick through it, or drag slowly to see every drawing.", code: `<FlipBook\n  label="A red ball that falls, squashes and bounces back up"\n  pages={drawings}\n  speed={12}\n/>`, render: () => <FlipBook label="A red ball that falls, squashes and bounces back up" pages={ball} speed={12} /> }],
    a11y: ["Your label tells everyone what the film shows.", "The slider says which page you're on.", "Only plays when asked, and once."],
    props: [
      { name: "pages", type: "ReactNode[]", description: "One drawing for each page." },
      { name: "label", type: "string", description: "What the film shows, in words." },
      { name: "speed", type: "number", default: "10", description: "Pages a second." },
      { name: "playLabel / stopLabel", type: "string", description: "The button." },
      { name: "pageText", type: "(page, of) => string", description: "What the slider says." },
    ],
  },
  shredder: {
    importLine: `import { Shredder } from "@yaykit/ui";`,
    sections: [{ id: "plan", title: "Plan B", description: "Deletes while the paper goes through. If it fails, the paper comes back.", code: `<Shredder onShred={() => api.deletePlan("b")}>\n  <strong>Plan B</strong>\n  <p>Buy a boat</p>\n</Shredder>`, render: () => <Shred /> }],
    a11y: ["\"It's gone\" and errors are read out.", "The strips are hidden from screen readers, so nothing is read twice.", "With reduced motion the paper just goes."],
    props: [
      { name: "children", type: "ReactNode", description: "What's on the paper." },
      { name: "onShred", type: "() => string | void | Promise", description: "Does the deleting. Return a message if it didn't work." },
      { name: "shredLabel / busyLabel / doneLabel / errorLabel", type: "string", description: "The words." },
    ],
  },
};
