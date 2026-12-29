"use client";

import { useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* A 404 page: the shelf in the back office, where missing pages end up. */
const things = [
  { id: "umbrella", name: "A blue umbrella", tag: "Left here Tuesday. It hasn't rained since.", art: <><path d="M20 62C22 30 98 30 100 62c-9-8-18-8-27 0-8-8-18-8-26 0-9-8-18-8-27 0z" fill="#3f6fa8" /><path d="M60 36v56c0 12 16 12 16 1" fill="none" stroke="#2b2623" strokeWidth="5" strokeLinecap="round" /></> },
  { id: "glove", name: "One glove", tag: "The other one is probably fine.", art: <path d="M38 104V66L24 50c-5-7 4-13 9-7l11 12V28c0-8 11-8 11 0v20l2-28c1-8 12-7 12 1l-1 28 6-23c2-8 13-5 11 3l-7 38v37z" fill="#c4513a" /> },
  { id: "page", name: "The page you wanted", tag: "Sorry. Somebody moved it, or it never existed.", art: <><path d="M32 18h40l18 18v68H32z" fill="#fffdf7" stroke="#2b2623" strokeWidth="4" strokeLinejoin="round" /><path d="M72 18v18h18" fill="none" stroke="#2b2623" strokeWidth="4" strokeLinejoin="round" /><text x="61" y="76" textAnchor="middle" fontSize="24" fontWeight="800" fill="#2b2623" fontFamily="var(--font-display)">404</text></> },
  { id: "lunch", name: "Somebody's lunch", tag: "Cheese and pickle. We've decided not to open it.", art: <><path d="M22 52h76l-7 52H29z" fill="#5b8e7d" /><path d="M44 52c0-28 32-28 32 0" fill="none" stroke="#2b2623" strokeWidth="5" /><path d="M22 52h76" stroke="#2b2623" strokeWidth="5" strokeLinecap="round" /></> },
];

const LostProperty = () => {
  const [at, setAt] = useState(2);
  return (
    <section className="grid min-h-[min(46rem,94vh)] content-center overflow-hidden bg-canvas px-5 py-16 text-fg sm:px-12">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div className="flex flex-col items-start gap-6">
          <h1 className="m-0 font-display text-[clamp(2.75rem,7vw,5.25rem)] font-extrabold leading-[0.93] tracking-[-0.055em]">Is this yours?</h1>
          <p className="m-0 max-w-[36ch] text-xl text-fg-muted">The page isn&apos;t where the link said. We looked in lost property and found these.</p>
          <div className="flex flex-wrap gap-3"><Button size="lg" asChild><a href="#home">Go to the front page</a></Button><Button size="lg" variant="paper" asChild><a href="#search">Search the site</a></Button></div>
        </div>
        <div className="flex flex-col gap-6">
          <div role="group" aria-label="Lost property shelf" className="grid grid-cols-2 gap-3 rounded-[14px] bg-[#7a5437] p-3 shadow-sticker-lift">
            {things.map((t, i) => (
              <button key={t.id} type="button" aria-pressed={at === i} aria-label={t.name} onClick={() => setAt(i)} className="group relative grid place-items-end justify-items-center rounded-[6px] bg-[#54371f] px-2 pt-6 shadow-[inset_0_10px_18px_-6px_rgb(0_0_0/0.55)] outline-none focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-dashed focus-visible:outline-[#ffe2ad]">
                <svg aria-hidden="true" viewBox="0 0 120 108" className={cn("h-28 origin-bottom transition-[scale] duration-300 ease-pop motion-reduce:transition-none sm:h-36", at === i && "scale-110")}>{t.art}</svg>
                {at === i ? <span aria-hidden="true" className="absolute end-2.5 top-2.5 size-4 rounded-full bg-[#ffcf5c]" /> : null}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="m-0 min-h-14 text-xl"><strong className="font-display font-extrabold">{things[at]!.name}.</strong> {things[at]!.tag}</p>
        </div>
      </div>
    </section>
  );
};

export default LostProperty;
