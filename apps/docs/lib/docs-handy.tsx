"use client";

import { useState } from "react";
import {
  Abacus, AwayStatus, ContrastCheck, CouponInput, HistorySteps, Hourglass, Matchbox, PageRange, PictureReel, ReadingSettings, RotaryDial, Rsvp, SlidingPuzzle, SlugInput, SortBuilder, TearPad, Typewriter, WaxSeal, ZipReveal, ZoomControl, sortRows, toast,
  type HistoryStep, type SortRule,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const labels = { name: "labels", type: "{ … }", description: "Every word it shows, to change or translate." };
const locale = { name: "locale", type: "string", description: "For dates and numbers. Defaults to the page's language." };
const from = (names: string) => `import { ${names} } from "@yaykit/ui";`;

/* ---- demos ---- */

const Zoom = () => {
  const [zoom, setZoom] = useState(1);
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <div className="grid min-h-56 w-full place-items-center overflow-hidden rounded-card border-2 border-line bg-sunken"><div className="grid min-h-24 w-40 place-items-center p-2 text-center wrap-anywhere rounded-[10px] bg-primary font-display text-2xl font-extrabold text-on-primary transition-[scale] duration-200 motion-reduce:transition-none" style={{ scale: zoom }}>Poster</div></div>
      <ZoomControl value={zoom} onValueChange={setZoom} onFit={() => 1.75} />
    </div>
  );
};
const orders = [{ id: 1, name: "Inês", country: "Portugal", total: 48 }, { id: 2, name: "Bo", country: "Denmark", total: 120 }, { id: 3, name: "Rui", country: "Portugal", total: 260 }, { id: 4, name: "Freja", country: "Denmark", total: 35 }, { id: 5, name: "Ana", country: "Portugal", total: 48 }];
const Sorting = () => {
  const [rules, setRules] = useState<SortRule[]>([{ id: "country" }, { id: "total", down: true }]);
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <SortBuilder fields={[{ id: "name", label: "Name" }, { id: "country", label: "Country" }, { id: "total", label: "Total", type: "number" }]} value={rules} onValueChange={setRules} />
      <ul className="m-0 list-none p-0">{sortRows(orders, rules).map((o) => <li key={o.id} className="grid grid-cols-3 border-b-2 border-line py-2"><span className="font-semibold">{o.name}</span><span>{o.country}</span><span className="text-end tabular-nums">€{o.total}</span></li>)}</ul>
    </div>
  );
};
const steps: HistoryStep[] = [{ id: "a", label: "Opened the file", note: "14:02" }, { id: "b", label: "Made it blue", note: "14:03" }, { id: "c", label: "Moved the title", note: "14:05" }, { id: "d", label: "Made it orange", note: "14:09" }];
const looks = [{ bg: "#d8d2c4", y: 0 }, { bg: "#2f6fa8", y: 0 }, { bg: "#2f6fa8", y: 46 }, { bg: "#c2571a", y: 46 }];
const History = () => {
  const [at, setAt] = useState(3), l = looks[at]!;
  return <div className="flex w-full max-w-2xl flex-wrap items-center justify-center gap-6"><HistorySteps steps={steps} at={at} onAtChange={setAt} /><div className="min-h-44 w-60 wrap-anywhere rounded-card p-5 pb-16 transition-colors duration-300" style={{ background: l.bg }}><strong className="block font-display text-2xl font-extrabold transition-[translate,color] duration-300 motion-reduce:transition-none" style={{ translate: `0 ${l.y}px`, color: at ? "#fff" : "#23201d" }}>Hello, poster</strong></div></div>;
};
const checkSlug = async (slug: string) => { await pause(500); return ["bakery", "shop", "yay"].includes(slug) ? `${slug}-lisbon` : (true as const); };
const applyCoupon = async (code: string) => { await pause(600); return code === "YAY10" ? "10% off" : { error: "That code doesn't work. Try YAY10." }; };

const Sea = () => <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A boat at sunset"><path d="M0 0h320v240H0z" fill="#f4a261" /><circle cx="216" cy="112" r="42" fill="#ffe3a3" /><path d="M0 132h320v108H0z" fill="#2a6f86" /><path d="M0 160q40-14 80 0t80 0 80 0 80 0M0 194q40-14 80 0t80 0 80 0 80 0" fill="none" stroke="#7fb9c6" strokeWidth="5" /><path d="M66 140h104l-22 32H88z" fill="#7a2f22" /><path d="M116 134V52l50 74zM108 134V70l-34 58z" fill="#fffdf6" /></svg>;
const Hill = () => <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A tree on a hill"><path d="M0 0h320v240H0z" fill="#a8d8e8" /><path d="M0 180q160-90 320 0v60H0z" fill="#5f9a56" /><path d="M150 140h16v-50h-16z" fill="#6d4426" /><circle cx="158" cy="72" r="42" fill="#2f6b4f" /><circle cx="258" cy="48" r="20" fill="#ffd166" /></svg>;
const Town = () => <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Houses at night"><path d="M0 0h320v240H0z" fill="#2b3458" /><circle cx="256" cy="50" r="20" fill="#fff3d0" /><path d="M20 110l40-30 40 30v130H20zM112 90l44-36 44 36v150h-88zM212 124l40-30 40 30v116h-80z" fill="#c8553d" /><path d="M46 130h26v28H46zM140 112h30v32h-30zM140 166h30v32h-30zM238 146h26v28h-26z" fill="#ffd166" /></svg>;

export const handyDocs: Record<string, ComponentDoc> = {
  "away-status": {
    importLine: from("AwayStatus"),
    sections: [{ id: "status", title: "What are you up to?", description: "Pick one, then say when it should clear.", code: `<AwayStatus onValueChange={({ id, until }) => save(id, until)} />`, render: () => <AwayStatus /> }],
    a11y: ["The button says the status and when it ends.", "Colour never stands alone: every dot has its word."],
    props: [
      { name: "choices", type: "AwayChoice[]", description: "{ id, label, tone }. The first one is home: it's what a status clears to." },
      { name: "value / defaultValue", type: "{ id, until? }", description: "The status, and the Date it ends." },
      { name: "onValueChange", type: "(value) => void", description: "Also called when the time is up." },
      { name: "spans", type: "number[]", default: "[30, 60, 240]", description: "Minutes offered for “clear after”." }, labels, locale,
    ],
  },
  "contrast-check": {
    importLine: from("ContrastCheck"),
    sections: [{ id: "grey", title: "Pale grey on white", description: "It fails, so it offers the closest grey that doesn't.", code: `<ContrastCheck defaultText="#8a8f98" defaultBack="#ffffff" />`, render: () => <ContrastCheck /> }],
    a11y: ["Results are words, not only green and red.", "The ratio is announced when a colour changes."],
    props: [
      { name: "defaultText / defaultBack", type: "string", description: "Hex colours. People can paste #abc too." },
      { name: "onColorsChange", type: "({ text, back }) => void", description: "Every time the pair changes." },
      { name: "sample", type: "ReactNode", description: "What's shown in the two colours." }, labels,
      { name: "readableShade()", type: "(text, back, goal?) => string", description: "The same helper on its own: the nearest shade that reaches the goal." },
    ],
  },
  "reading-settings": {
    importLine: from("ReadingSettings"),
    sections: [{ id: "story", title: "Make it comfortable", code: `<ReadingSettings defaultValue={saved} onValueChange={save}>\n  <Article />\n</ReadingSettings>`, render: () => <ReadingSettings><p className="m-0">The ferry was late, so we sat on our bags and ate the sandwiches meant for the evening. By the time the lights came round the headland there was nothing left but the apples, and nobody minded at all.</p></ReadingSettings> }],
    a11y: ["Every button says what it changes.", "Text stays selectable and reflows; nothing is scaled like a picture."],
    props: [
      { name: "value / defaultValue", type: "{ size, spacing, width, face }", description: "Pixels, line height, characters per line, and “plain” or “book”." },
      { name: "onValueChange", type: "(value) => void", description: "Save it, so it's the same next time." },
      { name: "readingStyle()", type: "(value) => CSSProperties", description: "The same choices as a style object, for text somewhere else on the page." }, labels,
    ],
  },
  "zoom-control": {
    importLine: from("ZoomControl"),
    sections: [{ id: "poster", title: "Closer, further, fit", description: "The number is a text box: type 130 and press Enter.", code: `<ZoomControl value={zoom} onValueChange={setZoom} onFit={() => 1.75} />`, render: () => <Zoom /> }],
    a11y: ["Up and Down step through the stops while you're in the box."],
    props: [
      { name: "value / defaultValue", type: "number", default: "1", description: "1 is 100%." },
      { name: "onValueChange", type: "(zoom) => void", description: "The new level." },
      { name: "stops", type: "number[]", description: "Where the buttons stop. The first and last are the limits." },
      { name: "onFit", type: "() => number", description: "Works out the zoom that shows everything. Leave it out to hide the button." }, labels,
    ],
  },
  "page-range": {
    importLine: from("PageRange"),
    sections: [{ id: "print", title: "Which pages?", description: "Type 1-3, 5 or press the pages. Hold Shift to take everything between.", code: `<PageRange total={12} defaultValue={[1, 2, 3, 5]} onValueChange={setPages} />`, render: () => <PageRange total={12} defaultValue={[1, 2, 3, 5]} /> }],
    a11y: ["Pages are buttons that say whether they're picked.", "A range that can't be read is explained in words."],
    props: [
      { name: "total", type: "number", description: "How many pages there are." },
      { name: "value / defaultValue", type: "number[]", description: "Picked pages, in order. Everything by default." },
      { name: "onValueChange", type: "(pages) => void", description: "The new list." },
      { name: "renderPage", type: "(page) => ReactNode", description: "Draw a real thumbnail." },
      { name: "parsePages() / pagesText()", type: "functions", description: "“1-3, 5” to [1, 2, 3, 5] and back." }, labels,
    ],
  },
  "sort-builder": {
    importLine: from("SortBuilder, sortRows"),
    sections: [{ id: "orders", title: "By country, then by total", code: `<SortBuilder fields={fields} value={rules} onValueChange={setRules} />\n\nconst sorted = sortRows(orders, rules);`, render: () => <Sorting /> }],
    a11y: ["Rules move with buttons, so there's nothing to drag.", "Directions use words that fit: A to Z, Low to high, Newest first."],
    props: [
      { name: "fields", type: "{ id, label, type }[]", description: "type is “text”, “number” or “date”." },
      { name: "value / defaultValue", type: "{ id, down }[]", description: "The first rule wins; the next one settles ties." },
      { name: "onValueChange", type: "(rules) => void", description: "The new rules." },
      { name: "sortRows()", type: "(rows, rules, locale?) => rows", description: "Does the sorting. Empty values go last, and your list isn't changed." }, labels,
    ],
  },
  "slug-input": {
    importLine: from("SlugInput"),
    sections: [{ id: "shop", title: "Name your shop", description: "Try “Bakery”: it's taken, and it suggests another.", code: `<SlugInput prefix="yay.shop/" onCheck={async (slug) => (await isFree(slug)) || suggest(slug)} />`, render: () => <SlugInput prefix="yay.shop/" onCheck={checkSlug} /> }],
    a11y: ["Whether it's free is announced once you pause.", "Accents, spaces and capitals are tidied while you type."],
    props: [
      { name: "prefix", type: "string", description: "Shown before the box." },
      { name: "onCheck", type: "(slug) => true | string", description: "Return true if it's free, or another name to suggest. Can be async; old answers are ignored." },
      { name: "value / defaultValue", type: "string", description: "The address." },
      { name: "onValueChange", type: "(slug) => void", description: "Every change." },
      { name: "label", type: "string", default: `"Web address"`, description: "Above the box." }, labels,
    ],
  },
  "coupon-input": {
    importLine: from("CouponInput"),
    sections: [{ id: "code", title: "Got a code?", description: "YAY10 works. Anything else doesn't.", code: `<CouponInput onApply={async (code) => (code === "YAY10" ? "10% off" : { error: "That code doesn't work." })} />`, render: () => <div className="flex min-h-32 w-full max-w-sm items-start"><CouponInput onApply={applyCoupon} /></div> }],
    a11y: ["Problems are announced and the cursor stays in the box.", "The result is read out when a code is accepted."],
    props: [
      { name: "onApply", type: "(code) => string | { error }", description: "Return what it's worth, like “10% off”, or an error. Can be async." },
      { name: "onRemove", type: "(code) => void", description: "Somebody took it off again." }, labels,
    ],
  },
  "history-steps": {
    importLine: from("HistorySteps"),
    sections: [{ id: "poster", title: "Go back to any moment", code: `<HistorySteps shortcuts steps={steps} at={at} onAtChange={setAt} />`, render: () => <History /> }],
    a11y: ["The step you're on is marked for screen readers.", "Shortcuts leave text boxes alone, so typing keeps its own undo."],
    props: [
      { name: "steps", type: "{ id, label, note }[]", description: "Oldest first." },
      { name: "at", type: "number", description: "Which step you're on." },
      { name: "onAtChange", type: "(at) => void", description: "Put your document back to that step." },
      { name: "shortcuts", type: "boolean", default: "false", description: "Listen for ⌘Z and ⇧⌘Z (Ctrl on Windows) on the whole page." }, labels,
    ],
  },
  rsvp: {
    importLine: from("Rsvp"),
    sections: [{ id: "soup", title: "Soup night", code: `<Rsvp title="Soup night" detail="Friday at seven, our kitchen" maxGuests={3} onReply={send} />`, render: () => <Rsvp title="Soup night" detail="Friday at seven, our kitchen" maxGuests={3} onReply={() => pause(600)} /> }],
    a11y: ["Three radio buttons: arrow keys move between them.", "After sending, focus moves to “Change my reply”."],
    props: [
      { name: "title / detail", type: "ReactNode", description: "What, when and where." },
      { name: "maxGuests", type: "number", default: "0", description: "How many people somebody can bring. 0 hides the question." },
      { name: "onReply", type: "({ answer, guests, note }) => string | void", description: "Return a message if it can't be saved. Can be async." }, labels,
    ],
  },
  "zip-reveal": {
    importLine: from("ZipReveal"),
    sections: [{ id: "jacket", title: "What's under there?", description: "Pull the zip, or press it.", code: `<ZipReveal className="h-72" cover={<h3>Spring jacket</h3>}>\n  <img src="/lining.jpg" alt="…" />\n</ZipReveal>`, render: () => <ZipReveal className="h-72 w-full max-w-lg" label="Unzip the jacket" cover={<strong className="absolute bottom-5 start-6 font-display text-2xl font-extrabold">Spring jacket, 04</strong>}><div className="grid size-full place-items-center bg-[#f3b63f] text-center text-[#2a211b]"><div><strong className="block font-display text-4xl font-extrabold">Out on Thursday</strong><span className="text-lg">With a pocket for sandwiches.</span></div></div></ZipReveal> }],
    a11y: ["The zip is a slider: arrow keys, Home and End.", "What's underneath can't be reached until it's mostly open."],
    props: [
      { name: "children", type: "ReactNode", description: "What's underneath." }, { name: "cover", type: "ReactNode", description: "On the closed cloth. Fades as it opens." },
      { name: "colour", type: "string", default: `"#2f4a63"`, description: "The cloth." }, { name: "defaultOpen", type: "number", default: "0", description: "From 0 to 1." },
      { name: "onOpenChange", type: "(open) => void", description: "Fully open, or not any more." }, { name: "label", type: "string", default: `"Zip"`, description: "For screen readers." },
    ],
  },
  matchbox: {
    importLine: from("Matchbox"),
    sections: [{ id: "sparks", title: "Push it open", code: `<Matchbox title="Three Sparks" note="40 ideas">\n  Start with the smallest one.\n</Matchbox>`, render: () => <Matchbox title="Three Sparks" note="40 ideas"><strong className="font-display text-xl min-w-0 wrap-anywhere">Idea no. 1</strong><p className="m-0 mt-1 min-w-0 wrap-anywhere">Start with the smallest one that would still make you smile.</p></Matchbox> }],
    a11y: ["A button that says whether the box is open.", "Links in the tray can't be reached while it's shut."],
    props: [{ name: "title / note", type: "ReactNode", description: "Printed on the sleeve." }, { name: "children", type: "ReactNode", description: "In the tray. Keep it short." }, { name: "defaultOpen", type: "boolean", default: "false", description: "Start open." }, { name: "onOpenChange", type: "(open) => void", description: "Opened or closed." }],
  },
  "picture-reel": {
    importLine: from("PictureReel"),
    sections: [{ id: "holiday", title: "Click, click", description: "Press the lever on the side.", code: `<PictureReel pictures={[{ id: "sea", picture: <img src="/sea.jpg" alt="…" />, caption: "The first evening" }, …]} />`, render: () => <PictureReel pictures={[{ id: "sea", picture: <Sea />, caption: "The first evening" }, { id: "hill", picture: <Hill />, caption: "Lunch was up there" }, { id: "town", picture: <Town />, caption: "Nobody could sleep" }]} /> }],
    a11y: ["Captions are read out as the reel turns.", "Left and Right work too, and the reel never turns by itself."],
    props: [{ name: "pictures", type: "{ id, picture, caption }[]", description: "Images or SVGs that fill the window." }, { name: "onIndexChange", type: "(index) => void", description: "Which picture is showing." }, { name: "label / leverLabel", type: "string", description: "For screen readers." }],
  },
  "rotary-dial": {
    importLine: from("RotaryDial"),
    sections: [{ id: "phone", title: "Call somebody", description: "Turn a number round to the stop and let go, or just press it.", code: `<RotaryDial onValueChange={setNumber} />`, render: () => <RotaryDial /> }],
    a11y: ["Ten buttons with their numbers. Number keys and Backspace work.", "With reduced motion the digit is added at once."],
    props: [{ name: "value / defaultValue", type: "string", description: "The digits so far." }, { name: "onValueChange", type: "(digits) => void", description: "After every digit." }, { name: "maxLength", type: "number", default: "12", description: "Stops there." }, labels],
  },
  abacus: {
    importLine: from("Abacus"),
    sections: [{ id: "count", title: "Count on it", description: "Press a bead and it slides over with its neighbours.", code: `<Abacus rods={4} defaultValue={2027} />`, render: () => <Abacus defaultValue={2027} /> }],
    a11y: ["Each rod is a slider from 0 to 9.", "The total is written out underneath and announced."],
    props: [{ name: "value / defaultValue", type: "number", default: "0", description: "The number on the beads." }, { name: "onValueChange", type: "(value) => void", description: "The new number." }, { name: "rods", type: "number", default: "4", description: "Three goes up to 999." }, { name: "label / rodLabel", type: "string / (worth) => string", description: "For screen readers." }],
  },
  typewriter: {
    importLine: from("Typewriter"),
    sections: [{ id: "letter", title: "Write a letter", code: `<Typewriter placeholder="Dear neighbour…" onValueChange={setText} />`, render: () => <Typewriter placeholder="Dear neighbour…" /> }],
    a11y: ["It's a normal text box with a label. The drawn keys are an extra for the mouse.", "Paste, spellcheck and dictation work."],
    props: [{ name: "value / defaultValue", type: "string", description: "The text." }, { name: "onValueChange", type: "(text) => void", description: "Every change." }, { name: "maxLength", type: "number", default: "240", description: "Then the paper's full." }, { name: "label / placeholder", type: "string", description: "On the paper." }],
  },
  "tear-pad": {
    importLine: from("TearPad"),
    sections: [{ id: "tips", title: "One a day", description: "Pull the top sheet off, or use the button.", code: `<TearPad sheets={[{ id: "1", content: "Water the plants" }, …]} onTear={(i) => done(i)} />`, render: () => <TearPad sheets={["Water the plants. All of them, also the one behind the door.", "Call your sister back.", "Go home early. Nobody will notice.", "Throw away one thing you don't need."].map((content, i) => ({ id: String(i), content }))} /> }],
    a11y: ["The button does what pulling does.", "Only the top sheet is read out."],
    props: [{ name: "sheets", type: "{ id, content }[]", description: "Top one first." }, { name: "onTear", type: "(index) => void", description: "Which sheet came off." }, { name: "empty", type: "ReactNode", description: "On the cardboard at the end." }, { name: "tearLabel / againLabel", type: "string", description: "The button." }],
  },
  "wax-seal": {
    importLine: from("WaxSeal"),
    sections: [
      { id: "sign", title: "Seal the deal", code: `<WaxSeal mark="YK" onSealedChange={approve} />`, render: () => <WaxSeal mark="YK" /> },
      { id: "colours", title: "Other waxes", code: `<WaxSeal mark="A" colour="#2f6b4f" defaultSealed />\n<WaxSeal mark="B" colour="#23527c" defaultSealed />`, render: () => <div className="flex gap-6"><WaxSeal mark="A" colour="#2f6b4f" defaultSealed /><WaxSeal mark="B" colour="#23527c" defaultSealed /></div> },
    ],
    a11y: ["A toggle button: it says whether it's sealed.", "Press again to take the seal off."],
    props: [{ name: "mark", type: "ReactNode", description: "One or two letters, or a small picture." }, { name: "sealed / defaultSealed", type: "boolean", description: "Whether it's on." }, { name: "onSealedChange", type: "(sealed) => void", description: "Pressed." }, { name: "colour", type: "string", default: `"#b3261e"`, description: "The wax. Dark colours show the letters best." }, labels],
  },
  hourglass: {
    importLine: from("Hourglass"),
    sections: [{ id: "tea", title: "Tea for half a minute", description: "Turn it early and only the fallen sand runs back.", code: `<Hourglass seconds={30} onDone={() => toast("Tea's ready")} />`, render: () => <Hourglass seconds={30} onDone={() => toast("Tea's ready")} /> }],
    a11y: ["The time left is written underneath.", "The end is announced; the seconds in between aren't."],
    props: [{ name: "seconds", type: "number", description: "How long the sand takes." }, { name: "autoStart", type: "boolean", default: "false", description: "Run straight away." }, { name: "onDone", type: "() => void", description: "The last grain." }, labels],
  },
  "sliding-puzzle": {
    importLine: from("SlidingPuzzle"),
    sections: [{ id: "boat", title: "Mend the picture", description: "Press a tile next to the gap, or use the arrow keys.", code: `<SlidingPuzzle picture={<img src="/boat.jpg" alt="" />} onSolve={(moves) => …} />`, render: () => <SlidingPuzzle picture={<Sea />} onSolve={(n) => toast(`Solved in ${n}`)} /> }],
    a11y: ["Tiles are numbered buttons; ones that can't move say so.", "It's mixed by sliding, so there's always a way back."],
    props: [{ name: "picture", type: "ReactNode", description: "An image or SVG. It's cut to a square." }, { name: "size", type: "3 | 4", default: "3", description: "Tiles along one side." }, { name: "onSolve", type: "(moves) => void", description: "Done." }, labels],
  },
};
