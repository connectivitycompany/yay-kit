"use client";

import { useEffect, useState } from "react";
import { Button } from "@yaykit/ui";

/* Opening hours with a door sign that knows what time it is where you are. */
const zone = "Europe/Lisbon";
const place = { street: "Rua da Bica 21", city: "Lisbon", phone: "+351 210 000 000" };
/** Minutes after midnight, Sunday first. null = closed. */
const hours: ([number, number] | null)[] = [null, null, [600, 1080], [600, 1080], [600, 1200], [600, 1200], [540, 840]];
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

const shopTime = () => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "long", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  return { day: days.indexOf(parts.weekday!), minute: Number(parts.hour) * 60 + Number(parts.minute) };
};

const status = ({ day, minute }: { day: number; minute: number }) => {
  const today = hours[day];
  if (today && minute >= today[0] && minute < today[1]) return { open: true, line: `Come in. We're here until ${clock(today[1])}.` };
  for (let i = 0; i < 8; i++) {
    const d = (day + i) % 7, h = hours[d];
    if (h && (i > 0 || minute < h[0])) return { open: false, line: `Back ${i === 0 ? "today" : i === 1 ? "tomorrow" : `on ${days[d]}`} at ${clock(h[0])}.` };
  }
  return { open: false, line: "Back soon." };
};

const DoorSign = () => {
  // the time is only known in the browser, so the sign turns over once it loads
  const [now, setNow] = useState<{ day: number; minute: number } | null>(null);
  useEffect(() => {
    const tick = () => setNow(shopTime());
    tick();
    const every = setInterval(tick, 30_000);
    return () => clearInterval(every);
  }, []);
  const s = now && status(now);
  return (
    <section className="grid items-center gap-14 overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:grid-cols-2 lg:px-20 lg:py-28">
      <div className="flex flex-col items-center">
        <svg aria-hidden="true" viewBox="0 0 200 70" className="-mb-1 w-52 text-fg-muted" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="100" cy="8" r="5" fill="currentColor" /><path d="M100 8L22 70M100 8l78 62" /></svg>
        <div className={`flex w-full max-w-md origin-top flex-col items-center gap-2 rounded-[26px] border-[6px] border-edge px-6 py-10 text-center shadow-sticker-lift transition-[rotate,background-color] duration-700 ease-pop motion-reduce:transition-none ${!s ? "rotate-3 bg-sunken text-fg" : s.open ? "-rotate-2 bg-success text-on-success" : "rotate-2 bg-fg text-canvas"}`}>
          <p role="status" className="m-0 flex flex-col gap-2">
            <span className="font-display text-7xl font-extrabold tracking-[-0.05em] sm:text-8xl">{s ? (s.open ? "Open" : "Closed") : "Hello"}</span>
            <span className="text-lg font-semibold">{s ? s.line : "Checking the clock."}</span>
          </p>
        </div>
      </div>
      <div className="flex max-w-lg flex-col gap-8">
        <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">The door sticks. Push.</h2>
        <dl className="m-0 flex flex-col">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <div key={d} data-today={now?.day === d ? "" : undefined} className="flex justify-between gap-4 rounded-[10px] px-3 py-1.5 tabular-nums data-today:bg-accent data-today:font-bold data-today:text-on-accent">
              <dt>{days[d]}{now?.day === d ? <span className="sr-only"> (today)</span> : null}</dt>
              <dd className="m-0">{hours[d] ? `${clock(hours[d]![0])} to ${clock(hours[d]![1])}` : "Closed"}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button asChild><a href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(`${place.street}, ${place.city}`)}`} target="_blank" rel="noreferrer">Find the way<span className="sr-only"> (opens in a new tab)</span></a></Button>
          <address className="not-italic text-fg-muted">{place.street}, {place.city}<br /><a href={`tel:${place.phone.replace(/\s/g, "")}`} className="rounded-[4px] underline underline-offset-4">{place.phone}</a></address>
        </div>
      </div>
    </section>
  );
};

export default DoorSign;
