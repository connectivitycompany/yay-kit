"use client";

import { useState } from "react";
import { Slider } from "@yaykit/ui";

/* Pull the product apart to see what's inside. */
const layers = [
  { name: "Glass", body: "Scratches stay on your keys.", fill: "bg-primary/25", mark: null },
  { name: "Paper screen", body: "No glow, so your eyes can rest.", fill: "bg-surface", mark: "09:41" },
  { name: "Battery", body: "Three weeks. You'll forget where the cable is.", fill: "bg-accent", mark: "3 weeks" },
  { name: "Cork back", body: "Warm in the hand, quiet on the table.", fill: "bg-[#c79a68]", mark: null },
];

const ExplodedView = () => {
  const [apart, setApart] = useState(90);
  const gap = 12 + apart * 1.05;
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div className="flex flex-col items-center gap-6">
          <div aria-hidden="true" className="relative h-[32rem] w-full max-w-lg">
            {layers.map((l, i) => (
              <div key={l.name} className="absolute left-1/2 top-1/2" style={{ transform: `translate(-50%, -50%) translateY(${(i - (layers.length - 1) / 2) * gap}px)`, zIndex: layers.length - i }}>
                <div className={`grid h-64 w-44 place-items-center rounded-[26px] border-2 border-fg/70 shadow-[10px_10px_0_rgb(var(--yay-shadow-ink)/0.16)] sm:h-72 sm:w-52 ${l.fill}`} style={{ transform: "rotateX(58deg) rotateZ(-38deg)" }}>
                  {l.mark ? <span className={`font-display text-4xl font-extrabold tracking-[-0.04em] ${l.fill === "bg-accent" ? "text-on-accent" : ""}`}>{l.mark}</span> : null}
                </div>
              </div>
            ))}
          </div>
          <div className="flex w-full max-w-xs items-center gap-4 font-semibold"><span>Whole</span><Slider aria-label="Pull it apart" value={[apart]} onValueChange={(v) => setApart(v[0] ?? 0)} getValueText={(v) => `${v}% apart`} /><span>Apart</span></div>
        </div>
        <div className="flex flex-col gap-8">
          <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance">Four layers and no notifications</h2>
          <ol className="m-0 flex list-none flex-col p-0">
            {layers.map((l) => (
              <li key={l.name} className="grid grid-cols-[2.5rem_1fr] items-center gap-4 border-b-2 border-dashed border-line py-4 last:border-0">
                <span aria-hidden="true" className={`size-10 rounded-[12px] border-2 border-fg/70 ${l.fill}`} />
                <span className="flex flex-col"><strong className="font-display text-xl font-extrabold">{l.name}</strong><span className="text-lg text-fg-muted">{l.body}</span></span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default ExplodedView;
