"use client";

import { useState } from "react";
import { cn } from "@yaykit/ui";

/* A changelog written up like a ship's log. The chart on the left fills in as you read back. */
const entries = [
  { day: "12 March", version: "4.2", wind: "Fair", title: "Exports got quick", list: ["A year of invoices leaves in four seconds. It was a minute and a half.", "You can close the tab while it works."] },
  { day: "27 February", version: "4.1", wind: "Choppy", title: "We broke, then mended, reminders", list: ["Some went out twice on the 24th. Sorry about that.", "They now check with each other before leaving."] },
  { day: "9 February", version: "4.0", wind: "Strong", title: "A new home page", list: ["What's late is on top. What's paid is out of the way.", "The old one is in settings until June."] },
  { day: "18 January", version: "3.9", wind: "Calm", title: "Small repairs", list: ["Dates follow your country everywhere.", "The search box remembers its last five words."] },
];
const stops = [[212, 40], [96, 122], [196, 214], [70, 300]] as const;

const CaptainsLog = () => {
  const [at, setAt] = useState(0);
  const e = entries[at]!;
  return (
    <section className="overflow-hidden bg-[#17333d] px-5 py-20 text-[#f4ead2] sm:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="m-0 max-w-[14ch] font-display text-[clamp(2.25rem,6vw,4.500rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Where we&apos;ve been lately</h2>
        <div className="mt-10 grid overflow-hidden rounded-[10px] text-[#23201d] shadow-[0_24px_40px_-24px_rgb(0_0_0/0.8)] md:grid-cols-2">
          <div className="relative bg-[#bcd9d6] p-4">
            <svg viewBox="0 0 300 340" className="block w-full" role="group" aria-label="Releases">
              <path d="M0 68h300M0 136h300M0 204h300M0 272h300M75 0v340M150 0v340M225 0v340" stroke="#17333d" strokeOpacity=".14" /><path d="M-10 0h70c10 34-22 46-14 84s-30 60-56 50zM310 210c-46-6-60 24-46 56s-14 60 6 84h50z" fill="#efe0b4" stroke="#17333d" strokeOpacity=".4" strokeWidth="2" />
              <path d="M212 40C150 50 100 70 96 122s90 40 100 92S90 250 70 300" fill="none" stroke="#17333d" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
              {entries.map((x, i) => <g key={x.version} role="button" tabIndex={0} aria-pressed={i === at} aria-label={`Version ${x.version}, ${x.day}`} onClick={() => setAt(i)} onKeyDown={(k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); setAt(i); } }} className="group cursor-pointer outline-none"><circle cx={stops[i]![0]} cy={stops[i]![1]} r="24" className={cn("transition-[fill] duration-300 group-hover:fill-[#fffaf0]", i === at ? "fill-[#fffaf0]" : "fill-[#d9ebe6]")} stroke="#17333d" strokeWidth="2.500" /><circle cx={stops[i]![0]} cy={stops[i]![1]} r="29" fill="none" stroke="#17333d" strokeWidth="2.500" strokeDasharray="5 4" className="opacity-0 group-focus-visible:opacity-100" /><text x={stops[i]![0]} y={stops[i]![1] + 6} textAnchor="middle" className="fill-[#17333d] font-display text-[17px] font-extrabold">{x.version}</text></g>)}
              <g className="transition-[translate] duration-700 ease-in-out motion-reduce:transition-none" style={{ translate: `${stops[at]![0] + 30}px ${stops[at]![1] - 26}px` }} aria-hidden="true"><path d="M0 22h36l-8 12H8z" fill="#c8402e" /><path d="M17 20V0l16 16zM14 20V6L3 18z" fill="#fffaf0" stroke="#17333d" strokeWidth="1.500" /></g>
            </svg>
          </div>
          <div className="flex flex-col justify-between bg-[#fffaf0] bg-[repeating-linear-gradient(transparent_0_31px,#c9dbe2_31px_32px)] bg-size-[100%_32px] [background-position:0_23px] p-[28px] sm:[background-position:0_31px] sm:p-[36px]">
            <div key={at} aria-live="polite" className="min-h-[256px] animate-yay-fade-in leading-[32px] motion-reduce:animate-none">
              <p className="m-0 flex justify-between text-lg"><span>{e.day}</span><span>Wind: {e.wind.toLowerCase()}</span></p>
              <h3 className="m-0 mt-[32px] font-display text-[28px] font-extrabold leading-[32px] tracking-[-0.03em]">{e.title}</h3>
              <ul className="m-0 mt-[32px] list-none p-0 text-lg">{e.list.map((l) => <li key={l} className="mb-[32px]">{l}</li>)}</ul>
            </div>
            <div className="flex justify-between gap-3 text-lg font-bold">{[[1, "Earlier"], [-1, "Later"]].map(([d, name]) => <button key={name} type="button" aria-disabled={!entries[at + Number(d)] || undefined} onClick={() => entries[at + Number(d)] && setAt(at + Number(d))} className="min-h-11 cursor-pointer rounded-[8px] px-2 underline decoration-2 underline-offset-4 outline-none transition-colors hover:text-[#a3322a] focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-[#23201d] aria-disabled:cursor-default aria-disabled:no-underline aria-disabled:opacity-60 aria-disabled:hover:text-inherit">{name}</button>)}</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CaptainsLog;
