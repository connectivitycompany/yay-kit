"use client";

import { useState } from "react";
import { cn } from "@yaykit/ui";

/* Questions in an egg carton. Crack one for the answer. */
const eggs = [
  { q: "Can I cancel?", a: "Any day, with one button. We'll be sad for an afternoon.", shell: "#f4e3cf" },
  { q: "Is there a free trial?", a: "Three weeks, and we don't ask for a card.", shell: "#dba57a" },
  { q: "Who owns my recipes?", a: "You do. Download them all whenever you like.", shell: "#bcd6cf" },
  { q: "Does it work on my old tablet?", a: "If it opens a web page, yes. Flour on the screen is fine too.", shell: "#dba57a" },
  { q: "Do you do discounts?", a: "Schools and charities pay half. Write to us and that's it.", shell: "#f4e3cf" },
  { q: "What if I get stuck?", a: "A person replies, usually within the hour, always with a name.", shell: "#c98f62" },
];
const top = "M20 62C20 34 40 8 60 8s40 26 40 54l-11 9-10-10-10 10-9-10-9 10-10-10-10 10z";
const bottom = "M20 62l11 9 10-10 10 10 9-10 9 10 10-10 10 10 11-9c0 32-18 50-40 50S20 94 20 62z";

const EggCarton = () => {
  const [open, setOpen] = useState<number[]>([0]);
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="m-0 max-w-[13ch] font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Crack one open</h2>
        <ul className="m-0 mt-12 grid list-none gap-x-5 gap-y-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {eggs.map((e, i) => {
            const on = open.includes(i);
            return (
              <li key={e.q}>
                <button type="button" aria-expanded={on} aria-controls={`egg-${i}`} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])} className="flex w-full cursor-pointer flex-col items-center rounded-[18px] border-0 bg-transparent p-0 text-center text-fg outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-dashed focus-visible:outline-focus">
                  <svg aria-hidden="true" viewBox="-60 -22 240 158" className="w-full max-w-80">
                    <path d={bottom} fill={e.shell} />
                    {on ? <path d="M26 66l5 5 10-10 10 10 9-10 9 10 10-10 10 10 5-5c-3 10-15 17-34 17s-31-7-34-17z" fill="#f3b61f" /> : null}
                    <g className="transition-transform duration-500 ease-pop motion-reduce:transition-none" style={{ transform: on ? "translate(26px,-14px) rotate(24deg)" : "none", transformOrigin: "100px 62px" }}><path d={top} fill={e.shell} /><path d="M37 44c3-12 9-20 15-23" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="6" strokeLinecap="round" /></g>
                    <path d="M-56 84c8 0 12 6 20 6s12-12 26-12h14c10 0 12 8 20 8h72c8 0 10-8 20-8h14c14 0 18 12 26 12s12-6 20-6l-10 48H-46z" fill="#8d9a94" /><path d="M-46 132H166" stroke="#75827c" strokeWidth="5" />
                  </svg>
                  <span className="mt-3 font-display text-xl font-extrabold leading-tight">{e.q}</span>
                </button>
                <div id={`egg-${i}`} className={cn("px-3 pt-3 sm:min-h-26", !on && "max-sm:hidden")}>
                  <p className={cn("m-0 mx-auto max-w-[32ch] text-center text-lg text-fg-muted transition-opacity duration-300 motion-reduce:transition-none", on ? "opacity-100" : "invisible opacity-0")}>{e.a}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default EggCarton;
