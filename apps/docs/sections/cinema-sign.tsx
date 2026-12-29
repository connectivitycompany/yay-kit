"use client";

import { useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* The last push, up in lights over the door of a cinema. */
const CinemaSign = () => {
  const [on, setOn] = useState(true);
  const bulbs = (n: number, className: string) => <span aria-hidden="true" className={cn("flex justify-between", className)}>{Array.from({ length: n }, (_, i) => <span key={i} className={cn("size-2.5 shrink-0 rounded-full sm:size-3", on ? "bg-[#ffe9a3] shadow-[0_0_10px_2px_rgb(255_210_90/0.8)] motion-safe:animate-[yay-bulb_1.200s_steps(1)_infinite]" : "bg-[#7a5a3a]")} style={{ animationDelay: `${(i % 3) * -400}ms` }} />)}</span>;
  return (
    <section className="overflow-hidden bg-[#1a1722] px-5 py-20 text-[#fff6dc] sm:px-12 lg:py-28">
      <style>{"@keyframes yay-bulb{0%{opacity:1}33%{opacity:.45}66%{opacity:1}}"}</style>
      <div className="mx-auto flex max-w-5xl flex-col items-center">
        <div className="w-full rounded-[18px] bg-[#a3271d] p-3 shadow-[0_24px_50px_-10px_rgb(0_0_0/0.7)] sm:p-4">
          {bulbs(18, "px-1 max-sm:[&>*:nth-child(even)]:hidden")}
          <div className="flex gap-2 py-2.5 sm:gap-3 sm:py-3">
            {bulbs(8, "flex-col py-1")}
            <div className={cn("flex min-w-0 flex-1 flex-col items-center gap-3 px-4 py-9 text-center text-[#1c1b1a] transition-colors duration-500 sm:py-14", on ? "bg-[#fff8e3]" : "bg-[#b8ad95]")}>
              <p className="m-0 border-b-2 border-[#1c1b1a]/25 pb-2 text-lg font-semibold sm:text-xl">Tonight, and every night</p>
              <h2 className="m-0 text-balance font-display text-[clamp(2.5rem,9.500vw,6.500rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.05em]">Your shop, open late</h2>
              <p className="m-0 border-t-2 border-[#1c1b1a]/25 pt-3 text-lg font-semibold sm:text-xl">Starring you. No adverts before it starts.</p>
            </div>
            {bulbs(8, "flex-col py-1")}
          </div>
          {bulbs(18, "px-1 max-sm:[&>*:nth-child(even)]:hidden")}
        </div>
        <div aria-hidden="true" className={cn("h-20 w-[88%] [clip-path:polygon(4%_0,96%_0,100%_100%,0_100%)] transition-opacity duration-500", on ? "bg-[linear-gradient(rgb(255_225_150/0.4),transparent)]" : "opacity-0")} />
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Button size="lg" asChild><a href="#tickets">Get a seat</a></Button>
          <Button size="lg" variant="paper" onClick={() => setOn(!on)}>{on ? "Lights off" : "Lights on"}</Button>
        </div>
      </div>
    </section>
  );
};

export default CinemaSign;
