"use client";

import { useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* For an app you carry around: a phone in a shirt pocket. Take it out to see the screen. */
const ShirtPocket = () => {
  const [out, setOut] = useState(false);
  return (
    <section className="overflow-hidden bg-[#f1e7d6] text-[#1f2d3d]">
      <div className="mx-auto grid max-w-6xl items-center gap-x-12 px-5 pt-16 sm:px-12 lg:grid-cols-[1fr_30rem] lg:pt-0">
        <div className="lg:py-28">
          <h2 className="m-0 max-w-[11ch] font-display text-[clamp(2.5rem,7vw,5.25rem)] font-extrabold leading-[0.93] tracking-[-0.05em]">The bus times, in your pocket</h2>
          <p className="m-0 mt-5 max-w-[34ch] text-xl">Works without a signal. Knows the 14 is always four minutes late.</p>
          <div className="mt-7 flex flex-wrap gap-3"><Button size="lg" asChild className="bg-[#1f2d3d] text-white hover:bg-[#3a4d63]"><a href="#ios">Get it for iPhone</a></Button><Button size="lg" asChild className="bg-[#1f2d3d] text-white hover:bg-[#3a4d63]"><a href="#android">Get it for Android</a></Button></div>
        </div>
        <div className="relative mx-auto mt-10 h-[34rem] w-full max-w-[30rem] overflow-hidden lg:mt-0 lg:h-[42rem]">
          <svg aria-hidden="true" viewBox="0 0 480 640" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 size-full"><path d="M0 190C70 120 150 100 220 60l40 0c70 40 150 60 220 130v450H0z" fill="#3f74b5" /><path d="M220 60l-34-34 24-22 30 40 30-40 24 22-34 34-20 34z" fill="#315f98" /><path d="M240 92v548" stroke="#2a5488" strokeWidth="4" /><g fill="#f1e7d6"><circle cx="240" cy="160" r="7" /><circle cx="240" cy="280" r="7" /><circle cx="240" cy="560" r="7" /></g><path d="M60 0v640M120 0v640M180 0v640M300 0v640M360 0v640M420 0v640" stroke="#fff" strokeOpacity=".09" strokeWidth="12" className="[clip-path:inset(170px_0_0_0)]" /></svg>
          <div className="absolute inset-x-0 top-0 h-[81%] overflow-hidden"><div className={cn("absolute left-1/2 top-[42%] w-[13.5rem] -translate-x-1/2 transition-[translate,rotate] duration-700 ease-settle motion-reduce:transition-none", out ? "-translate-y-[34%] rotate-0" : "translate-y-[2%] rotate-[-5deg]")}>
            <div className="h-[27rem] rounded-[30px] border-[7px] border-[#15120f] bg-[#fffdf7] p-4 pt-6 shadow-[0_16px_24px_-10px_rgb(0_0_0/0.6)]">
              <p className="m-0 font-display text-xl font-extrabold leading-none">Harbour Street</p>
              <ul className="m-0 mt-4 list-none p-0">{[["14", "Hospital", "3 min"], ["7", "Old Town", "6 min"], ["22", "Beach", "11 min"], ["14", "Hospital", "18 min"], ["N1", "Everywhere", "00:20"]].map(([n, to, t], i) => <li key={i} className="flex items-center gap-2 border-b-2 border-[#1f2d3d]/10 py-2.5"><strong className="grid h-7 w-9 shrink-0 place-items-center rounded-[6px] bg-[#c8402e] font-display text-white">{n}</strong><span className="min-w-0 flex-1 truncate text-base">{to}</span><span className="text-base font-bold tabular-nums">{t}</span></li>)}</ul>
            </div>
          </div></div>
          <svg aria-hidden="true" viewBox="0 0 300 260" className="pointer-events-none absolute bottom-0 left-1/2 h-[47%] w-auto max-w-none -translate-x-1/2"><path d="M20 0h260v170l-130 74L20 170z" fill="#4a82c6" /><path d="M20 0h260v34H20z" fill="#3a6dab" /><path d="M30 42v122l120 68 120-68V42" fill="none" stroke="#dbe8f7" strokeWidth="3" strokeDasharray="9 7" /></svg>
          <Button onClick={() => setOut(!out)} aria-pressed={out} className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-[#f1e7d6] text-[#1f2d3d] hover:bg-white">{out ? "Put it back" : "Take it out"}</Button>
        </div>
      </div>
    </section>
  );
};

export default ShirtPocket;
