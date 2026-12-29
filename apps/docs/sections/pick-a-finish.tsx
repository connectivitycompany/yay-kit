"use client";

import { useState } from "react";
import { Button, CrumpledFoil, Glitter, Marbling, SatinStitch, SegmentedControl } from "@yaykit/ui";

/* An opening where visitors change the material behind your headline. */
const finishes = {
  foil: { label: "Foil", Look: CrumpledFoil, note: "Creased by hand. No two sheets alike." },
  marble: { label: "Marble", Look: Marbling, note: "Ink floated on water, then lifted." },
  thread: { label: "Thread", Look: SatinStitch, note: "Eleven thousand stitches a patch." },
  glitter: { label: "Glitter", Look: Glitter, note: "You will find some in March." },
};
type Finish = keyof typeof finishes;

const PickAFinish = () => {
  const [finish, setFinish] = useState<Finish>("foil");
  const { Look, note } = finishes[finish];
  return (
    <section className="relative isolate flex min-h-[44rem] items-end overflow-hidden bg-canvas p-4 text-fg sm:p-8 lg:min-h-[48rem]">
      <Look key={finish} className="absolute inset-0 -z-10" />
      <div className="flex w-full max-w-2xl flex-col gap-6 rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-6 shadow-sticker-lift sm:p-10">
        <h1 className="m-0 font-display text-[clamp(2.75rem,8vw,5.25rem)] font-extrabold leading-[0.92] tracking-[-0.05em] text-balance">Stickers you want to touch</h1>
        <p className="m-0 max-w-[36ch] text-lg text-fg-muted">Printed, cut and packed in one small room. Try a finish on the wall behind this card.</p>
        <div className="flex flex-col gap-2">
          <SegmentedControl aria-label="Finish" size="sm" value={finish} onValueChange={(v) => setFinish(v as Finish)} options={Object.entries(finishes).map(([value, f]) => ({ value, label: f.label }))} />
          <p className="m-0 text-sm text-fg-muted" aria-live="polite">{note}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" asChild><a href="#order">Order a sample</a></Button>
          <Button size="lg" variant="ghost" asChild><a href="#prices">See prices</a></Button>
        </div>
      </div>
    </section>
  );
};

export default PickAFinish;
