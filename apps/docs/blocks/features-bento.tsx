"use client";

import { BentoGrid, BentoTile, ContextMeter, HeatMap, LikeButton } from "@yaykit/ui";

const heat: Record<string, number> = {};
for (let i = 0; i < 56; i++) {
  const d = new Date(2026, 10, 27 - i);
  heat[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`] = (i * 13) % 7;
}

export default function FeaturesBentoBlock() {
  return (
    <section aria-labelledby="fb-title" className="flex w-full flex-col gap-8">
      <h2 id="fb-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Everything your shop needs</h2>
      <BentoGrid>
        <BentoTile size="2x2" tone="tomato">
          <h3 className="m-0 font-display text-3xl font-extrabold">Orders in one place</h3>
          <p className="m-0 mt-2 max-w-[30ch]">From your site, your stall and your DMs — all on one board.</p>
          <span aria-hidden="true" className="mt-auto self-end text-7xl">📦</span>
        </BentoTile>
        <BentoTile tone="sunny"><h3 className="m-0 font-display text-xl font-extrabold">Fans</h3><LikeButton className="mt-auto self-start" count={1299} /></BentoTile>
        <BentoTile><h3 className="m-0 font-display text-xl font-extrabold">Captions</h3><ContextMeter className="mt-auto" value={64} max={80} /></BentoTile>
        <BentoTile size="2x1" tone="paper"><h3 className="m-0 font-display text-xl font-extrabold">Busy days</h3><HeatMap className="mt-auto" label="" weeks={8} end={new Date(2026, 10, 27)} data={heat} unit="orders" /></BentoTile>
      </BentoGrid>
    </section>
  );
}
