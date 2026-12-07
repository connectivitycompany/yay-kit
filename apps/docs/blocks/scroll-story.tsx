"use client";

import { ScrollStory } from "@yaykit/ui";

const steps = [
  { title: "Upload your art", body: "Drop in a PNG, an SVG or a phone photo of a doodle." },
  { title: "Pick a finish", body: "Holo shimmer, soft matte or tough outdoor vinyl." },
  { title: "Peel and stick", body: "At your door in about three days. Laptop not included." },
];
const tones = ["bg-sky text-ink", "bg-accent text-on-accent", "bg-primary text-on-primary"];

function Laptop({ stickers }: { stickers: number }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-40 w-60 rounded-t-[22px] sm:h-52 sm:w-80 border-[6px] border-edge bg-ink shadow-sticker-lift">
        {steps.slice(0, stickers).map((_, k) => (
          <span
            key={k}
            className={`absolute grid size-16 animate-yay-pop-in sm:size-20 place-items-center rounded-full border-4 border-[#fff] font-display text-2xl font-extrabold shadow-sticker motion-reduce:animate-none ${tones[k]}`}
            style={{ left: `${14 + k * 26}%`, top: `${18 + (k % 2) * 34}%`, rotate: `${(k - 1) * 14}deg` }}
          >
            {["✦", "♥", "yay"][k]}
          </span>
        ))}
      </div>
      <div className="h-3 w-72 rounded-b-[12px] sm:w-96 border-[3px] border-t-0 border-edge bg-sunken" />
    </div>
  );
}

export default function ScrollStoryBlock() {
  return <ScrollStory className="w-full" label="How it works" steps={steps} renderVisual={(i) => <Laptop stickers={i + 1} />} />;
}
