"use client";

import { Badge, Reveal } from "@yaykit/ui";

const rows = [
  { kicker: "Design", title: "Draw it, or snap it", body: "Upload a file or a phone photo of a doodle. We clean the lines and suggest a cut.", tone: "bg-accent", emoji: "✏️" },
  { kicker: "Print", title: "Three finishes, one tap", body: "Holo, matte or vinyl — see a live preview with the white edge before you order.", tone: "bg-primary", emoji: "🖨️" },
  { kicker: "Ship", title: "At your door in 3 days", body: "Packed by hand and tracked all the way, to 60+ countries.", tone: "bg-success", emoji: "📦" },
];

export default function FeaturesAlternatingBlock() {
  return (
    <section aria-label="How it works" className="flex w-full flex-col gap-14">
      {rows.map((r, i) => (
        <Reveal key={r.title} effect={i % 2 ? "toss" : "peel"} className={`grid items-center gap-8 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
          <div aria-hidden="true" className={`grid h-56 place-items-center rounded-card border-[6px] border-[#fff] text-7xl shadow-sticker-lift ${r.tone} ${i % 2 ? "rotate-1" : "-rotate-1"}`}>{r.emoji}</div>
          <div className="flex flex-col items-start gap-3">
            <Badge variant="paper">{r.kicker}</Badge>
            <h3 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">{r.title}</h3>
            <p className="m-0 max-w-[42ch] text-lg text-fg-muted">{r.body}</p>
          </div>
        </Reveal>
      ))}
    </section>
  );
}
