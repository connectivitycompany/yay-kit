"use client";

import { useState } from "react";
import { AnimatedIcon, DotMatrix, GradientWash, ShimmerText, Switch } from "@yaykit/ui";

export const CalmDemo = () => {
  const [calm, setCalm] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <label className="flex w-fit cursor-pointer items-center gap-3 font-semibold"><Switch checked={calm} onCheckedChange={setCalm} /> Calm mode</label>
      <div key={String(calm)} data-motion={calm ? "reduce" : undefined} className="relative isolate flex flex-wrap items-center justify-center gap-8 overflow-hidden rounded-card border-2 border-line p-10">
        <GradientWash duration={6} className="absolute inset-0 -z-10 opacity-40" />
        <DotMatrix pattern="wave" label="Example loader" />
        <span className="font-display text-2xl font-extrabold"><ShimmerText>Cutting stickers…</ShimmerText></span>
        <AnimatedIcon name="refresh" playing className="size-9" />
      </div>
    </div>
  );
};
