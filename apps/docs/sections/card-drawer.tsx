"use client";

import { useId, useState } from "react";

/* Questions as index cards in a drawer. Pull one up to read it. */
const cards = [
  { q: "Will it survive the dishwasher?", a: "Yes. We ran the same mug through 200 washes and stopped because we got bored, not because the sticker gave up." },
  { q: "Does it leave glue behind?", a: "Not on glass, metal or painted walls. Warm it with a hairdryer first if it has been there for years." },
  { q: "Can I send a drawing on paper?", a: "Please do. Take a photo in daylight, straight from above, and we'll clean it up for free." },
  { q: "What if I hate it?", a: "Send a photo within a month. We reprint it or give the money back, and you choose which." },
  { q: "Do you post abroad?", a: "To most places a postman goes. The price at checkout already includes duties, so nobody knocks asking for cash." },
];

const CardDrawer = () => {
  const id = useId();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="overflow-hidden bg-canvas px-5 pt-20 text-fg sm:px-12 lg:pt-28">
      <div className="mx-auto max-w-3xl">
        <h2 className="m-0 mb-12 text-center font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">Filed under “good question”</h2>
        <div className="px-3 sm:px-8">
          {cards.map((c, i) => (
            <div key={c.q} className="-mb-3 rounded-t-[18px] border-2 border-b-0 border-line bg-surface pb-3 shadow-[0_-8px_16px_-12px_rgb(var(--yay-shadow-ink)/0.35)]" style={{ position: "relative", zIndex: i }}>
              <h3 className="m-0">
                <button
                  type="button"
                  id={`${id}q${i}`}
                  aria-expanded={open === i}
                  aria-controls={`${id}a${i}`}
                  onClick={() => setOpen(open === i ? null : i)}
                  className="flex w-full items-center justify-between gap-4 rounded-t-[16px] px-5 py-4 text-start font-display text-lg font-bold outline-none hover:bg-sunken focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-dashed focus-visible:outline-focus sm:text-xl transition-colors"
                >
                  {c.q}
                  <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-5 shrink-0 text-primary transition-[rotate] duration-300 ease-pop motion-reduce:transition-none ${open === i ? "rotate-45" : ""}`} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round"><path d="M12 4v16M4 12h16" /></svg>
                </button>
              </h3>
              <div className={`grid transition-[grid-template-rows] duration-300 ease-settle motion-reduce:transition-none ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div id={`${id}a${i}`} role="region" aria-labelledby={`${id}q${i}`} inert={open !== i} className="overflow-hidden">
                  <p className="m-0 max-w-[56ch] px-5 pb-7 pt-1 text-lg leading-relaxed text-fg-muted">{c.a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* the front of the drawer */}
        <div className="relative z-10 flex flex-col items-center gap-3 rounded-t-[20px] bg-primary px-6 pb-9 pt-7 text-center text-on-primary">
          <span aria-hidden="true" className="h-3 w-24 rounded-full bg-on-primary/35" />
          <p className="m-0 font-display text-lg font-bold">Not in the drawer? <a href="mailto:hello@example.com" className="rounded-[4px] underline decoration-2 underline-offset-4">Ask a person</a></p>
        </div>
      </div>
    </section>
  );
};

export default CardDrawer;
