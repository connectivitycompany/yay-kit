"use client";

import { useState } from "react";
import { Button } from "@yaykit/ui";

/* Reviews in a guest book, two to a spread. Turn the page. */
const entries = [
  { text: "We came for one night and asked about the winter. The bath has a view of the goats.", who: "Ines and Paul", stay: "Room 3, October" },
  { text: "Slept like a stone. The bread is a problem, in that I now think about it daily.", who: "Hanneke", stay: "Room 1, September" },
  { text: "Our son has named every chicken. Please keep the names up to date.", who: "The Okafors", stay: "The barn, August" },
  { text: "No television, no regrets. Somebody had left a very good book by the stove.", who: "Mads", stay: "Room 2, June" },
  { text: "It rained for three days and I'd book the rain again.", who: "Priya", stay: "Room 3, April" },
  { text: "They drove out to fetch us when the bus didn't come. With tea.", who: "Lou and Sam", stay: "Room 4, March" },
];

const GuestBook = () => {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(entries.length / 2);
  return (
    <section className="overflow-hidden bg-primary px-4 py-20 text-on-primary sm:px-12 lg:py-28">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">Left on the hall table</h2>
        <div aria-live="polite" className="relative grid rounded-[14px] bg-surface text-fg shadow-sticker-lift md:grid-cols-2">
          {/* the spine */}
          <span aria-hidden="true" className="absolute inset-y-0 left-1/2 hidden w-16 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgb(var(--yay-shadow-ink)/0.18),transparent)] md:block" />
          {entries.slice(page * 2, page * 2 + 2).map((e, i) => (
            <figure key={e.who} className={`m-0 flex min-h-[19rem] flex-col justify-between gap-8 p-7 transition-[opacity,rotate] duration-500 ease-settle motion-reduce:transition-none starting:opacity-0 sm:p-12 ${i ? "border-t-2 border-dashed border-line md:border-t-0 starting:rotate-1" : "starting:-rotate-1"}`}>
              <blockquote className="m-0 font-display text-2xl font-bold leading-snug tracking-[-0.02em] sm:text-[1.75rem]">{e.text}</blockquote>
              <figcaption className="flex flex-col"><strong className="text-lg">{e.who}</strong><span className="text-fg-muted">{e.stay}</span></figcaption>
            </figure>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Button variant="paper" disabled={page === 0} onClick={() => setPage(page - 1)}>Back a page</Button>
          <span className="order-first w-full text-center font-semibold tabular-nums sm:order-none sm:w-auto">{page * 2 + 1} and {page * 2 + 2} of {entries.length}</span>
          <Button variant="paper" disabled={page === pages - 1} onClick={() => setPage(page + 1)}>Turn the page</Button>
        </div>
      </div>
    </section>
  );
};

export default GuestBook;
