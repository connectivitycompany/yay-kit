"use client";

import { Badge, Button, HoloCard, Reveal } from "@yaykit/ui";

const packs = [
  { name: "Holo cats", emoji: "🐱", tone: "bg-primary", price: "$7" },
  { name: "Night stars", emoji: "⭐", tone: "bg-ink", price: "$9" },
  { name: "Fern pack", emoji: "🌿", tone: "bg-success", price: "$5" },
];

export default function HoloCardsBlock() {
  return (
    <section aria-labelledby="holo-title" className="flex w-full flex-col items-center gap-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <Badge variant="sunny" tilt="left">Holo week</Badge>
        <h2 id="holo-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Tilt them. Watch them shine.</h2>
      </div>
      <ul className="m-0 grid w-full list-none gap-8 p-0 sm:grid-cols-3">
        {packs.map((p, i) => (
          <li key={p.name}>
            <Reveal effect="toss" delay={i * 120}>
              <HoloCard>
                <div className={`grid h-44 place-items-center text-7xl ${p.tone}`}>{p.emoji}</div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <h3 className="m-0 font-display text-lg font-extrabold">{p.name}</h3>
                    <p className="m-0 text-sm text-fg-muted">{p.price} · 6 stickers</p>
                  </div>
                  <Button size="sm">Add</Button>
                </div>
              </HoloCard>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
