"use client";

import { useState } from "react";
import { cn } from "@yaykit/ui";

/* A roadmap you'd fold up and keep in a boot. The route is drawn as far as you've got. */
const stops = [
  { x: 110, y: 330, when: "Done", title: "Leave the harbour", text: "Sign-in with a passkey, and a proper way to get back in when you lose your phone." },
  { x: 290, y: 190, when: "Done", title: "Cross the Swamp of Settings", text: "Forty-one options became nine. Nobody has missed the others." },
  { x: 470, y: 300, when: "Now", title: "Camp at Two Lakes", text: "Shared notebooks. We're using them ourselves and arguing about the colours." },
  { x: 650, y: 150, when: "Next", title: "Up Mount Offline", text: "Write on the train, in the tunnel, on the plane. It catches up later." },
  { x: 850, y: 270, when: "Later", title: "X marks the spot", text: "Your notes on paper: a printed book of your year, sent to your door." },
];
const legs = ["M110 330C150 240 210 200 290 190", "M290 190C380 180 390 300 470 300", "M470 300C560 300 560 160 650 150", "M650 150C760 140 770 250 850 270"];

const TreasureMap = () => {
  const [at, setAt] = useState(2);
  const s = stops[at]!;
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="m-0 max-w-[13ch] font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">We have a map. Mostly.</h2>
        <div className="mt-10 overflow-x-auto rounded-[8px] bg-[#ecd6a6] text-[#3b2a1a] shadow-sticker">
          <svg viewBox="0 0 960 420" className="block w-full min-w-[42rem]" role="group" aria-label="Roadmap">
            <path d="M240 0v420M480 0v420M720 0v420M0 210h960" stroke="#3b2a1a" strokeOpacity=".12" strokeWidth="3" /><path d="M0 0h960v420H0z" fill="none" stroke="#3b2a1a" strokeOpacity=".35" strokeWidth="14" strokeDasharray="70 3 40 5" />
            <g fill="none" stroke="#3b2a1a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity=".55"><path d="M60 90q18-14 36 0t36 0M40 118q18-14 36 0t36 0M180 372q14-12 28 0t28 0M250 256l6-22M264 258l2-26M278 256l-4-22M320 262l6-20M336 262l-2-22" /><path d="M402 366c-26-10-20-34 12-36s50 14 34 30-28 14-46 6zM520 372c-20-8-14-26 10-28s40 12 26 24-22 10-36 4z" fill="#7fb0b3" fillOpacity=".6" /><path d="M596 118l54-84 58 84M632 62l18 12 14-16M720 108l30-44 36 52" /><path d="M900 120c-6 30 0 50 4 66M902 120c-24-16-40-10-46 2M902 120c-8-26-26-30-38-26M902 120c14-24 34-22 40-12M902 120c22-6 34 6 36 18" /></g>
            {legs.map((d, i) => <path key={d} d={d} fill="none" stroke={i < 2 ? "#a3322a" : "#3b2a1a"} strokeOpacity={i < 2 ? 1 : 0.55} strokeWidth="6" strokeDasharray="16 13" strokeLinecap="round" />)}
            {stops.map((p, i) => (
              <g key={p.title} role="button" tabIndex={0} aria-pressed={i === at} aria-label={`${p.title}, ${p.when.toLowerCase()}`} onClick={() => setAt(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setAt(i); } }} className="group cursor-pointer outline-none">
                <circle cx={p.x} cy={p.y} r="34" className={cn("transition-[fill] duration-300", i === at ? "fill-[#a3322a]" : "fill-[#f8ebc8] group-hover:fill-white")} stroke="#3b2a1a" strokeWidth="4" /><circle cx={p.x} cy={p.y} r="42" fill="none" stroke="#3b2a1a" strokeWidth="3" strokeDasharray="8 6" className="opacity-0 group-focus-visible:opacity-100" />
                {i === 4 ? <path d={`M${p.x - 13} ${p.y - 13}l26 26M${p.x + 13} ${p.y - 13}l-26 26`} className={cn("transition-[stroke] duration-300", i === at ? "stroke-white" : "stroke-[#a3322a]")} strokeWidth="9" strokeLinecap="round" /> : <text x={p.x} y={p.y + 9} textAnchor="middle" className={cn("font-display text-[27px] font-extrabold transition-[fill] duration-300", i === at ? "fill-white" : "fill-[#3b2a1a]")}>{i + 1}</text>}
                <text x={p.x} y={p.y + 66} textAnchor="middle" className="fill-[#3b2a1a] text-[22px] font-bold" stroke="#ecd6a6" strokeWidth="8" strokeLinejoin="round" paintOrder="stroke">{p.when}</text>
              </g>
            ))}
          </svg>
        </div>
        <div aria-live="polite" className="mt-7 grid min-h-28 gap-x-12 gap-y-2 md:grid-cols-2"><h3 className="m-0 font-display text-3xl font-extrabold leading-tight tracking-[-0.03em]">{s.title}</h3><p className="m-0 max-w-[42ch] text-xl">{s.text}</p></div>
      </div>
    </section>
  );
};

export default TreasureMap;
