"use client";

import { useState } from "react";
import { cn } from "@yaykit/ui";

/* A programme set like a festival poster. Press the names you want to see and they end up on your plan. */
const days = [
  { id: "fri", name: "Friday", rows: [[{ n: "The Long Goodbyes", t: "22:00", w: "Main tent" }], [{ n: "Mina Orlo", t: "20:30", w: "Barn" }, { n: "Paper Tigers", t: "19:00", w: "Main tent" }], [{ n: "Night Bus", t: "18:00", w: "Barn" }, { n: "Soft Launch", t: "17:15", w: "Orchard" }, { n: "Ada & the Lakes", t: "16:30", w: "Orchard" }]] },
  { id: "sat", name: "Saturday", rows: [[{ n: "Copper Moon", t: "22:30", w: "Main tent" }], [{ n: "Hotel Weather", t: "21:00", w: "Main tent" }, { n: "Juno Park", t: "19:45", w: "Barn" }], [{ n: "Left Hand Drive", t: "18:15", w: "Barn" }, { n: "The Aunts", t: "17:00", w: "Orchard" }, { n: "Slow Cooker", t: "15:30", w: "Orchard" }, { n: "Milk Run", t: "14:00", w: "Orchard" }]] },
  { id: "sun", name: "Sunday", rows: [[{ n: "Everyone's Mum", t: "19:00", w: "Main tent" }], [{ n: "Tall Grass", t: "17:30", w: "Barn" }, { n: "Quiet Car", t: "16:00", w: "Main tent" }], [{ n: "Two Dogs", t: "14:30", w: "Orchard" }, { n: "Breakfast Choir", t: "11:00", w: "Orchard" }]] },
];
const all = days.flatMap((d) => d.rows.flat().map((a) => ({ ...a, day: d.name })));

const FestivalLineup = () => {
  const [day, setDay] = useState("fri");
  const [plan, setPlan] = useState<string[]>([]);
  const now = days.find((d) => d.id === day)!, mine = all.filter((a) => plan.includes(a.n)).sort((a, b) => days.findIndex((d) => d.name === a.day) - days.findIndex((d) => d.name === b.day) || a.t.localeCompare(b.t));
  return (
    <section className="overflow-hidden bg-[#f3c33c] px-5 py-16 text-[#2a1536] sm:px-12 lg:py-24">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="m-0 font-display text-2xl font-extrabold">Hay Bale Weekend, 11 to 13 July</h2>
        <div role="group" aria-label="Day" className="mt-6 inline-flex rounded-pill bg-[#2a1536] p-1.5">{days.map((d) => <button key={d.id} type="button" aria-pressed={d.id === day} onClick={() => setDay(d.id)} className={cn("min-h-11 cursor-pointer rounded-pill px-3.5 text-base font-bold outline-none transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-dashed focus-visible:outline-[#2a1536] sm:px-8 sm:text-lg", d.id === day ? "bg-[#f3c33c] text-[#2a1536]" : "text-[#ffeebb] hover:bg-white/15")}>{d.name}</button>)}</div>
        <div key={day} className="mt-10 flex min-h-[24rem] animate-yay-fade-in flex-col justify-center gap-4 motion-reduce:animate-none">
          {now.rows.map((row, r) => (
            <ul key={r} className="m-0 flex list-none flex-wrap items-center justify-center gap-x-6 gap-y-2 p-0">
              {row.map((a) => { const on = plan.includes(a.n); return <li key={a.n}><button type="button" aria-pressed={on} aria-label={`${a.n}, ${a.t}, ${a.w}`} onClick={() => setPlan(on ? plan.filter((x) => x !== a.n) : [...plan, a.n])} className={cn("cursor-pointer rounded-[10px] px-3 py-1 font-display font-extrabold leading-[1.02] tracking-[-0.045em] outline-none transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-[#2a1536]", ["text-[clamp(2.75rem,9.500vw,7.5rem)]", "text-[clamp(1.75rem,5vw,3.75rem)]", "text-[clamp(1.25rem,2.6vw,2rem)]"][r], on ? "bg-[#c8285a] text-white" : "hover:bg-[#2a1536]/10")}>{a.n}</button></li>; })}
            </ul>
          ))}
        </div>
        <div className="mt-10 border-t-4 border-[#2a1536] pt-6 text-start"><h3 className="m-0 font-display text-2xl font-extrabold">Your plan</h3>
          <ul aria-live="polite" className="m-0 mt-3 min-h-24 list-none columns-1 gap-10 p-0 text-lg sm:columns-2 lg:columns-3">{mine.length ? mine.map((a) => <li key={a.n} className="flex break-inside-avoid gap-3 py-1"><span className="w-28 shrink-0 tabular-nums">{a.day.slice(0, 3)} {a.t}</span><span><strong>{a.n}</strong>, {a.w}</span></li>) : <li>Nothing yet. Press a name on the poster.</li>}</ul>
        </div>
      </div>
    </section>
  );
};

export default FestivalLineup;
