"use client";

import { useId, useState } from "react";
import { Button, Input } from "@yaykit/ui";

/* An opening shaped like a ticket. Signing up tears off the stub. */
const event = { name: "Night of the Long Table", when: "Friday 14 May, 19:00", where: "The Old Tram Depot", seats: 80 };

const TearOffTicket = () => {
  const id = useId();
  const [torn, setTorn] = useState(false);
  const facts = [["When", event.when], ["Where", event.where], ["Seats", `${event.seats}, all at one table`]];
  return (
    <section className="grid min-h-[40rem] place-items-center overflow-hidden bg-accent px-4 py-16 text-on-accent sm:px-8">
      <div className="flex w-full max-w-5xl flex-col drop-shadow-xl lg:flex-row">
        <div className="flex flex-1 flex-col justify-between gap-12 rounded-[28px] bg-surface p-7 text-fg sm:p-10">
          <h1 className="m-0 font-display text-[clamp(2.75rem,7.5vw,5.5rem)] font-extrabold leading-[0.9] tracking-[-0.05em] text-balance">{event.name}</h1>
          <dl className="m-0 grid gap-5 sm:grid-cols-3">
            {facts.map(([k, v]) => (
              <div key={k} className="border-t-2 border-fg pt-2">
                <dt className="text-sm text-fg-muted">{k}</dt>
                <dd className="m-0 font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div
          data-torn={torn ? "" : undefined}
          className="flex flex-col justify-center gap-4 rounded-[28px] border-dashed border-line bg-surface p-7 text-fg transition-[translate,rotate] duration-500 ease-pop max-lg:border-t-4 data-torn:max-lg:translate-y-5 data-torn:max-lg:rotate-1 motion-reduce:transition-none sm:p-10 lg:w-80 lg:border-s-4 data-torn:lg:translate-x-5 data-torn:lg:rotate-3"
        >
          {torn ? (
            <p role="status" className="m-0 flex flex-col gap-2">
              <span className="font-display text-5xl font-extrabold tracking-[-0.04em]">Seat 41</span>
              <span className="text-fg-muted">It&apos;s yours. We&apos;ve sent the menu to your inbox, so check for allergies.</span>
            </p>
          ) : (
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                setTorn(true); // send the address to your server here
              }}
            >
              <label htmlFor={id} className="font-display text-xl font-extrabold">Your email</label>
              <Input id={id} type="email" required autoComplete="email" placeholder="you@example.com" />
              <Button type="submit">Tear off my seat</Button>
              <p className="m-0 text-sm text-fg-muted">Free. One email, on the day.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default TearOffTicket;
