"use client";

import { useRef, useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* Your work on a gallery wall, with the lamp on whichever piece people stand in front of. Swap the drawings for photos. */
const works = [
  { title: "Bread for Two", year: "2026", by: "Identity for a bakery, ink on flour sacks", note: "They asked for a logo. We gave them a stamp, and now the bags print themselves.", w: "w-60 sm:w-64", ratio: "4 / 5", art: <><path d="M0 0h200v250H0z" fill="#e9c46a" /><path d="M40 150c0-60 30-84 60-84s60 24 60 84z" fill="#8a4b2a" /><path d="M70 100l14 22M94 88l14 28M120 96l10 24" stroke="#e9c46a" strokeWidth="6" strokeLinecap="round" /><path d="M0 178h200v72H0z" fill="#264653" /></> },
  { title: "Ferry, Late", year: "2025", by: "Timetable app, pixels on glass", note: "One question on the first screen: will I make it? The answer is yes or run.", w: "w-72 sm:w-80", ratio: "4 / 3", art: <><path d="M0 0h400v300H0z" fill="#f4a259" /><circle cx="292" cy="112" r="44" fill="#fff1c9" /><path d="M0 190h400v110H0z" fill="#22577a" /><path d="M70 176h210l-26 40H96z" fill="#f8f4e8" /><path d="M118 176v-34h96v34M150 142v-26h22v26" fill="#bc4b51" /><path d="M40 244h80M170 262h110M300 238h60" stroke="#f4a259" strokeWidth="6" strokeLinecap="round" /></> },
  { title: "Portrait of a Queue", year: "2025", by: "Ticket shop, mixed media", note: "Four thousand people waited eleven minutes. Nobody wrote to complain.", w: "w-56", ratio: "1 / 1", art: <><path d="M0 0h240v240H0z" fill="#d8e2dc" />{[0, 1, 2, 3, 4].map((i) => <g key={i} fill={["#bc4b51", "#22577a", "#e9c46a", "#5b8e7d", "#8a4b2a"][i]}><circle cx={36 + i * 42} cy={110 + (i % 2) * 14} r="15" /><path d={`M${18 + i * 42} 240v-76a18 18 0 0 1 36 0v76z`} /></g>)}</> },
  { title: "Untitled (Invoice)", year: "2024", by: "Accounting tool, on paper", note: "The client's favourite. It hangs in their kitchen, and it's paid.", w: "w-56", ratio: "3 / 4", art: <><path d="M0 0h180v240H0z" fill="#5b8e7d" /><path d="M36 32h108v176l-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9z" fill="#f8f4e8" /><path d="M54 66h72M54 90h48M54 114h60M54 150h72" stroke="#264653" strokeWidth="7" strokeLinecap="round" /></> },
];

const MuseumWall = () => {
  const [at, setAt] = useState(0);
  const rail = useRef<HTMLUListElement>(null);
  const go = (i: number) => {
    setAt(i);
    const el = rail.current, item = el?.children[i] as HTMLElement | undefined;
    if (el && item) el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const w = works[at]!;
  return (
    <section className="overflow-hidden bg-canvas pt-20 text-fg lg:pt-28">
      <div className="px-5 sm:px-12"><h2 className="mx-auto my-0 max-w-6xl font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Please stand close</h2></div>
      <ul ref={rail} className="relative m-0 flex list-none items-center gap-10 overflow-x-auto px-5 py-16 [scrollbar-width:none] sm:gap-10 sm:px-12 [justify-content:safe_center]">
        {works.map((x, i) => (
          <li key={x.title} className="relative shrink-0">
            <span aria-hidden="true" className={cn("absolute -inset-x-16 -bottom-16 -top-16 -z-0 bg-[radial-gradient(ellipse_at_50%_30%,rgb(255_214_120/0.42),transparent_66%)] transition-opacity duration-500 motion-reduce:transition-none", at === i ? "opacity-100" : "opacity-0")} />
            <button type="button" aria-pressed={at === i} aria-label={`${x.title}, ${x.year}`} onClick={() => go(i)} className={cn("relative block bg-[#fffdf7] p-4 shadow-[0_0_0_7px_#2b2623,0_18px_30px_-8px_rgb(0_0_0/0.45)] outline-none focus-visible:outline-3 focus-visible:outline-offset-12 focus-visible:outline-dashed focus-visible:outline-focus sm:p-7", x.w)}>
              <svg aria-hidden="true" viewBox={`0 0 ${{ "4 / 5": "200 250", "4 / 3": "400 300", "1 / 1": "240 240", "3 / 4": "180 240" }[x.ratio]}`} className="block w-full">{x.art}</svg>
            </button>
          </li>
        ))}
      </ul>
      <div className="border-t-8 border-[#8b6a4c] bg-[#b98f68] px-5 py-10 text-[#1f1712] sm:px-12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8">
          <div aria-live="polite" className="max-w-xl bg-[#fffdf7] px-6 py-5 shadow-[0_2px_0_rgb(0_0_0/0.25)]">
            <p className="m-0 text-xl"><strong className="font-display font-extrabold">{w.title}</strong>, {w.year}</p>
            <p className="m-0 text-[#5c5049]">{w.by}</p>
            <p className="m-0 mt-3 text-lg">{w.note}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="paper" onClick={() => go((at + works.length - 1) % works.length)}>Step back</Button>
            <Button variant="paper" onClick={() => go((at + 1) % works.length)}>Walk on</Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MuseumWall;
