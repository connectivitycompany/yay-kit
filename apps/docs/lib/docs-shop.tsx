"use client";

import { useState, type ReactNode } from "react";
import { BeatMaker, BubbleWrap, BudgetSplit, ComboLock, DeliveryCutoff, EggTimer, FindReplace, MagicBall, MeetingPlanner, PhotoPins, PixelPad, PriceRange, ReturnPicker, TipPicker, UnitInput, VariantPicker, toast, type PhotoPin } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const labelsProp = { name: "labels", type: "Partial<…Labels>", description: "Every word it shows, to change or translate." };
const localeProp = { name: "locale", type: "string", description: "For dates and numbers. Defaults to the page's language." };
const moneyProp = { name: "currency", type: "string", default: "\"EUR\"", description: "A three-letter code." };

const shirt = [
  { id: "size", label: "Size", values: ["S", "M", "L", "XL"].map((x) => ({ id: x, label: x })) },
  { id: "color", label: "Colour", values: [{ id: "brick", label: "Brick", color: "#b5482f" }, { id: "moss", label: "Moss", color: "#5d7441" }, { id: "ink", label: "Ink", color: "#2b3440" }] },
];
const stock: Record<string, number> = { "S-brick": 4, "S-moss": 12, "S-ink": 0, "M-brick": 9, "M-moss": 0, "M-ink": 20, "L-brick": 0, "L-moss": 7, "L-ink": 2, "XL-brick": 0, "XL-moss": 0, "XL-ink": 5 };
const shirts = Object.entries(stock).map(([id, n]) => { const [size, color] = id.split("-"); return { id, options: { size: size!, color: color! }, stock: n }; });
const Variants = () => <VariantPicker options={shirt} variants={shirts} />;

const lamps = [18, 22, 24, 25, 29, 29, 32, 34, 35, 35, 38, 39, 42, 45, 45, 48, 49, 52, 55, 59, 64, 69, 72, 79, 85, 95, 110, 129, 149, 180];
const Prices = () => <PriceRange prices={lamps} labels={{ count: (n) => (n === 1 ? "1 lamp" : `${n} lamps`) }} />;
const Tip = () => <TipPicker amount={42.5} />;
const Tile = ({ bg, children }: { bg: string; children: ReactNode }) => <svg viewBox="0 0 56 56"><path d="M0 0h56v56H0z" fill={bg} />{children}</svg>;
const Returns = () => {
  const [round, setRound] = useState(0);
  return (
    <ReturnPicker
      key={round}
      items={[
        { id: "socks", name: "Striped socks", price: 8, quantity: 3, image: <Tile bg="#e9c46a"><path d="M23 10h13v23l7 7c4 5-3 10-8 7L23 36z" fill="#b5482f" /><path d="M23 17h13M23 24h13" stroke="#fffdf7" strokeWidth="3" /></Tile> },
        { id: "mug", name: "Big mug", price: 19, image: <Tile bg="#bfd8d2"><path d="M14 17h22v22a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5z" fill="#2b3440" /><path d="M36 22h4a5 5 0 0 1 0 12h-4" fill="none" stroke="#2b3440" strokeWidth="4" /></Tile> },
        { id: "card", name: "Gift card", price: 25, blocked: "Gift cards can't come back", image: <Tile bg="#e8cfc4"><rect x="10" y="17" width="36" height="23" rx="4" fill="#5d7441" /><path d="M28 17v23M10 27h36" stroke="#fffdf7" strokeWidth="3" /></Tile> },
      ]}
      reasons={[{ id: "small", label: "Too small" }, { id: "big", label: "Too big" }, { id: "broken", label: "It arrived broken" }, { id: "mind", label: "I changed my mind" }]}
      onReturn={async () => { await pause(700); toast("Return started"); setTimeout(() => setRound((r) => r + 1), 2500); }}
    />
  );
};
const Cutoff = () => <DeliveryCutoff cutoff="16:00" days={1} closed={["2026-12-25", "2027-01-01"]} />;

const Meeting = () => <MeetingPlanner day="2027-01-19" people={[{ id: "a", name: "Aino, Helsinki", zone: "Europe/Helsinki" }, { id: "r", name: "Rui, Lisbon", zone: "Europe/Lisbon" }, { id: "y", name: "Yuki, Osaka", zone: "Asia/Tokyo" }]} />;
const Budget = () => <BudgetSplit label="Marketing budget" parts={[{ id: "ads", label: "Adverts" }, { id: "photos", label: "Photos" }, { id: "fair", label: "The fair" }, { id: "stickers", label: "Stickers" }]} defaultValue={{ ads: 40, photos: 25, fair: 20, stickers: 15 }} format={(n) => `€${(n * 50).toLocaleString("en")}`} />;

const Room = () => (
  <svg viewBox="0 0 480 340" role="img" aria-label="A living room with a sofa, a lamp, a plant and a picture">
    <path d="M0 0h480v340H0z" fill="#e8d9c3" /><path d="M0 252h480v88H0z" fill="#b98f68" /><ellipse cx="230" cy="296" rx="190" ry="26" fill="#a34a34" />
    <rect x="156" y="42" width="112" height="78" fill="#fffdf7" stroke="#2b2623" strokeWidth="6" /><path d="M164 112l28-34 22 22 16-14 30 26z" fill="#5b8e7d" /><circle cx="242" cy="66" r="9" fill="#e9b44c" />
    <path d="M92 188c0-26 14-34 34-34h180c20 0 34 8 34 34v38H92z" fill="#2f6b6b" /><path d="M72 200c0-20 34-20 34 0v26h220v-26c0-20 34-20 34 0v66H72z" fill="#3b8080" /><path d="M86 266v16M346 266v16" stroke="#2b2623" strokeWidth="8" />
    <path d="M412 270V122" stroke="#2b2623" strokeWidth="6" /><path d="M386 126l12-46h30l12 46z" fill="#e9b44c" /><path d="M392 274h40" stroke="#2b2623" strokeWidth="8" strokeLinecap="round" />
    <path d="M36 226c-26-30-22-60-6-78 8 24 12 48 8 78zM40 226c2-40 14-58 34-64 0 26-10 50-30 64z" fill="#4f8a62" /><path d="M18 226h44l-6 48H24z" fill="#c4643f" />
  </svg>
);
const Pins = () => {
  const [pins, setPins] = useState<PhotoPin[]>([{ id: "a", x: 43, y: 24, text: "Hang this a bit lower", author: "Mika" }, { id: "b", x: 86, y: 30, text: "Love the lamp, keep it", author: "Inês", done: true }]);
  return <PhotoPins pins={pins} onAdd={async (p) => { await pause(300); setPins((x) => [...x, { ...p, id: String(x.length + 1), author: "You" }]); }} onDoneChange={(id, done) => setPins((x) => x.map((p) => (p.id === id ? { ...p, done } : p)))}><Room /></PhotoPins>;
};
const letter = "Dear guests,\n\nThe pool opens at nine. The pool closes at eight, unless it rains, and then the pool is mostly rain. Please don't run by the pool.\n\nTowels are by the door. Pool towels are the blue ones.\n\nSee you in the pool.";
const Find = () => { const [text, setText] = useState(letter); return <FindReplace value={text} onValueChange={setText} defaultQuery="pool" />; };
const Unit = () => {
  const [kg, setKg] = useState<number | null>(12);
  return <div className="flex w-full max-w-xs flex-col gap-3"><UnitInput label="Parcel weight" value={kg} onValueChange={setKg} units={[{ id: "kg", label: "kg", size: 1 }, { id: "lb", label: "lb", size: 0.45359237 }, { id: "g", label: "g", size: 0.001 }]} /><p className="m-0 text-fg-muted">{kg === null ? "Nothing yet" : `Saved as ${Number(kg.toFixed(3))} kg`}</p></div>;
};

const Lock = () => <div className="flex flex-col items-center gap-4"><ComboLock code="365" /><p className="m-0 text-fg-muted">Clue: the days in a year.</p></div>;
const Egg = () => <EggTimer defaultMinutes={7} onDone={() => toast("Eggs are ready")} />;
const on = (s: string) => [...s].map((x) => x === "x");
const Beats = () => <BeatMaker defaultValue={{ kick: on("x...x...x...x..."), snare: on("....x.......x..x"), hat: on("x.x.x.x.x.x.x.xx"), blip: on("..x..x....x.....") }} />;
const face = ["................", ".....yyyyyy.....", "...yyyyyyyyyy...", "..yyyyyyyyyyyy..", "..yyyyyyyyyyyy..", ".yyykkyyyykkyyy.", ".yyykkyyyykkyyy.", ".yyyyyyyyyyyyyy.", ".yyyyyyyyyyyyyy.", ".yykyyyyyyyykyy.", ".yyykyyyyyykyyy.", "..yyykkkkkkyyy..", "..yyyyyyyyyyyy..", "...yyyyyyyyyy...", ".....yyyyyy.....", "................"].join("");
const Pixels = () => <PixelPad defaultValue={[...face].map((c) => (c === "y" ? "#f3b61f" : c === "k" ? "#1c1b1a" : null))} />;
const Wrap = () => <BubbleWrap />;
const Ball = () => <MagicBall />;

export const shopDocs: Record<string, ComponentDoc> = {
  "variant-picker": {
    importLine: `import { VariantPicker, findVariant } from "@yaykit/ui";`,
    sections: [{ id: "shirt", title: "Pick a shirt", description: "Choose a size and see which colours are left in it.", code: `<VariantPicker
  options={[
    { id: "size", label: "Size", values: [{ id: "S", label: "S" }, { id: "M", label: "M" }] },
    { id: "color", label: "Colour", values: [{ id: "moss", label: "Moss", color: "#5d7441" }] },
  ]}
  variants={[{ id: "S-moss", options: { size: "S", color: "moss" }, stock: 12 }]}
  onValueChange={(choice, variant) => setVariant(variant)}
/>`, render: () => <Variants /> }],
    a11y: ["Real radio buttons, so arrow keys work as people expect.", "Sold-out choices say so in their name, not only with a line.", "Nothing is chosen for you, and what's left is read out."],
    props: [
      { name: "options", type: "VariantOption[]", description: "Size, colour and so on, with their values. color makes a swatch." },
      { name: "variants", type: "ProductVariant[]", description: "Every mix you sell. stock 0 is sold out." },
      { name: "onValueChange", type: "(choice, variant) => void", description: "variant comes once every option is chosen." },
      { name: "fewFrom", type: "number", default: "5", description: "When to say \"Only 3 left\"." },
      labelsProp,
    ],
  },
  "price-range": {
    importLine: `import { PriceRange } from "@yaykit/ui";`,
    sections: [{ id: "lamps", title: "Thirty lamps", description: "The bars show where the prices are. Drag the ends or type.", code: `<PriceRange
  prices={lamps.map((lamp) => lamp.price)}
  onValueChange={([from, to]) => filter(from, to)}
/>`, render: () => <Prices /> }],
    a11y: ["Each end is a slider with its price as words.", "Two number boxes do the same job.", "How many are left is read out."],
    props: [
      { name: "prices", type: "number[]", description: "Every price. The bars and the ends come from it." },
      { name: "value / defaultValue", type: "[from, to]", description: "Starts with everything." },
      { name: "onValueChange", type: "(value) => void", description: "While dragging, and after typing." },
      { name: "step / bars", type: "number", default: "1 / 24", description: "The smallest move, and how many bars." },
      moneyProp, labelsProp, localeProp,
    ],
  },
  "tip-picker": {
    importLine: `import { TipPicker } from "@yaykit/ui";`,
    sections: [{ id: "bill", title: "After dinner", code: `<TipPicker amount={42.5} onTipChange={setTip} />`, render: () => <Tip /> }],
    a11y: ["Nothing is chosen for you, and \"No tip\" is as big as the rest.", "Every percent also says the money.", "The new total is read out."],
    props: [
      { name: "amount", type: "number", description: "The bill, before the tip." },
      { name: "percents", type: "number[]", default: "[10, 15, 20]", description: "The choices." },
      { name: "onTipChange", type: "(tip) => void", description: "The tip in money, rounded to the cent." },
      moneyProp, labelsProp, localeProp,
    ],
  },
  "return-picker": {
    importLine: `import { ReturnPicker } from "@yaykit/ui";`,
    sections: [{ id: "return", title: "Send something back", code: `<ReturnPicker
  items={[
    { id: "socks", name: "Striped socks", price: 8, quantity: 3 },
    { id: "card", name: "Gift card", price: 25, blocked: "Gift cards can't come back" },
  ]}
  reasons={[{ id: "small", label: "Too small" }]}
  onReturn={(lines) => api.startReturn(lines)}
/>`, render: () => <Returns />, align: "start" }],
    a11y: ["What can't come back says why.", "A missing reason is explained, and focus goes to its menu.", "The refund is read out as it changes."],
    props: [
      { name: "items", type: "ReturnItem[]", description: "id, name, price, quantity, image, and blocked with a reason." },
      { name: "reasons", type: "{ id, label }[]", description: "Why things come back." },
      { name: "onReturn", type: "(lines) => string | void | Promise", description: "Return a message if it didn't work." },
      moneyProp, labelsProp, localeProp,
    ],
  },
  "delivery-cutoff": {
    importLine: `import { DeliveryCutoff, nextDelivery } from "@yaykit/ui";`,
    sections: [{ id: "van", title: "The van leaves at four", description: "It counts down on your clock and skips weekends and days off.", code: `<DeliveryCutoff
  cutoff="16:00"
  days={1}
  closed={["2026-12-25"]}
/>`, render: () => <Cutoff /> }],
    a11y: ["One plain sentence, with the date marked up as a date.", "It changes quietly and never interrupts a screen reader."],
    props: [
      { name: "cutoff", type: "string", description: "When the van leaves, like \"16:00\". In the visitor's time." },
      { name: "days", type: "number", description: "Working days from the van to the door." },
      { name: "workdays", type: "number[]", default: "[1, 2, 3, 4, 5]", description: "0 is Sunday." },
      { name: "closed", type: "string[]", description: "Days off, like \"2026-12-25\"." },
      { name: "text", type: "(day, left) => ReactNode", description: "Your own sentence." },
      localeProp,
    ],
  },
  "meeting-planner": {
    importLine: `import { MeetingPlanner, bestMeetingHour } from "@yaykit/ui";`,
    sections: [{ id: "three", title: "Three cities, one call", description: "Slide along, or let it find the kindest time.", code: `<MeetingPlanner
  day="2027-01-19"
  people={[
    { id: "a", name: "Aino, Helsinki", zone: "Europe/Helsinki" },
    { id: "y", name: "Yuki, Osaka", zone: "Asia/Tokyo" },
  ]}
  onValueChange={setStart}
/>`, render: () => <Meeting />, align: "start" }],
    a11y: ["One slider that says everyone's time as you move.", "\"Asleep\" and \"office hours\" are words, not only colours.", "Right on the days the clocks change, too."],
    props: [
      { name: "people", type: "{ id, name, zone }[]", description: "The first person's day is the one shown." },
      { name: "day", type: "string", description: "Like \"2027-01-19\"." },
      { name: "value / defaultValue", type: "Date", description: "The start. Defaults to noon." },
      { name: "onValueChange", type: "(start: Date) => void", description: "In half hours." },
      labelsProp, localeProp,
    ],
  },
  "budget-split": {
    importLine: `import { BudgetSplit, rebalance } from "@yaykit/ui";`,
    sections: [{ id: "budget", title: "Share €5,000", description: "Move one and the others make room. Lock the ones that mustn't change.", code: `<BudgetSplit
  parts={[{ id: "ads", label: "Adverts" }, { id: "photos", label: "Photos" }]}
  defaultValue={{ ads: 60, photos: 40 }}
  format={(n) => \`€\${n * 50}\`}
  onValueChange={setShares}
/>`, render: () => <Budget /> }],
    a11y: ["Every share is a slider that says its amount.", "Locks are buttons that say what they lock."],
    props: [
      { name: "parts", type: "{ id, label }[]", description: "What you're sharing between." },
      { name: "value / defaultValue", type: "Record<string, number>", description: "Whole numbers that add up to total." },
      { name: "total", type: "number", default: "100", description: "The sum, always." },
      { name: "format", type: "(n) => string", description: "A share as words." },
      { name: "onValueChange", type: "(value) => void", description: "All the shares." },
    ],
  },
  "photo-pins": {
    importLine: `import { PhotoPins } from "@yaykit/ui";`,
    sections: [{ id: "room", title: "Notes on a room", description: "Press the picture where you want to say something.", code: `<PhotoPins
  pins={pins}
  onAdd={({ x, y, text }) => api.addNote({ x, y, text })}
  onDoneChange={(id, done) => api.setDone(id, done)}
>
  <img src="/room.jpg" alt="A living room with a sofa and a lamp" />
</PhotoPins>`, render: () => <Pins />, align: "start" }],
    a11y: ["\"Add a note\" works without a mouse, and arrow keys move the pin.", "Every note is also in a list, in order.", "If saving fails, your words stay."],
    props: [
      { name: "children", type: "ReactNode", description: "The picture, with alt text." },
      { name: "pins", type: "PhotoPin[]", description: "id, x and y from 0 to 100, text, author, done." },
      { name: "onAdd", type: "(pin) => string | void | Promise", description: "Return a message if it didn't work." },
      { name: "onDoneChange", type: "(id, done) => void", description: "Leave out to hide the ticks." },
      labelsProp,
    ],
  },
  "find-replace": {
    importLine: `import { FindReplace, findMatches } from "@yaykit/ui";`,
    sections: [{ id: "letter", title: "Too much pool", description: "Enter goes to the next one, Shift and Enter back.", code: `<FindReplace value={text} onValueChange={setText} />`, render: () => <Find />, align: "start" }],
    a11y: ["\"2 of 7\" is read out as you step.", "Whole words works in every alphabet.", "The text can be scrolled with the keyboard."],
    props: [
      { name: "value", type: "string", description: "The text." },
      { name: "onValueChange", type: "(value) => void", description: "The text after a swap." },
      { name: "defaultQuery", type: "string", description: "What to look for at first." },
      labelsProp,
    ],
  },
  "unit-input": {
    importLine: `import { UnitInput } from "@yaykit/ui";`,
    sections: [{ id: "weight", title: "Kilos or pounds", description: "Switch the unit. The number changes, the saved weight doesn't.", code: `<UnitInput
  label="Parcel weight"
  units={[
    { id: "kg", label: "kg", size: 1 },
    { id: "lb", label: "lb", size: 0.45359237 },
  ]}
  value={kilos}
  onValueChange={setKilos}
/>`, render: () => <Unit /> }],
    a11y: ["The number and the unit each have their own name.", "Takes a comma or a dot."],
    props: [
      { name: "label", type: "string", description: "Names the box." },
      { name: "units", type: "{ id, label, size }[]", description: "size is how much one is in your base unit." },
      { name: "value / defaultValue", type: "number | null", description: "Always in the base unit." },
      { name: "onValueChange", type: "(value) => void", description: "Only when the amount changes." },
      { name: "digits", type: "number", default: "2", description: "Most decimals to show." },
    ],
  },
  "combo-lock": {
    importLine: `import { ComboLock } from "@yaykit/ui";`,
    sections: [{ id: "lock", title: "Crack it", code: `<ComboLock code="365" onOpen={() => showPrize()} />`, render: () => <Lock /> }],
    a11y: ["Every wheel is a number box: arrows turn it, digits set it.", "Opening is read out.", "The code is in your page, so use it for games, not secrets."],
    props: [
      { name: "code", type: "string", description: "The numbers that open it." },
      { name: "onOpen", type: "() => void", description: "When it springs open." },
      { name: "closedLabel / openLabel", type: "string", description: "The words under it." },
    ],
  },
  "egg-timer": {
    importLine: `import { EggTimer } from "@yaykit/ui";`,
    sections: [{ id: "eggs", title: "Seven minutes", description: "Turn the dial, press Start.", code: `<EggTimer defaultMinutes={7} onDone={() => toast("Eggs are ready")} />`, render: () => <Egg /> }],
    a11y: ["A slider with the time as words. Arrow keys wind it.", "Read out when it rings, not every second.", "It keeps the right time in a tab you've left."],
    props: [
      { name: "defaultMinutes", type: "number", default: "5", description: "Where it starts." },
      { name: "max", type: "number", default: "60", description: "Minutes on the dial." },
      { name: "onDone", type: "() => void", description: "When it rings." },
      { name: "startLabel / pauseLabel / doneLabel", type: "string", description: "The words." },
    ],
  },
  "beat-maker": {
    importLine: `import { BeatMaker } from "@yaykit/ui";`,
    sections: [{ id: "beat", title: "Four drums", description: "Turn your sound on, press Play and change it while it runs.", code: `<BeatMaker defaultTempo={104} onValueChange={(beat) => save(beat)} />`, render: () => <Beats /> }],
    a11y: ["Silent until you press Play.", "Every square is a button that says its drum and step."],
    props: [
      { name: "defaultValue", type: "Partial<Beat>", description: "kick, snare, hat and blip, a list of on and off for each." },
      { name: "onValueChange", type: "(beat) => void", description: "After every change." },
      { name: "defaultTempo", type: "number", default: "104", description: "Beats a minute." },
      { name: "names", type: "Record<Drum, string>", description: "The drums' names." },
    ],
  },
  "pixel-pad": {
    importLine: `import { PixelPad } from "@yaykit/ui";`,
    sections: [{ id: "draw", title: "Draw something small", code: `<PixelPad size={16} onValueChange={(pixels) => save(pixels)} />`, render: () => <Pixels /> }],
    a11y: ["Arrows move and Space paints, and the square and its colour are read out.", "Colours have names."],
    props: [
      { name: "size", type: "number", default: "16", description: "Squares across and down." },
      { name: "colors", type: "{ value, name }[]", description: "The inks." },
      { name: "defaultValue", type: "(string | null)[]", description: "One colour for each square, row by row." },
      { name: "onValueChange", type: "(pixels) => void", description: "After every stroke." },
      { name: "saveLabel", type: "string | null", default: "\"Save as PNG\"", description: "null hides the button." },
    ],
  },
  "bubble-wrap": {
    importLine: `import { BubbleWrap } from "@yaykit/ui";`,
    sections: [{ id: "pop", title: "Go on", description: "Press one, or drag across the lot.", code: `<BubbleWrap rows={6} columns={8} />`, render: () => <Wrap /> }],
    a11y: ["One Tab stop. Arrows move, Space pops.", "How many are left is read out."],
    props: [
      { name: "rows / columns", type: "number", default: "6 / 8", description: "The size of the sheet." },
      { name: "onPop", type: "(left) => void", description: "After every pop." },
      { name: "leftLabel / againLabel", type: "(left) => string / string", description: "The words." },
    ],
  },
  "magic-ball": {
    importLine: `import { MagicBall } from "@yaykit/ui";`,
    sections: [{ id: "ask", title: "Will it rain?", code: `<MagicBall answers={["Yes", "No", "Only on Fridays"]} />`, render: () => <Ball /> }],
    a11y: ["The answer is read out.", "With reduced motion it answers without shaking."],
    props: [
      { name: "answers", type: "string[]", description: "What it can say. Short ones fit best." },
      { name: "onAnswer", type: "(answer, question) => void", description: "When it has spoken." },
      { name: "label / askLabel / emptyLabel", type: "string", description: "The words." },
    ],
  },
};
