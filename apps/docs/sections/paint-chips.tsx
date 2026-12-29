"use client";

import { useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* Prices on paint strips: pick a colour for the plan, a shade for the size. */
const strips = [
  { name: "Primer", base: "var(--yay-color-success)", about: "For trying things out.", shades: [{ size: "1 wall", price: 0 }, { size: "3 walls", price: 6 }, { size: "5 walls", price: 9 }] },
  { name: "Eggshell", base: "var(--yay-color-primary)", about: "For people who do this for a living.", shades: [{ size: "10 rooms", price: 19 }, { size: "25 rooms", price: 34 }, { size: "60 rooms", price: 59 }] },
  { name: "High gloss", base: "var(--yay-color-accent)", about: "For whole buildings and a phone number.", shades: [{ size: "1 building", price: 120 }, { size: "3 buildings", price: 260 }, { size: "A street", price: 480 }] },
];

const PaintChips = () => {
  const [pick, setPick] = useState<[number, number]>([1, 1]);
  const strip = strips[pick[0]]!, shade = strip.shades[pick[1]]!;
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
        <div role="group" aria-label="Plans and sizes" className="grid grid-cols-3 gap-2.5 sm:gap-5">
          {strips.map((s, i) => (
            <div key={s.name} className="flex flex-col overflow-hidden rounded-[14px] bg-surface shadow-sticker-lift sm:rounded-[18px]">
              {s.shades.map((x, k) => {
                const on = pick[0] === i && pick[1] === k;
                return (
                  <button key={x.size} type="button" aria-pressed={on} aria-label={`${s.name}, ${x.size}, $${x.price} a month`} onClick={() => setPick([i, k])} className="relative flex h-28 items-start border-b-4 border-surface p-2 text-start outline-none focus-visible:outline-3 focus-visible:-outline-offset-5 focus-visible:outline-dashed focus-visible:outline-focus sm:h-36 sm:p-4" style={{ background: `color-mix(in oklab, ${s.base} ${[16, 28, 40][k]}%, var(--yay-color-surface))` }}>
                    <span className="block font-semibold leading-tight">{x.size}</span>
                    <span aria-hidden="true" className={cn("absolute bottom-2.5 end-2.5 grid size-8 place-items-center rounded-full bg-fg text-canvas transition-[scale] duration-300 ease-pop motion-reduce:transition-none sm:bottom-4 sm:end-4", on ? "scale-100" : "scale-0")}><svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 13 4.5 4.5L19 7" /></svg></span>
                  </button>
                );
              })}
              <strong className="px-2 py-3 font-display text-base font-extrabold sm:px-4 sm:text-xl">{s.name}</strong>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-start gap-6">
          <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">Hold it up to the light</h2>
          <div aria-live="polite" className="flex flex-col gap-1">
            <p className="m-0 text-xl font-semibold">{strip.name}, {shade.size}</p>
            <p className="m-0 flex items-baseline gap-2"><span className="font-display text-7xl font-extrabold tracking-[-0.06em] tabular-nums">${shade.price}</span><span className="text-lg text-fg-muted">a month</span></p>
            <p className="m-0 text-lg text-fg-muted">{strip.about}</p>
          </div>
          <Button size="lg" asChild><a href="#start">{shade.price ? "Mix this one" : "Take a free sample"}</a></Button>
          <p className="m-0 text-fg-muted">Every strip has every feature. You only pay for the size.</p>
        </div>
      </div>
    </section>
  );
};

export default PaintChips;
