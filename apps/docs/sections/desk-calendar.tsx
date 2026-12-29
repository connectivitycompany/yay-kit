"use client";

import { useEffect, useState } from "react";
import { Button, Field, Input, cn } from "@yaykit/ui";

/* Book a visit on a tear-off calendar: flip to a day, circle a time, leave a name. */
const times = ["09:30", "11:00", "14:00", "15:30"];
/** Which times are gone. Swap this for your own bookings. */
const taken = (d: Date, i: number) => (d.getDate() * 3 + i * 5) % 4 === 0;
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", o).format(d);
const move = (d: Date, step: number) => {
  const next = new Date(d);
  do next.setDate(next.getDate() + step); while (next.getDay() === 0 || next.getDay() === 6);
  return next;
};

const DeskCalendar = () => {
  // days start in the browser, so the first page is never yesterday
  const [first, setFirst] = useState<Date | null>(null);
  const [day, setDay] = useState<Date | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [wrong, setWrong] = useState("");
  const [booked, setBooked] = useState(false);
  useEffect(() => { const d = move(new Date(), 1); setFirst(d); setDay(d); }, []);
  const flip = (step: number) => { setDay(move(day!, step)); setTime(null); setWrong(""); };
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-5xl items-center gap-14 lg:grid-cols-2">
        <div className="mx-auto w-full max-w-sm">
          <div className="flex h-12 items-center justify-around rounded-t-[22px] bg-primary px-16">{[0, 1].map((i) => <span key={i} aria-hidden="true" className="h-9 w-3 -translate-y-4 rounded-full bg-fg" />)}</div>
          <div aria-live="polite" className="grid min-h-[20rem] place-items-center rounded-b-[22px] border-2 border-t-0 border-line bg-surface shadow-[0_8px_0_-2px_var(--yay-color-surface),0_9px_0_-1px_var(--yay-color-line),0_16px_0_-4px_var(--yay-color-surface),0_17px_0_-3px_var(--yay-color-line)]">
            {day ? (
              <p key={day.toDateString()} className="m-0 flex flex-col items-center text-center transition-[opacity,translate] duration-300 ease-settle starting:-translate-y-4 starting:opacity-0 motion-reduce:transition-none">
                <span className="text-xl font-semibold">{fmt(day, { weekday: "long" })}</span>
                <span className="font-display text-[9rem] font-extrabold leading-[0.95] tracking-[-0.07em] text-primary tabular-nums">{day.getDate()}</span>
                <span className="text-xl font-semibold">{fmt(day, { month: "long", year: "numeric" })}</span>
              </p>
            ) : <p className="m-0 text-fg-muted">Finding the next free day</p>}
          </div>
          <div className="mt-9 flex justify-between"><Button variant="paper" disabled={!day || !first || day <= first} onClick={() => flip(-1)}>Day before</Button><Button variant="paper" disabled={!day} onClick={() => flip(1)}>Day after</Button></div>
        </div>
        {booked && day ? (
          <div role="status" className="flex flex-col items-start gap-5">
            <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">See you then, {name.trim()}</h2>
            <p className="m-0 text-xl text-fg-muted">{fmt(day, { weekday: "long", day: "numeric", month: "long" })} at {time}. Ring the lower bell, the upper one is decorative.</p>
            <Button variant="ghost" onClick={() => { setBooked(false); setTime(null); }}>Change it</Button>
          </div>
        ) : (
          <form noValidate className="flex flex-col gap-7" onSubmit={(e) => { e.preventDefault(); if (!time) setWrong("Circle a time first."); else if (!name.trim()) setWrong("Who should we expect?"); else setBooked(true); }}>
            <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance">Come and see the workshop</h2>
            <div role="group" aria-label="Time" className="grid grid-cols-2 gap-3">
              {times.map((t, i) => {
                const gone = !day || taken(day, i);
                return <button key={t} type="button" disabled={gone} aria-pressed={time === t} onClick={() => { setTime(t); setWrong(""); }} className={cn("relative h-14 font-display text-2xl font-extrabold tabular-nums outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus", gone && "text-fg-muted line-through decoration-2")}>{t}{gone ? <span className="sr-only"> (taken)</span> : null}<svg aria-hidden="true" viewBox="0 0 120 50" preserveAspectRatio="none" className="absolute inset-0 size-full text-primary" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"><path pathLength="1" d="M96 9C70 0 20 4 10 22S40 48 68 46s48-14 40-28S70 4 44 8" strokeDasharray="1" strokeDashoffset={time === t ? 0 : 1} opacity={time === t ? 1 : 0} style={{ transition: "stroke-dashoffset 450ms" }} /></svg></button>;
              })}
            </div>
            <Field label="Your name" error={wrong || undefined}><Input autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); setWrong(""); }} /></Field>
            <Button type="submit" size="lg" className="self-start">Book the visit</Button>
          </form>
        )}
      </div>
    </section>
  );
};

export default DeskCalendar;
