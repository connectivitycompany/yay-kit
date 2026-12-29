"use client";

import { useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* Articles as books. Pull a spine out and read the back cover. */
const books = [
  { title: "How to Price a Chair", tag: "Making", minutes: 6, text: "Wood is easy. Your Tuesday afternoon is the part people forget to charge for.", h: 88, w: 4.2, bg: "var(--yay-color-primary)", ink: "var(--yay-color-on-primary)" },
  { title: "The Email I Didn't Send", tag: "Work", minutes: 3, text: "A short defence of the drafts folder, with four examples and one regret.", h: 86, w: 3.4, bg: "#e7dcc3", ink: "#2a2119" },
  { title: "A Shop Without a Door", tag: "Selling", minutes: 9, text: "Three years online, then a market stall. What strangers' faces taught us.", h: 96, w: 5, bg: "var(--yay-color-accent)", ink: "var(--yay-color-on-accent)" },
  { title: "Closed on Mondays", tag: "Work", minutes: 4, text: "We lost no money and got a hobby. The numbers are inside, and so is the hobby.", h: 80, w: 3.8, bg: "#2b3440", ink: "#f3ead7" },
  { title: "Glue: An Apology", tag: "Making", minutes: 5, text: "To everyone who bought the first forty lamps. We've since learned about glue.", h: 70, w: 3.4, bg: "var(--yay-color-success)", ink: "var(--yay-color-on-success)" },
  { title: "Say the Number First", tag: "Selling", minutes: 7, text: "People relax when they know what it costs. So do you. Try it once.", h: 92, w: 4.4, bg: "#c9b8a0", ink: "#2a2119" },
];

const Bookshelf = () => {
  const [at, setAt] = useState(2);
  const b = books[at]!;
  return (
    <section className="overflow-hidden bg-sunken px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-end gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div className="min-w-0">
          <div role="group" aria-label="Articles" className="flex h-80 items-end justify-center gap-1 px-2 sm:h-[26rem] sm:gap-1.5 sm:px-6 max-sm:px-0">
            {books.map((x, i) => (
              <button key={x.title} type="button" aria-pressed={at === i} onClick={() => setAt(i)} className={cn("relative grid min-w-0 shrink place-items-center overflow-hidden rounded-t-[5px] outline-none transition-[translate,box-shadow] duration-300 ease-pop focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-dashed focus-visible:outline-focus motion-reduce:transition-none", at === i ? "-translate-y-6 shadow-sticker-lift" : "shadow-[inset_-5px_0_8px_-4px_rgb(0_0_0/0.35)]")} style={{ height: `${x.h - 6}%`, width: `${x.w}rem`, background: x.bg, color: x.ink }}>
                <span aria-hidden="true" className="absolute inset-x-0 top-5 h-1 bg-current opacity-50" /><span aria-hidden="true" className="absolute inset-x-0 bottom-5 h-1 bg-current opacity-50" />
                <span className="font-display text-[0.95rem] font-extrabold leading-none [writing-mode:vertical-rl] sm:text-xl">{x.title}</span>
              </button>
            ))}
            <span aria-hidden="true" className="relative ms-1 hidden h-[52%] w-24 shrink-0 self-end sm:block"><svg viewBox="0 0 96 170" className="h-full w-full" preserveAspectRatio="xMidYMax meet"><path d="M48 112C44 70 20 66 12 40M48 112c0-50 6-72 26-92M48 112c2-32 18-40 36-46" fill="none" stroke="#4f8a62" strokeWidth="5" strokeLinecap="round" /><g fill="#4f8a62"><ellipse cx="12" cy="36" rx="10" ry="17" transform="rotate(-24 12 36)" /><ellipse cx="76" cy="18" rx="10" ry="18" transform="rotate(30 76 18)" /><ellipse cx="85" cy="64" rx="9" ry="14" transform="rotate(62 85 64)" /></g><path d="M20 112h56l-7 58H27z" fill="#c4643f" /></svg></span>
          </div>
          <div aria-hidden="true" className="h-5 rounded-[4px] bg-[#9a6d47] shadow-[inset_0_3px_0_#b98a5f,0_10px_14px_-6px_rgb(0_0_0/0.4)]" />
        </div>
        <div className="flex min-w-0 flex-col items-start gap-6 lg:pb-4">
          <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">Things we wrote down</h2>
          <article aria-live="polite" className="flex min-h-48 flex-col gap-2">
            <h3 className="m-0 font-display text-2xl font-extrabold">{b.title}</h3>
            <p className="m-0 text-fg-muted">{b.tag}, {b.minutes} minutes</p>
            <p className="m-0 mt-2 max-w-[36ch] text-xl">{b.text}</p>
          </article>
          <Button size="lg" asChild><a href="#read" aria-label={`Read ${b.title}`}>Read it</a></Button>
        </div>
      </div>
    </section>
  );
};

export default Bookshelf;
