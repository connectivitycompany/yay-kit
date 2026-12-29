"use client";

import { useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* Your products in a shop window. Pick one to read its tag. The lamp switch turns day into evening. */
const goods = [
  { name: "Reading lamp", price: "€85", text: "Bends to where your book is. Brass that goes darker every year.", art: <><path d="M58 150h54M85 150V74l34-30" fill="none" stroke="#c99a3f" strokeWidth="7" strokeLinecap="round" /><path d="M100 26l44 30-34 22c-10-6-18-20-10-52z" fill="#2f6b5c" /></> },
  { name: "Kitchen stool", price: "€120", text: "Beech, one screw, no glue. Takes a tall person standing on it.", art: <><path d="M40 74l-12 78M116 74l12 78M62 74l-4 78M94 74l4 78M34 118h88" stroke="#b97f45" strokeWidth="8" strokeLinecap="round" /><ellipse cx="78" cy="68" rx="52" ry="14" fill="#d79c5e" /></> },
  { name: "Coffee pot", price: "€46", text: "Six cups. The lid stays on when you pour, which is the whole point.", art: <><path d="M50 60h56l12 82a10 10 0 0 1-10 10H48a10 10 0 0 1-10-10z" fill="#c8402e" /><path d="M106 72c34-4 36 48 8 50" fill="none" stroke="#c8402e" strokeWidth="10" /><path d="M50 66L24 54l18 44z" fill="#c8402e" /><path d="M54 50h48v10H54z" fill="#8f2a1d" /><circle cx="78" cy="42" r="8" fill="#23201d" /></> },
  { name: "Wool blanket", price: "€140", text: "From sheep you can visit. Ask us for the bus number.", art: <><path d="M22 96q56-26 114 0v50a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8z" fill="#3f74b5" /><path d="M22 110q56-26 114 0M22 124q56-26 114 0" fill="none" stroke="#f3e6c8" strokeWidth="6" /><path d="M24 154v10M40 154v10M56 154v10M72 154v10M88 154v10M104 154v10M120 154v10M134 154v10" stroke="#3f74b5" strokeWidth="4" /></> },
];

const ShopWindow = () => {
  const [at, setAt] = useState(2);
  const [night, setNight] = useState(false);
  const g = goods[at]!;
  return (
    <section className={cn("overflow-hidden px-5 py-16 transition-colors duration-700 motion-reduce:transition-none sm:px-12 lg:py-24", night ? "bg-[#1b2233] text-[#f6ecd8]" : "bg-[#d9e4dd] text-[#23201d]")}>
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6"><h2 className="m-0 max-w-[13ch] font-display text-[clamp(2.25rem,6vw,4.500rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Have a look, we don&apos;t bite</h2><button type="button" aria-pressed={night} onClick={() => setNight(!night)} className="min-h-12 cursor-pointer rounded-pill border-2 border-current px-6 text-lg font-bold outline-none transition-colors hover:bg-current/10 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-dashed focus-visible:outline-current">{night ? "Back to daytime" : "Come by in the evening"}</button></div>
        <div className="mt-10">
          <div aria-hidden="true" className="relative z-1 flex h-14 drop-shadow-[0_6px_4px_rgb(0_0_0/0.25)]">{Array.from({ length: 16 }, (_, i) => <span key={i} className={cn("flex-1 rounded-b-full", i % 2 ? "bg-[#fff6e3]" : "bg-[#2f6b5c]", i > 9 && "max-sm:hidden")} />)}</div>
          <div className="mx-[1.5%] -mt-7 border-x-[14px] border-b-[14px] border-[#2f4a43] sm:border-x-[20px]">
            <div className={cn("relative grid grid-cols-2 gap-x-2 gap-y-6 px-3 pt-16 transition-colors duration-700 motion-reduce:transition-none sm:grid-cols-4 sm:gap-6 sm:px-8 sm:pt-28", night ? "bg-[#f3c566]" : "bg-[#a9c1b8]")}>
              <span aria-hidden="true" className={cn("pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgb(255_255_255/0.35)_30%_38%,transparent_38%_42%,rgb(255_255_255/0.22)_42%_46%,transparent_46%)] transition-opacity duration-700", night && "opacity-0")} />
              {goods.map((x, i) => <button key={x.name} type="button" aria-pressed={i === at} aria-label={`${x.name}, ${x.price}`} onClick={() => setAt(i)} className="group relative cursor-pointer rounded-[10px] pb-3 outline-none focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-dashed focus-visible:outline-[#23201d]"><svg viewBox="0 0 160 168" aria-hidden="true" className="relative block w-full">{x.art}</svg><span className={cn("absolute left-1/2 top-0 -translate-x-1/2 -rotate-3 whitespace-nowrap rounded-[4px] px-3 py-1 font-display text-lg font-extrabold transition-colors duration-300", i === at ? "bg-[#c8402e] text-white" : "bg-[#fff6e3] text-[#23201d] group-hover:bg-white")}>{x.price}</span></button>)}
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-4 bg-[#6e4a2c]" />
            </div>
          </div>
          <div aria-hidden="true" className="h-8 bg-[#2f4a43]" />
        </div>
        <div aria-live="polite" className="mt-8 flex min-h-32 flex-wrap items-center justify-between gap-6"><div><h3 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">{g.name}</h3><p className="m-0 mt-2 max-w-[42ch] text-xl">{g.text}</p></div><Button asChild size="lg" className="bg-[#c8402e] text-white hover:bg-[#a93323]"><a href="#shop">Take it inside, {g.price}</a></Button></div>
      </div>
    </section>
  );
};

export default ShopWindow;
