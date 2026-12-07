"use client";

import { RevealGroup, RollingNumber } from "@yaykit/ui";

const stats = [
  { value: 12480, label: "Stickers shipped this week", format: {} },
  { value: 41, label: "Countries", format: {} },
  { value: 0.986, label: "Happy customers", format: { style: "percent", maximumFractionDigits: 1 } as Intl.NumberFormatOptions },
  { value: 3, label: "Days to your door", format: {} },
];

export default function StatsRollBlock() {
  return (
    <section aria-label="In numbers" className="w-full rounded-card border-[5px] border-edge bg-primary p-8 text-on-primary shadow-sticker-lift">
      <RevealGroup effect="stamp" stagger={120} className="grid gap-8 text-center sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col items-center gap-1">
            <RollingNumber value={s.value} format={s.format} className="font-display text-5xl font-extrabold tracking-[-0.03em]" />
            <p className="m-0 text-sm font-semibold opacity-90">{s.label}</p>
          </div>
        ))}
      </RevealGroup>
    </section>
  );
}
