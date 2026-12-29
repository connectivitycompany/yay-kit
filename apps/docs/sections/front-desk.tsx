"use client";

import { useState } from "react";
import { Field, Input, cn } from "@yaykit/ui";

/* Questions answered at a hotel desk. Type one, or take a key from the rack. */
const answers = [
  { room: "101", topic: "Check-in", words: "early arrive luggage bags time late", a: "From three. Your bags are welcome from eight, and so is asking nicely for an earlier room." },
  { room: "102", topic: "Dogs", words: "dog pets cat animal", a: "Yes, and they get a bowl and a biscuit. Cats by arrangement with the hotel cat." },
  { room: "103", topic: "Parking", words: "car park garage charge electric", a: "Six spaces in the yard, two with a charger. Tell us when you book and one is yours." },
  { room: "201", topic: "Breakfast", words: "food eat morning vegan gluten coffee", a: "Seven to eleven, in the room with the piano. Vegan and gluten-free are on the same table as everything else." },
  { room: "202", topic: "Cancelling", words: "cancel refund change date money", a: "Free until noon the day before. After that we keep one night, unless it snowed." },
  { room: "203", topic: "Wi-Fi", words: "internet wifi password work laptop", a: "It's fast, and the password is on your key. The top floor is best for calls." },
];

const FrontDesk = () => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState("201");
  const words = query.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
  const fits = (x: (typeof answers)[number]) => words.some((w) => `${x.topic} ${x.words}`.toLowerCase().split(" ").some((k) => k.startsWith(w) || (k.length > 2 && w.startsWith(k))));
  const found = words.length ? answers.filter(fits) : answers;
  const now = found.find((x) => x.room === open) ?? found[0];
  return (
    <section className="overflow-hidden bg-sunken px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="flex flex-col gap-8">
          <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">Ask at the desk</h2>
          <Field label="What would you like to know?"><Input type="search" className="h-14 text-lg" placeholder="Can I bring the dog?" value={query} onChange={(e) => setQuery(e.target.value)} /></Field>
          <div role="status" className="relative min-h-[13rem] rounded-[24px] rounded-bl-[4px] bg-surface p-7 shadow-sticker">
            {now ? <><p className="m-0 mb-2 font-display text-2xl font-extrabold">{now.topic}</p><p className="m-0 max-w-[42ch] text-xl leading-relaxed">{now.a}</p></> : <p className="m-0 text-xl leading-relaxed">I&apos;d have to ask the manager. Write to <a href="mailto:desk@example.com" className="rounded-[4px] font-semibold underline underline-offset-4">desk@example.com</a> and you&apos;ll hear back today.</p>}
          </div>
        </div>
        {/* the rack of keys behind the desk */}
        <ul className="m-0 grid list-none grid-cols-3 gap-3 self-start rounded-[24px] bg-[#6b4327] p-4 sm:gap-4 sm:p-6">
          {answers.map((x) => {
            const here = found.includes(x), on = now?.room === x.room;
            return (
              <li key={x.room}>
                <button type="button" aria-pressed={on} disabled={!here} onClick={() => setOpen(x.room)} className="group flex h-44 w-full flex-col items-center rounded-[14px] bg-[#452916] px-1 pt-3 text-[#fff3e2] outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-[#ffd98a] disabled:opacity-45 sm:h-48">
                  <span className="text-sm font-semibold tabular-nums">{x.room}</span>
                  <span aria-hidden="true" className="mt-1 size-2 rounded-full bg-[#ffd98a]" />
                  <svg aria-hidden="true" viewBox="0 0 30 60" className={cn("h-[4.5rem] origin-top text-[#ffd98a] transition-[rotate] duration-500 ease-pop motion-reduce:transition-none", on && "rotate-[14deg]")} fill="none" stroke="currentColor" strokeWidth="4"><circle cx="15" cy="12" r="9" /><path d="M15 21v34M15 45h8M15 53h6" /></svg>
                  <span className={cn("mt-auto mb-2 rounded-[8px] px-2 py-0.5 text-sm font-bold sm:text-base", on && "bg-[#ffd98a] text-[#2b180b]")}>{x.topic}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default FrontDesk;
