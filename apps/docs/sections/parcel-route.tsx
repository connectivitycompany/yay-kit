"use client";

import { useRef } from "react";
import { useCalm, useScrollProgress } from "@yaykit/ui";

/* How it works, as a delivery route. The line fills in while you scroll. */
const stops = [
  { title: "You drop a file", body: "PNG, SVG or a photo of a drawing. We trace the edges and send you a cut line to check." },
  { title: "We print a proof", body: "One real sticker, posted the same day. Stick it on something and see if you still like it." },
  { title: "You say yes", body: "Reply to the email. If the colour is off, say so, and the next proof is free." },
  { title: "The parcel leaves", body: "Two days later it's on the van, flat packed, with a spare sheet in case one goes missing." },
];

const ParcelRoute = () => {
  const ref = useRef<HTMLOListElement>(null);
  const seen = useScrollProgress(ref);
  const calm = useCalm(ref);
  // starts when the list enters and is full a little before it leaves
  const done = calm ? 1 : Math.min(1, Math.max(0, (seen - 0.25) / 0.4));
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance lg:sticky lg:top-24 lg:self-start">From your desk to your door in five days</h2>
        <ol ref={ref} className="relative m-0 flex list-none flex-col gap-12 p-0 ps-16">
          <span aria-hidden="true" className="absolute inset-y-3 start-[1.2rem] border-s-4 border-dotted border-line" />
          <span aria-hidden="true" className="absolute inset-y-3 start-[1.2rem] w-1 origin-top rounded-full bg-primary" style={{ transform: `scaleY(${done})` }} />
          {stops.map((s, i) => {
            const passed = done >= i / (stops.length - 1) - 0.02;
            return (
              <li key={s.title} className="relative flex flex-col gap-2">
                <span aria-hidden="true" data-passed={passed ? "" : undefined} className="absolute -start-16 top-0 grid size-11 place-items-center rounded-full border-(length:--yay-edge-width) border-edge bg-sunken font-display text-lg font-extrabold shadow-sticker transition-colors duration-300 data-passed:bg-primary data-passed:text-on-primary motion-reduce:transition-none">{i + 1}</span>
                <h3 className="m-0 pt-1.5 font-display text-2xl font-extrabold tracking-[-0.02em]">{s.title}</h3>
                <p className="m-0 max-w-[44ch] text-lg text-fg-muted">{s.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

export default ParcelRoute;
