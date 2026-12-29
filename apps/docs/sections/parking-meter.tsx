"use client";

import { useState } from "react";
import { Button } from "@yaykit/ui";

/* Pay as you go, explained by a parking meter: put coins in, get time. */
const coins = [{ cents: 50, bg: "#e2ab35", ink: "#4d3405" }, { cents: 100, bg: "#c9ced4", ink: "#1c1b1a" }, { cents: 200, bg: "#d79a62", ink: "#3a1f0c" }];
const perHour = 200;

const ParkingMeter = () => {
  const [paid, setPaid] = useState(200);
  const mins = Math.round((paid / perHour) * 60), h = Math.floor(mins / 60), m = mins % 60, top = 1600;
  const angle = -78 + Math.min(1, paid / top) * 156;
  const time = [h && `${h} ${h === 1 ? "hour" : "hours"}`, m && `${m} minutes`].filter(Boolean).join(" ") || "No time yet";
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1fr_1.1fr] lg:gap-20">
        <svg aria-hidden="true" viewBox="0 0 300 440" className="mx-auto w-full max-w-72">
          <path d="M134 300h32v140h-32z" fill="#6f767d" /><path d="M96 430h108v10H96z" fill="#4b5157" />
          <path d="M50 150a100 100 0 0 1 200 0v100c0 34-22 56-56 56h-88c-34 0-56-22-56-56z" fill="var(--yay-color-primary)" />
          <path d="M72 158a78 78 0 0 1 156 0v14H72z" fill="#fffdf7" />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d="M150 92v12" stroke="#1c1b1a" strokeWidth="4" strokeLinecap="round" transform={`rotate(${-78 + i * 19.5} 150 164)`} />)}
          <g style={{ rotate: `${angle}deg`, transformOrigin: "150px 164px" }} className="transition-[rotate] duration-600 ease-pop motion-reduce:transition-none"><path d="M150 164V104" stroke="#c4331f" strokeWidth="6" strokeLinecap="round" /></g>
          <circle cx="150" cy="164" r="9" fill="#1c1b1a" />
          <rect x="112" y="200" width="76" height="46" rx="10" fill="#1c1b1a" /><path d="M150 210v26" stroke="#8d949c" strokeWidth="6" strokeLinecap="round" /><rect x="116" y="262" width="68" height="20" rx="6" fill="#1c1b1a" opacity=".35" />
        </svg>
        <div className="flex flex-col items-start gap-7">
          <h2 className="m-0 max-w-[12ch] font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Only pay while you&apos;re parked</h2>
          <p className="m-0 max-w-[40ch] text-xl text-fg-muted">€2 for an hour of our time. No plan and nothing to cancel. When it runs out, it runs out.</p>
          <div role="group" aria-label="Put coins in" className="flex items-center gap-4">
            {coins.map((c) => <button key={c.cents} type="button" aria-label={`Add ${c.cents < 100 ? "50 cents" : `${c.cents / 100} euros`}`} aria-disabled={paid >= top || undefined} onClick={() => setPaid(Math.min(top, paid + c.cents))} className="grid size-19 cursor-pointer place-items-center rounded-full border-4 border-dotted font-display text-xl font-extrabold shadow-sticker outline-none active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-dashed focus-visible:outline-focus aria-disabled:opacity-50" style={{ background: c.bg, color: c.ink, borderColor: `${c.ink}66` }}>{c.cents < 100 ? "50c" : `€${c.cents / 100}`}</button>)}
          </div>
          <p role="status" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em] tabular-nums">{time}<span className="block text-xl font-bold tracking-normal text-fg-muted">for €{(paid / 100).toFixed(2)}</span></p>
          <div className="flex flex-wrap gap-3"><Button size="lg" asChild><a href="#start">Start the clock</a></Button><Button size="lg" variant="paper" onClick={() => setPaid(0)}>Coins back</Button></div>
        </div>
      </div>
    </section>
  );
};

export default ParkingMeter;
