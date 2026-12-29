"use client";

import { useRef, useState } from "react";
import { cn } from "@yaykit/ui";

/* The team in photo-booth strips. Press a strip and they do it again, worse. Put real photos in place of the drawings. */
const team = [
  { name: "Ines", job: "Bakes the numbers", skin: "#e8b48c", hair: "#5b2f1c", style: 0, back: "#c8402e" },
  { name: "Tobi", job: "Fixes what Ines breaks", skin: "#8a5a3c", hair: "#1d1a1a", style: 1, back: "#2f8f9b" },
  { name: "Marit", job: "Answers the phone, nicely", skin: "#f3cdb0", hair: "#e0a83f", style: 2, back: "#3b4f86" },
  { name: "Sami", job: "Draws everything, including this", skin: "#c98d62", hair: "#2a1d16", style: 3, back: "#e0a030" },
];
const mouths = ["M38 66q12 12 24 0", "M42 68a8 8 0 1 0 16 0a8 8 0 1 0-16 0", "M38 70q12-10 24 0", "M40 66h20v6q-10 10-20 0z", "M44 68h14", "M38 66q12 6 24-4"];
const eyes = ["dot", "wide", "wink", "shut", "side"];

const Face = ({ who, mood }: { who: (typeof team)[number]; mood: number }) => {
  const e = eyes[mood % 5]!, tilt = [-7, 4, 0, 11, -3, 7, -12][mood % 7];
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="block w-full" style={{ background: who.back }}>
      <path d="M20 0l-8 100M44 0l-2 100M68 0l3 100M90 0l6 100" stroke="#000" strokeOpacity=".12" strokeWidth="7" />
      <g transform={`rotate(${tilt} 50 92)`}>
        <path d="M18 104c2-20 16-26 32-26s30 6 32 26z" fill="#fff6e3" />
        {who.style === 0 ? <path d="M22 50c-4-30 14-40 28-40s34 8 30 42c-2 20 2 26 4 32H16c4-8 8-16 6-34z" fill={who.hair} /> : who.style === 3 ? <circle cx="50" cy="14" r="11" fill={who.hair} /> : null}
        <path d="M43 74h14v12H43z" fill={who.skin} /><path d="M28 46c0-18 8-28 22-28s22 10 22 28-8 34-22 34-22-16-22-34z" fill={who.skin} />
        {who.style === 0 ? <path d="M28 46c2-16 14-22 44 0 2-22-6-32-22-32S26 24 28 46z" fill={who.hair} /> : who.style === 1 ? <path d="M27 40c-2-20 8-28 23-28s25 8 23 28c-4-10-8-12-23-12s-19 2-23 12z" fill={who.hair} /> : who.style === 2 ? <path d="M24 58c-6-34 8-46 26-46s32 12 26 46c-4-4-6-14-6-24-12 2-28-2-34-8-2 12-6 26-12 32z" fill={who.hair} /> : <path d="M28 42c0-16 8-24 22-24s22 8 22 24c-6-10-14-14-22-14s-16 4-22 14zM30 58c4 24 36 24 40 0 2 20-6 26-20 26S28 78 30 58z" fill={who.hair} />}
        <g fill="#1d1a1a" stroke="#1d1a1a" strokeWidth="3" strokeLinecap="round">{[40, 60].map((x, i) => (e === "shut" || (e === "wink" && i) ? <path key={x} d={`M${x - 5} 49q5 4 10 0`} fill="none" /> : <g key={x}>{e === "wide" || e === "side" ? <circle cx={x} cy="48" r="6" fill="#fff" strokeWidth="1.500" /> : null}<circle cx={x + (e === "side" ? 3 : 0)} cy="48" r="2" /></g>))}</g>
        <path d={mouths[mood % 6]} fill={mood % 6 === 1 || mood % 6 === 3 ? "#7d1f1f" : "none"} stroke="#1d1a1a" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
};

const PhotoBooth = () => {
  const [round, setRound] = useState([0, 1, 2, 3]);
  const flash = useRef<(HTMLSpanElement | null)[]>([]);
  const again = (i: number) => {
    setRound(round.map((r, k) => (k === i ? r + 4 : r)));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) flash.current[i]?.animate({ opacity: [0.95, 0] }, { duration: 650, easing: "ease-out" });
  };
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6"><h2 className="m-0 max-w-[12ch] font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Four of us, one booth</h2><p className="m-0 max-w-[30ch] text-xl text-fg-muted">Two euros a strip. Press one if you think they can do better.</p></div>
        <ul className="m-0 mt-12 grid list-none grid-cols-2 gap-x-5 gap-y-10 p-0 lg:grid-cols-4 lg:gap-x-10">
          {team.map((who, i) => (
            <li key={who.name} className={cn("flex flex-col items-center", i % 2 && "lg:mt-12")}>
              <button type="button" aria-label={`Take ${who.name}'s photos again`} onClick={() => again(i)} className="relative w-full max-w-36 sm:max-w-44 cursor-pointer rounded-[3px] bg-[#fffdf8] p-2.5 pb-7 shadow-[0_3px_10px_-2px_rgb(0_0_0/0.35)] outline-none transition-shadow duration-300 hover:shadow-[0_8px_20px_-6px_rgb(0_0_0/0.5)] focus-visible:outline-3 focus-visible:outline-offset-5 focus-visible:outline-dashed focus-visible:outline-focus" style={{ rotate: `${[-2.500, 1.500, -1, 2.500][i]}deg` }}>
                <span className="flex flex-col gap-2">{[0, 1, 2].map((f) => <Face key={f} who={who} mood={(round[i]! + f) * 3 + i} />)}</span><span ref={(el) => { flash.current[i] = el; }} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-white opacity-0" />
              </button>
              <h3 className="m-0 mt-6 font-display text-2xl font-extrabold">{who.name}</h3><p className="m-0 max-w-[20ch] text-center text-lg text-fg-muted">{who.job}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default PhotoBooth;
