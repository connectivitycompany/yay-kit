"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@yaykit/ui";

/* Features as floors. Press a button, the doors close, and you get out somewhere else. */
const floors = [
  { n: 4, name: "Roof", title: "See the whole month", text: "Every booking on one page, with the empty Tuesdays marked so you can do something about them.", bg: "#bfe0ee", art: <><circle cx="226" cy="52" r="24" fill="#f3b61f" /><path d="M0 150h300v50H0z" fill="#7a8b99" /><path d="M30 150V96h44v54M96 150V72h54v78M176 150v-42h40v42M236 150V88h40v62" fill="#4b5a67" /></> },
  { n: 3, name: "Offices", title: "Rotas that don't fight", text: "People swap shifts themselves. You get told, not asked.", bg: "#f1ddb0", art: <><path d="M0 160h300v40H0z" fill="#b98f68" /><path d="M40 122h220v10H40zM58 132v34M242 132v34" fill="#6b4a2f" stroke="#6b4a2f" strokeWidth="7" /><rect x="96" y="76" width="66" height="44" rx="5" fill="#2b3440" /><path d="M194 122V94h22v28" fill="#c4513a" /><path d="M205 94c-14-20 0-30 0-30s14 12 0 30" fill="#4f8a62" /></> },
  { n: 2, name: "Kitchen", title: "Orders reach the right hands", text: "Food goes to the kitchen, drinks go to the bar, and nobody runs with a paper slip.", bg: "#cfe3cf", art: <><path d="M0 150h300v50H0z" fill="#8a9a86" /><path d="M70 110h92v40H70z" fill="#2b3440" /><path d="M54 118h16M162 118h16" stroke="#2b3440" strokeWidth="8" strokeLinecap="round" /><path d="M96 92c-8-12 8-16 0-30M124 92c-8-12 8-16 0-30" fill="none" stroke="#fffdf7" strokeWidth="6" strokeLinecap="round" /><circle cx="224" cy="128" r="22" fill="#c4513a" /></> },
  { n: 1, name: "Lobby", title: "Guests book in a minute", text: "Date, people, name. No account, no app and no newsletter.", bg: "#eccabb", art: <><path d="M0 156h300v44H0z" fill="#9c5a48" /><path d="M74 108h150v48H74z" fill="#6b3a2e" /><path d="M66 102h166v10H66z" fill="#e9b44c" /><path d="M138 100a14 14 0 0 1 28 0z" fill="#e9b44c" /><path d="M152 86v-6" stroke="#e9b44c" strokeWidth="5" strokeLinecap="round" /></> },
];

const ElevatorRide = () => {
  const [to, setTo] = useState(1);
  const [here, setHere] = useState(1);
  const [shut, setShut] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const go = (n: number) => {
    if (n === to) return;
    timers.current.forEach(clearTimeout);
    setTo(n);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setHere(n); return; }
    setShut(true);
    timers.current = [setTimeout(() => setHere(n), 650), setTimeout(() => setShut(false), 950)];
  };
  const f = floors.find((x) => x.n === here)!;
  return (
    <section className="overflow-hidden bg-sunken px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="m-0 mb-12 max-w-[14ch] font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Which floor, please?</h2>
        <div className="grid items-center gap-8 sm:grid-cols-[auto_minmax(0,1.1fr)] lg:grid-cols-[auto_minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
          <div role="group" aria-label="Floors" className="flex justify-center gap-3 rounded-[18px] bg-[#c9ccd0] p-3 shadow-sticker sm:flex-col">
            {floors.map((x) => <button key={x.n} type="button" aria-pressed={to === x.n} aria-label={`Floor ${x.n}, ${x.name}`} onClick={() => go(x.n)} className={cn("grid size-14 cursor-pointer place-items-center rounded-full border-4 font-display text-xl font-extrabold outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-[#1c1b1a]", to === x.n ? "border-[#e9950c] bg-[#fff3cf] text-[#1c1b1a]" : "border-[#8d949c] bg-[#eceef0] text-[#1c1b1a]")}>{x.n}</button>)}
          </div>
          <div aria-hidden="true" className="rounded-[14px] bg-[#8d949c] p-4 shadow-sticker-lift">
            <div className="mb-3 text-center font-display text-2xl font-extrabold leading-none text-[#1c1b1a] tabular-nums">{here}</div>
            <div className="relative aspect-[3/2] overflow-hidden bg-[#1c1b1a]">
              <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full" style={{ background: f.bg }}>{f.art}</svg>
              {[0, 1].map((side) => <span key={side} className={cn("absolute inset-y-0 w-[50.500%] bg-[linear-gradient(90deg,#b4b9bf,#dfe2e5_30%,#aab0b6)] transition-transform duration-600 ease-in-out motion-reduce:transition-none", side ? "right-0 border-l-2 border-[#6f767d]" : "left-0")} style={{ transform: shut ? "none" : `translateX(${side ? 100 : -100}%)` }} />)}
            </div>
          </div>
          <div aria-live="polite" className="min-h-52 sm:col-span-2 lg:col-span-1">
            <p className="m-0 text-lg text-fg-muted">{f.name}</p>
            <h3 className="m-0 mt-1 font-display text-3xl font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">{f.title}</h3>
            <p className="m-0 mt-4 max-w-[38ch] text-xl">{f.text}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ElevatorRide;
