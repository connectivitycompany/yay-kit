"use client";

import { useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* How it works, as the card in the seat pocket. */
const panels = [
  { title: "Fasten your folder", text: "Drop your receipts in. Photos, PDFs and crumpled ones too.", art: <><path d="M34 58h92v64H34z" fill="var(--yay-color-surface)" /><path d="M34 58l10-14h30l8 14" /><path d="M58 20h28v30H58z" fill="var(--yay-color-surface)" /><path d="M64 28h16M64 36h10" /><path d="M112 22v26m-9-9 9 9 9-9" stroke="var(--yay-color-accent)" /></> },
  { title: "Masks will drop", text: "We read each one and hand you the date, the shop and the tax.", art: <><path d="M80 14v26" /><path d="M58 40h44l-8 26H66z" fill="var(--yay-color-accent)" /><circle cx="80" cy="98" r="22" fill="var(--yay-color-surface)" /><path d="M72 94h.1M88 94h.1M73 105c4 4 10 4 14 0" /><path d="M38 74v-22m-8 8 8-8 8 8" stroke="var(--yay-color-accent)" /></> },
  { title: "Help yourself first", text: "Fix what looks odd. It learns, and won't ask twice.", art: <><path d="M36 30h72v88H36z" fill="var(--yay-color-surface)" /><path d="M48 48h34M48 64h24M48 80h30" /><path d="m92 104 34-46 12 9-34 46-14 5z" fill="var(--yay-color-accent)" /></> },
  { title: "Nearest exit", text: "Send the lot to your accountant in one file. Then go outside.", art: <><path d="M94 24h34v96H94z" fill="var(--yay-color-surface)" /><path d="M102 74h.1" /><circle cx="54" cy="38" r="10" fill="var(--yay-color-surface)" /><path d="M54 48v32l-14 34M54 80l16 34M54 58l-16 12M54 58l18 6" /><path d="M70 92h18m-7-7 7 7-7 7" stroke="var(--yay-color-accent)" /></> },
];

const SafetyCard = () => {
  const [at, setAt] = useState(0);
  return (
    <section className="overflow-hidden bg-sunken px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[22px] bg-surface shadow-sticker-lift">
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 bg-primary px-6 py-7 text-on-primary sm:px-10">
          <h2 className="m-0 max-w-[14ch] font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">Please read before doing your books</h2>
          <p className="m-0 max-w-[30ch] text-lg">Keep this card within reach. The whole trip takes six minutes.</p>
        </header>
        <ol className="m-0 grid list-none grid-cols-2 p-0 lg:grid-cols-4">
          {panels.map((p, i) => (
            <li key={p.title} className={cn("border-line", i % 2 === 0 && "border-e-2 border-dashed", i < 2 && "border-b-2 border-dashed lg:border-b-0", i === 1 && "lg:border-e-2 lg:border-dashed")}>
              <button type="button" aria-pressed={at === i} onClick={() => setAt(i)} className={cn("flex size-full flex-col gap-3 p-4 text-start outline-none transition-colors duration-300 focus-visible:outline-3 focus-visible:-outline-offset-5 focus-visible:outline-dashed focus-visible:outline-focus sm:p-7", at === i ? "bg-primary/12" : "hover:bg-sunken/60")}>
                <span className={cn("grid size-10 place-items-center rounded-full font-display text-xl font-extrabold", at === i ? "bg-primary text-on-primary" : "bg-sunken")}>{i + 1}</span>
                <svg aria-hidden="true" viewBox="0 0 160 134" className="w-full max-w-60 self-center" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">{p.art}</svg>
                <strong className="font-display text-lg font-extrabold leading-tight sm:text-xl">{p.title}</strong>
              </button>
            </li>
          ))}
        </ol>
        <div className="flex min-h-32 flex-wrap items-center justify-between gap-6 border-t-2 border-dashed border-line px-6 py-7 sm:px-10">
          <p aria-live="polite" className="m-0 max-w-[36ch] text-xl font-semibold sm:text-2xl">{panels[at]!.text}</p>
          <Button size="lg" asChild><a href="#board">Board now</a></Button>
        </div>
      </div>
    </section>
  );
};

export default SafetyCard;
