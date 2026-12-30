"use client";

import { useState } from "react";
import { BrokenPane, Candle, ContactSheet, JellyText, LightTable, Loupe, PhotoCube, PhotoMobile, SnakeGame, SundialText, toast } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const labels = { name: "labels", type: "{ … }", description: "Every word it shows, to change or translate." };
const pics = { name: "pictures", type: "{ id, picture, label }[]", description: "The picture is an <img> or an <svg>; the label says what's on it." };
const from = (names: string) => `import { ${names} } from "@yaykit/ui";`;

/* ---- demos ---- */

const Sea = () => <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A boat at sunset"><path d="M0 0h320v240H0z" fill="#f4a261" /><circle cx="216" cy="112" r="42" fill="#ffe3a3" /><path d="M0 132h320v108H0z" fill="#2a6f86" /><path d="M0 160q40-14 80 0t80 0 80 0 80 0M0 194q40-14 80 0t80 0 80 0 80 0" fill="none" stroke="#7fb9c6" strokeWidth="5" /><path d="M66 140h104l-22 32H88z" fill="#7a2f22" /><path d="M116 134V52l50 74zM108 134V70l-34 58z" fill="#fffdf6" /></svg>;
const Hill = () => <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A tree on a hill"><path d="M0 0h320v240H0z" fill="#a8d8e8" /><path d="M0 180q160-90 320 0v60H0z" fill="#5f9a56" /><path d="M150 140h16v-50h-16z" fill="#6d4426" /><circle cx="158" cy="72" r="42" fill="#2f6b4f" /><circle cx="258" cy="48" r="20" fill="#ffd166" /></svg>;
const Town = () => <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Houses at night"><path d="M0 0h320v240H0z" fill="#2b3458" /><circle cx="256" cy="50" r="20" fill="#fff3d0" /><path d="M20 110l40-30 40 30v130H20zM112 90l44-36 44 36v150h-88zM212 124l40-30 40 30v116h-80z" fill="#c8553d" /><path d="M46 130h26v28H46zM140 112h30v32h-30zM140 166h30v32h-30zM238 146h26v28h-26z" fill="#ffd166" /></svg>;
const Pear = () => <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A pear on a table"><path d="M0 0h320v240H0z" fill="#f2c14e" /><path d="M0 176h320v64H0z" fill="#b5542f" /><path d="M160 58c26 0 24 34 34 56s34 34 24 62c-8 24-34 30-58 30s-50-6-58-30c-10-28 14-40 24-62s8-56 34-56z" fill="#7f9c3f" /><path d="M160 60c-2-16 4-24 12-32" fill="none" stroke="#4d3320" strokeWidth="7" strokeLinecap="round" /><path d="M170 40c18-18 40-12 46-6-12 14-32 16-46 6z" fill="#4c7a3b" /></svg>;
const Moon = () => <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="The moon over water"><path d="M0 0h320v240H0z" fill="#1d2747" /><circle cx="160" cy="88" r="46" fill="#f7ecd0" /><circle cx="146" cy="76" r="9" fill="#e0d2ae" /><circle cx="176" cy="102" r="12" fill="#e0d2ae" /><path d="M0 160h320v80H0z" fill="#31477c" /><path d="M126 176h68M138 194h44M146 212h28" stroke="#f7ecd0" strokeWidth="6" strokeLinecap="round" /></svg>;
const Cup = () => <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A cup of tea"><path d="M0 0h320v240H0z" fill="#e6a9a0" /><ellipse cx="156" cy="194" rx="104" ry="20" fill="#fff8ec" /><path d="M86 96h136c0 58-26 92-68 92s-68-34-68-92z" fill="#fffdf6" /><path d="M220 108c36-8 40 46-8 46" fill="none" stroke="#fffdf6" strokeWidth="13" /><ellipse cx="154" cy="97" rx="68" ry="14" fill="#a5562a" /><path d="M132 70c-10-14 10-20 0-36M166 70c-10-14 10-20 0-36" fill="none" stroke="#fffdf6" strokeWidth="6" strokeLinecap="round" /></svg>;
const album = [{ id: "sea", picture: <Sea />, label: "The first evening" }, { id: "hill", picture: <Hill />, label: "The big tree" }, { id: "town", picture: <Town />, label: "Our street" }, { id: "pear", picture: <Pear />, label: "Breakfast" }, { id: "moon", picture: <Moon />, label: "Too late to be up" }, { id: "cup", picture: <Cup />, label: "Tea, again" }];
const Printed = () => <svg viewBox="0 0 600 400" preserveAspectRatio="none" role="img" aria-label="An old map of an island"><path d="M0 0h600v400H0z" fill="#a9cdd3" /><path d="M112 206c-20-76 66-128 146-116 60 8 92-34 154-10 74 28 104 106 66 164-32 50-92 40-140 70-60 38-206 20-226-108z" fill="#eadcb2" stroke="#6b5a35" strokeWidth="2" /><path d="M236 170l26-42 28 42M272 170l22-34 24 34" fill="none" stroke="#6b5a35" strokeWidth="2" /><path d="M300 176c12 40-34 46-20 84s-8 40-8 54" fill="none" stroke="#5b97a3" strokeWidth="3" /><g fill="#4d7a4c"><circle cx="400" cy="150" r="8" /><circle cx="414" cy="162" r="8" /><circle cx="390" cy="166" r="8" /></g><g fill="#a53a26"><circle cx="418" cy="214" r="3" /><circle cx="180" cy="226" r="3" /><circle cx="300" cy="118" r="2" /></g><g fill="#3b3018" fontFamily="Georgia, serif" fontSize="9"><text x="425" y="217">Low Harbour, pop. 212</text><text x="187" y="229">Good bread here</text><text x="306" y="117">Highest point, bring a coat</text><text x="286" y="262" fontStyle="italic">River Slow</text><text x="60" y="350" fontStyle="italic">Here be small fish</text></g></svg>;
const Choosing = () => {
  const [ids, setIds] = useState(["hill"]);
  return <ContactSheet label="Pick three for the wall" pictures={album} max={3} value={ids} onValueChange={setIds} />;
};

export const darkroomDocs: Record<string, ComponentDoc> = {
  loupe: {
    importLine: from("Loupe"),
    sections: [{ id: "map", title: "Read the small print", description: "Slide the glass over the names.", code: `<Loupe picture={<img src="/map.jpg" alt="An old map of an island" />} zoom={2.5} />`, render: () => <Loupe picture={<Printed />} /> }],
    a11y: ["The glass is a button: arrow keys move it, with Shift it moves further.", "The bigger copy is hidden from screen readers, so the picture is read once."],
    props: [{ name: "picture", type: "ReactNode", description: "An <img> or an <svg> that fills its box." }, { name: "zoom", type: "number", default: "2.5", description: "How much bigger." }, { name: "size", type: "number", default: "150", description: "The glass, in pixels across." }, { name: "label", type: "string", description: "For screen readers." }],
  },
  "contact-sheet": {
    importLine: from("ContactSheet"),
    sections: [
      { id: "pick", title: "Pick three", description: "Circle one and it's yours. When you have enough, the rest wait.", code: `<ContactSheet label="Pick three for the wall" pictures={pictures} max={3} value={ids} onValueChange={setIds} />`, render: () => <Choosing /> },
      { id: "any", title: "As many as you like", code: `<ContactSheet label="Which ones are blurry?" pictures={pictures} />`, render: () => <ContactSheet label="Which ones are blurry?" pictures={album.slice(0, 3)} /> },
    ],
    a11y: ["A group of real checkboxes. Space picks one.", "The count is announced."],
    props: [pics, { name: "value / defaultValue", type: "string[]", default: "[]", description: "The ids that are circled." }, { name: "onValueChange", type: "(ids) => void", description: "After every pick." }, { name: "max", type: "number", description: "Stop after this many." }, { name: "label", type: "ReactNode", description: "What you're choosing." }, { name: "countLabel", type: "(n, max) => string", description: "The count at the top." }],
  },
  "light-table": {
    importLine: from("LightTable"),
    sections: [{ id: "slides", title: "Sort the holiday", description: "Drag the slides, and try the switch.", code: `<LightTable pictures={pictures} />`, render: () => <LightTable pictures={album} /> }],
    a11y: ["Every slide is a button you can move with the arrow keys.", "The light is a switch."],
    props: [pics, { name: "defaultOn", type: "boolean", default: "true", description: "The light at the start." }, labels],
  },
  "photo-mobile": {
    importLine: from("PhotoMobile"),
    sections: [{ id: "hang", title: "Give it a push", description: "Drag across it, or press a picture to bring it to the front.", code: `<PhotoMobile pictures={pictures} onFront={setId} />`, render: () => <PhotoMobile pictures={album} /> }],
    a11y: ["Every picture is a button. Tab to one and it comes to the front.", "It only turns when you turn it, and with reduced motion it goes straight there."],
    props: [pics, { name: "label", type: "string", description: "For the group." }, { name: "onFront", type: "(id) => void", description: "The picture that ends up in front." }],
  },
  "photo-cube": {
    importLine: from("PhotoCube"),
    sections: [{ id: "desk", title: "For the desk", description: "Drag it round, or use the arrows.", code: `<PhotoCube pictures={pictures} />`, render: () => <PhotoCube pictures={album.slice(0, 4)} /> }],
    a11y: ["Two buttons do what dragging does.", "The name of the picture in front is announced."],
    props: [pics, { name: "size", type: "number", default: "220", description: "Pixels along an edge." }, { name: "onSideChange", type: "(index) => void", description: "Which side is in front." }, labels],
  },
  "broken-pane": {
    importLine: from("BrokenPane"),
    sections: [{ id: "shop", title: "In case of emergency", description: "Three knocks and it goes.", code: `<BrokenPane sign="Break glass for cake" knocks={3}>
  <Cake />
</BrokenPane>`, render: () => <BrokenPane onBreak={() => toast("Mind your fingers")} sign={<strong className="font-display text-2xl font-extrabold tracking-[-0.03em]">Break glass for cake</strong>} className="h-64 w-full max-w-md bg-accent text-on-accent"><div className="grid size-full place-content-center justify-items-center gap-1 text-center"><strong className="font-display text-4xl font-extrabold tracking-[-0.03em] min-w-0 wrap-anywhere">CAKE20</strong><span className="text-lg min-w-0 wrap-anywhere">20% off anything with icing.</span></div></BrokenPane> }],
    a11y: ["The glass is a button. What's behind it can't be reached until it breaks.", "Break it from the keyboard and focus moves inside.", "With reduced motion the glass is simply gone."],
    props: [{ name: "children", type: "ReactNode", description: "Behind the glass." }, { name: "sign", type: "ReactNode", description: "Painted on it." }, { name: "knocks", type: "number", default: "3", description: "Knocks before it goes." }, { name: "onBreak", type: "() => void", description: "After the last knock." }, { name: "label", type: "string", description: "For screen readers." }],
  },
  candle: {
    importLine: from("Candle"),
    sections: [{ id: "wish", title: "Make a wish", description: "Press one to blow it out.", code: `<Candle left={1} />
<Candle colour="#d98a7a" left={0.55} />
<Candle defaultLit={false} left={0.2} />`, render: () => <div className="flex flex-wrap items-end justify-center gap-4"><Candle label="Tall candle" /><Candle label="Pink candle" colour="#d98a7a" left={0.55} /><Candle label="Short candle" defaultLit={false} left={0.2} /></div> }],
    a11y: ["A toggle button: pressed means it's burning.", "The flame stands still with reduced motion."],
    props: [{ name: "lit / defaultLit", type: "boolean", default: "true", description: "Burning or not." }, { name: "onLitChange", type: "(lit) => void", description: "Blown out or lit." }, { name: "left", type: "number", default: "1", description: "How much candle is left, from 1 to 0." }, { name: "colour", type: "string", description: "The wax." }, { name: "label", type: "string", default: '"Candle"', description: "For screen readers." }],
  },
  "snake-game": {
    importLine: from("SnakeGame"),
    sections: [{ id: "play", title: "While you wait", description: "Arrow keys, WASD or the buttons.", code: `<SnakeGame onEnd={(score) => save(score)} />`, render: () => <SnakeGame /> }],
    a11y: ["Nothing moves until you press Play, and it stops when you leave the tab.", "Arrow keys only steer while a game is on, so the page still scrolls.", "The score is announced."],
    props: [{ name: "size", type: "[across, down]", default: "[15, 11]", description: "Squares on the board." }, { name: "speed", type: "number", default: "190", description: "Milliseconds a step. It gets quicker as you eat." }, { name: "onEnd", type: "(score) => void", description: "After a crash." }, labels],
  },
  "jelly-text": {
    importLine: from("JellyText"),
    sections: [
      { id: "poke", title: "Poke it", description: "Run your pointer along the letters.", code: `<JellyText>Raspberry</JellyText>`, render: () => <JellyText className="font-display text-5xl font-extrabold tracking-[-0.03em] text-primary sm:text-7xl">Raspberry</JellyText>, motion: true },
      { id: "soft", title: "Not quite set", code: `<JellyText wobble={0.9}>Needs an hour</JellyText>`, render: () => <JellyText wobble={0.9} className="font-display text-4xl font-extrabold tracking-[-0.03em] min-w-0 wrap-anywhere">Needs an hour</JellyText>, motion: true },
    ],
    a11y: ["Read as whole words, not letter by letter.", "Letters keep still with reduced motion."],
    props: [{ name: "children", type: "string", description: "The words." }, { name: "wobble", type: "number", default: "0.5", description: "From 0, set hard, to 1, barely holding together." }],
  },
  "sundial-text": {
    importLine: from("SundialText"),
    sections: [{ id: "noon", title: "You're the sun", description: "Move your pointer around the words.", code: `<SundialText length={46}>Half past ten</SundialText>`, render: () => <SundialText className="font-display text-5xl font-extrabold tracking-[-0.03em] sm:text-7xl">Half past ten</SundialText>, motion: true }],
    a11y: ["It's plain text with a shadow.", "The shadow stays where it is with reduced motion, and on touch screens it points one way."],
    props: [{ name: "children", type: "ReactNode", description: "The words." }, { name: "length", type: "number", default: "46", description: "The longest shadow, in pixels." }, { name: "shade", type: "string", description: "The shadow's colour. See-through works best." }],
  },
};
