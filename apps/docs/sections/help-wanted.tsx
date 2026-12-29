"use client";

import { useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* Open jobs on a notice with tear-off strips. Tear one to get the details. */
const jobs = [
  { title: "Baker, early shift", hours: "4 to 11, Tuesday to Saturday", pay: "€2,900 a month", body: "You'll shape, prove and bake with two others. You don't need papers. You need to like mornings." },
  { title: "Van driver", hours: "6 to 13, weekdays", pay: "€2,400 a month", body: "Fourteen cafés, one electric van and a route you can improve. You carry the crates, they make you coffee." },
  { title: "Shop counter", hours: "Weekends, 9 to 16", pay: "€15.50 an hour", body: "Fine for students and for grandparents. You go home with bread." },
];

const HelpWanted = () => {
  const [torn, setTorn] = useState<number | null>(null);
  const job = torn === null ? null : jobs[torn]!;
  return (
    <section className="overflow-hidden bg-sunken px-4 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-5xl items-start gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative rotate-[-1.2deg] bg-surface pt-12 shadow-sticker-lift">
          <span aria-hidden="true" className="absolute left-1/2 top-4 size-5 -translate-x-1/2 rounded-full bg-danger shadow-sticker" />
          <div className="flex flex-col gap-4 px-6 pb-9 text-center sm:px-10">
            <h2 className="m-0 font-display text-[clamp(3rem,9vw,5.5rem)] font-extrabold uppercase leading-[0.85] tracking-[-0.05em]">Hands wanted</h2>
            <p className="m-0 text-xl">For a bakery that&apos;s outgrown its two owners. Take a strip.</p>
          </div>
          <div role="group" aria-label="Open jobs" className="grid grid-cols-3 border-t-2 border-dashed border-fg-muted">
            {jobs.map((j, i) => (
              <button key={j.title} type="button" aria-pressed={torn === i} onClick={() => setTorn(i)} className={cn("grid min-h-32 origin-top-left place-items-center border-dashed border-fg-muted bg-surface px-2 py-4 font-display text-lg font-extrabold leading-tight outline-none transition-[rotate,translate,background-color] duration-500 ease-pop focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-dashed focus-visible:outline-focus motion-reduce:transition-none sm:text-xl", i > 0 && "border-s-2", torn === i ? "z-10 translate-y-5 rotate-6 bg-accent text-on-accent" : "hover:bg-sunken")}>{j.title}</button>
            ))}
          </div>
        </div>
        <div aria-live="polite" className="min-h-[20rem] lg:pt-10">
          {job ? (
            <div key={job.title} className="flex flex-col items-start gap-5 transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none">
              <h3 className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">{job.title}</h3>
              <p className="m-0 max-w-[40ch] text-xl">{job.body}</p>
              <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-lg"><dt className="text-fg-muted">Hours</dt><dd className="m-0 font-semibold">{job.hours}</dd><dt className="text-fg-muted">Pay</dt><dd className="m-0 font-semibold">{job.pay}</dd></dl>
              <Button size="lg" asChild><a href={`mailto:jobs@example.com?subject=${encodeURIComponent(job.title)}`}>Write to us about it</a></Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <h3 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">No cover letters</h3>
              <p className="m-0 max-w-[36ch] text-xl text-fg-muted">Three lines about you will do. We answer everyone within a week, also when it&apos;s a no.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default HelpWanted;
