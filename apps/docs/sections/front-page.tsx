"use client";

import { useEffect, useState } from "react";
import { Button } from "@yaykit/ui";

/* A launch told as the front page of today's paper. */
const paper = "The Daily Ledger";
const columns = [
  { title: "Receipts sorted by lunch", body: "Point your phone at the pile. Ledger reads the shop, the date and the tax, and files each one where your accountant looks first." },
  { title: "Tax date passes quietly", body: "Owners report a calm Thursday. The form was filled in a week before, and one button sent it." },
  { title: "Weather", body: "Clear until the end of the quarter. A light chance of invoices on Monday." },
];

const FrontPage = () => {
  // today's date is only right in the reader's browser
  const [today, setToday] = useState("Late edition");
  useEffect(() => setToday(new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date())), []);
  return (
    <section className="overflow-hidden bg-sunken px-3 py-12 text-fg sm:px-12 lg:py-20">
      <article className="mx-auto max-w-5xl rotate-[-0.6deg] bg-surface px-5 pb-10 pt-7 shadow-sticker-lift sm:px-12">
        <p className="m-0 border-b-4 border-double border-fg pb-3 text-center font-display text-[clamp(1.9rem,7vw,4.5rem)] font-extrabold leading-none tracking-[-0.04em]">{paper}</p>
        <p className="m-0 flex flex-wrap justify-between gap-x-6 border-b-2 border-fg py-2 text-sm font-semibold"><span>{today}</span><span>Free for one person, for good</span></p>
        <h1 className="m-0 py-8 font-display text-[clamp(2.5rem,8.6vw,6.75rem)] font-extrabold leading-[0.88] tracking-[-0.055em] text-balance">Shoebox of receipts found empty</h1>
        <div className="grid gap-8 border-t-2 border-fg pt-7 lg:grid-cols-[1.35fr_1fr_1fr]">
          <div className="flex flex-col items-start gap-6">
            <p className="m-0 text-xl leading-snug">The bookkeeping app for people who run a shop, not an office. It takes eleven minutes a week, and most of that is making tea.</p>
            <Button size="lg" asChild><a href="#start">Empty your shoebox</a></Button>
          </div>
          <div className="flex flex-col gap-2 border-line lg:border-s-2 lg:ps-7">
            <h2 className="m-0 font-display text-xl font-extrabold leading-tight">{columns[0]!.title}</h2>
            <p className="m-0 hyphens-auto text-fg-muted" lang="en">{columns[0]!.body}</p>
          </div>
          <div className="flex flex-col gap-6 border-line lg:border-s-2 lg:ps-7">
            {columns.slice(1).map((c, i) => (
              <div key={c.title} className={i ? "border-2 border-fg p-4" : ""}>
                <h2 className="m-0 mb-2 font-display text-xl font-extrabold leading-tight">{c.title}</h2>
                <p className="m-0 text-fg-muted">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
};

export default FrontPage;
