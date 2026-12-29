"use client";

import { useRef } from "react";
import { Button, useCalm, useScrollProgress } from "@yaykit/ui";

/* The last push, on a stage. The curtain opens as you reach it. */
const folds = "repeating-linear-gradient(90deg, rgb(0 0 0 / 0.28) 0 6px, transparent 22px 40px, rgb(0 0 0 / 0.28) 56px)";

const CurtainCall = () => {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useScrollProgress(ref), calm = useCalm(ref);
  const open = calm ? 1 : Math.min(1, Math.max(0, (seen - 0.22) / 0.26));
  const cloth = "absolute inset-y-0 w-[52%] bg-[#a3202f]";
  return (
    <section className="overflow-hidden bg-[#17131c] text-[#fff6e6]">
      <div ref={ref} className="relative isolate grid min-h-[36rem] place-items-center px-14 pb-28 pt-24 text-center sm:px-32">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_50%_45%,#5a4a63,transparent)]" />
        <div className="flex max-w-3xl flex-col items-center gap-7">
          <h2 className="m-0 font-display text-[clamp(2.75rem,8vw,6.5rem)] font-extrabold leading-[0.9] tracking-[-0.055em]">Your turn, then</h2>
          <p className="m-0 max-w-[32ch] text-xl">Thirty days on our stage. You keep the applause and everything you make.</p>
          <Button size="lg" variant="sunny" asChild><a href="#start">Step into the light</a></Button>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className={`${cloth} left-0 rounded-br-[90px]`} style={{ backgroundImage: folds, transform: `translateX(${open * -88}%)` }} />
          <div className={`${cloth} right-0 rounded-bl-[90px]`} style={{ backgroundImage: folds, transform: `translateX(${open * 88}%)` }} />
          <div className="absolute inset-x-0 top-0 h-14 bg-[#7d1622] [mask:radial-gradient(circle_28px_at_50%_24px,#000_98%,transparent)_0_0/56px_100%,linear-gradient(#000_0_0)_0_0/100%_24px_no-repeat]" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-[repeating-linear-gradient(90deg,#8b5a33_0_90px,#7a4c29_90px_94px)]" />
        </div>
      </div>
    </section>
  );
};

export default CurtainCall;
