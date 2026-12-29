"use client";

import { useState } from "react";
import { Checkbox, QuantityStepper } from "@yaykit/ui";

/* How it works, written as a recipe that rescales with your team. */
const needs = [
  { each: 1, one: "login", many: "logins" },
  { each: 0.5, one: "coffee, while it imports", many: "coffees, while it imports" },
  { each: 15, one: "minute", many: "minutes" },
  { each: 0, one: "a pinch of patience", many: "a pinch of patience" },
];
const steps = [
  { title: "Tip in your old spreadsheet", body: "Any shape. We find the names, dates and prices and ask about the odd ones." },
  { title: "Fold in the team", body: "Send each person a link. They choose a colour and that's their training done." },
  { title: "Leave to rest overnight", body: "Tomorrow's jobs are on everyone's phone by six." },
];

const RecipeCard = () => {
  const [team, setTeam] = useState(4);
  const amount = (n: number) => Math.max(1, Math.ceil(n * team));
  return (
    <section className="overflow-hidden bg-sunken px-4 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto max-w-5xl rounded-[28px] border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker-lift">
        <div className="flex flex-col gap-5 border-b-4 border-primary p-6 sm:p-10 md:flex-row md:items-end md:justify-between">
          <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance">One calm Monday</h2>
          <div className="flex shrink-0 items-center gap-3 font-semibold"><span>Serves</span><QuantityStepper label="People in the team" min={1} max={40} value={team} onValueChange={setTeam} /></div>
        </div>
        <div className="grid lg:grid-cols-[1fr_1.6fr]">
          <div className="border-b-2 border-dashed border-line p-6 sm:p-10 lg:border-b-0 lg:border-e-2">
            <h3 className="m-0 mb-4 font-display text-xl font-extrabold">You need</h3>
            <ul className="m-0 flex list-none flex-col gap-1 p-0 text-lg">
              {needs.map((n) => (
                <li key={n.many}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 has-data-[state=checked]:text-fg-muted has-data-[state=checked]:line-through">
                    <Checkbox />
                    <span>{n.each ? <strong className="tabular-nums">{amount(n.each)} </strong> : null}{n.each && amount(n.each) > 1 ? n.many : n.one}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
          <ol className="m-0 flex list-none flex-col gap-8 p-6 sm:p-10">
            {steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[3.5rem_1fr] items-start gap-2">
                <span aria-hidden="true" className="font-display text-6xl font-extrabold leading-[0.8] tracking-[-0.06em] text-primary">{i + 1}</span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="m-0 font-display text-2xl font-extrabold tracking-[-0.02em]">{s.title}</h3>
                  <p className="m-0 max-w-[46ch] text-lg text-fg-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default RecipeCard;
