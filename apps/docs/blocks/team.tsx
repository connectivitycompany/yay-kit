"use client";

import { FlipCard, RevealGroup } from "@yaykit/ui";

const team = [
  { name: "Mariam", role: "Founder", fact: "Has 3,000 stickers on one fridge.", tone: "bg-primary text-on-primary" },
  { name: "Jonas", role: "Illustrator", fact: "Draws every cat from memory.", tone: "bg-accent text-on-accent" },
  { name: "Ana", role: "Print lead", fact: "Can spot a bad cut from across the room.", tone: "bg-success text-on-success" },
  { name: "Dev", role: "Shipping", fact: "Packs 400 boxes before lunch.", tone: "bg-sky text-ink" },
];

export default function TeamBlock() {
  return (
    <section aria-labelledby="team-title" className="flex w-full flex-col gap-8">
      <h2 id="team-title" className="m-0 text-center font-display text-4xl font-extrabold tracking-[-0.04em]">The people behind the stickers</h2>
      <RevealGroup effect="slap" stagger={100} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((p) => (
          <FlipCard
            key={p.name}
            className="h-64"
            flipLabel={`Flip ${p.name}'s card`}
            front={
              <div className={`flex size-full flex-col justify-end p-5 ${p.tone}`}>
                <span aria-hidden="true" className="mb-auto font-display text-6xl font-extrabold">{p.name[0]}</span>
                <h3 className="m-0 font-display text-2xl font-extrabold">{p.name}</h3>
                <p className="m-0 opacity-90">{p.role}</p>
              </div>
            }
            back={<div className="grid size-full place-items-center p-6 text-center font-display text-lg font-extrabold">{p.fact}</div>}
          />
        ))}
      </RevealGroup>
    </section>
  );
}
