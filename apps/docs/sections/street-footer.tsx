"use client";

import { useEffect, useState } from "react";
import { cn } from "@yaykit/ui";

/* A footer that's a street. The links are shop signs, and the lamps come on in the evening. */
const houses = [
  { sign: "Shop", href: "#shop", wall: "#d8694a", roof: "h-14", tall: "h-56", windows: 4, line: "Mugs, tins and tea" },
  { sign: "Journal", href: "#journal", wall: "#4f7f8c", roof: "h-8", tall: "h-72", windows: 6, line: "What we wrote down" },
  { sign: "Visit", href: "#visit", wall: "#d9a441", roof: "h-20", tall: "h-48", windows: 2, line: "Open Tuesday to Saturday" },
  { sign: "Help", href: "#help", wall: "#6c7f4c", roof: "h-10", tall: "h-64", windows: 6, line: "A person, usually Ruth" },
  { sign: "Jobs", href: "#jobs", wall: "#8a5a83", roof: "h-16", tall: "h-52", windows: 4, line: "One room is free" },
];

const StreetFooter = () => {
  const [night, setNight] = useState(false);
  useEffect(() => { const h = new Date().getHours(); setNight(h < 7 || h >= 18); }, []);
  return (
    <footer className={cn("overflow-hidden pt-16 transition-colors duration-700", night ? "bg-[#1b2140] text-white" : "bg-[#cfe6ee] text-[#17212b]")}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-6 px-5 sm:px-12">
        <p className="m-0 max-w-[14em] font-display text-[clamp(2rem,4.5vw,3.25rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance">{night ? "Everyone's in. Come by tomorrow." : "You know where we live now"}</p>
        <button type="button" aria-pressed={night} onClick={() => setNight(!night)} className="grid size-16 place-items-center rounded-full outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-current">
          <span className="sr-only">Night</span>
          <svg aria-hidden="true" viewBox="0 0 48 48" className="size-14">{night ? <path d="M32 6a19 19 0 1 0 10 28A17 17 0 0 1 32 6Z" fill="#f4efdc" /> : <circle cx="24" cy="24" r="19" fill="#ffc93f" />}</svg>
        </button>
      </div>
      <nav aria-label="Footer" className="mt-10">
        <ul className="m-0 flex list-none snap-x items-end overflow-x-auto p-0 px-5 pt-2 lg:justify-center">
          {houses.map((h) => (
            <li key={h.sign} className="w-44 shrink-0 snap-start sm:w-52">
              <a href={h.href} className="group flex flex-col outline-none">
                <span aria-hidden="true" className={cn("bg-[#3a2b2f] [clip-path:polygon(50%_0,100%_100%,0_100%)]", h.roof)} />
                <span className={cn("flex flex-col justify-between", h.tall)} style={{ background: h.wall }}>
                  <span aria-hidden="true" className="grid grid-cols-2 justify-items-center gap-y-4 px-5 pt-6">
                    {Array.from({ length: h.windows }, (_, i) => <span key={i} className={cn("h-9 w-8 rounded-t-full border-[3px] border-[#3a2b2f] transition-colors duration-700", night && (i + h.sign.length) % 3 ? "bg-[#ffd976]" : night ? "bg-[#2b2f4a]" : "bg-[#e6f4f7]")} />)}
                  </span>
                  <span className="flex flex-col items-center gap-0.5 border-t-4 border-[#3a2b2f] bg-[#fff8ea] px-2 py-3 text-center text-[#231a1c] group-hover:bg-[#ffd976] group-focus-visible:outline-3 group-focus-visible:-outline-offset-4 group-focus-visible:outline-dashed group-focus-visible:outline-[#231a1c] transition-colors">
                    <strong className="font-display text-2xl font-extrabold leading-none">{h.sign}</strong><span className="text-sm">{h.line}</span>
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <p className="m-0 bg-[#3a2b2f] px-5 py-5 text-center text-[#fff8ea]">Number 14, Kettle Lane. Mind the step.</p>
    </footer>
  );
};

export default StreetFooter;
