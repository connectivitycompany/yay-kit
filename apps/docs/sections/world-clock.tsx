"use client";

import { useEffect, useState } from "react";
import { WorldMap } from "@yaykit/ui";

/* Where you are, on a map, with the time on each wall right now. */
const studios = [
  { city: "Montréal", street: "4200 Rue Saint-Denis", zone: "America/Toronto", lat: 45.5, lng: -73.6, phone: "+1 514 555 0114" },
  { city: "Porto", street: "Rua do Almada 88", zone: "Europe/Lisbon", lat: 41.15, lng: -8.6, phone: "+351 220 000 114" },
  { city: "Osaka", street: "2-7 Nakazakicho", zone: "Asia/Tokyo", lat: 34.7, lng: 135.5, phone: "+81 6 0000 0114" },
];

const WorldClock = () => {
  // the time is only known in the browser
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const every = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(every);
  }, []);
  const hour = (zone: string) => Number(new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", hourCycle: "h23" }).format(now!));
  const state = (h: number) => (h < 7 ? "Asleep" : h < 9 ? "Making coffee" : h < 18 ? "At their desks" : h < 23 ? "Gone home" : "Asleep");
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <h2 className="m-0 max-w-[12em] font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance">Somebody&apos;s awake. Call that one.</h2>
        <WorldMap title="Our studios" markers={studios.map((s) => ({ lat: s.lat, lng: s.lng, label: s.city }))} className="[&_figcaption]:sr-only" />
        <ul className="m-0 grid list-none gap-8 p-0 sm:grid-cols-3">
          {studios.map((s) => {
            const h = now ? hour(s.zone) : 12, m = now ? now.getMinutes() : 0, up = h >= 9 && h < 18;
            return (
              <li key={s.city} className="flex items-start gap-4">
                <svg aria-hidden="true" viewBox="0 0 64 64" className="size-20 shrink-0" strokeLinecap="round" fill="none">
                  <circle cx="32" cy="32" r="29" className={up ? "fill-surface stroke-fg" : "fill-fg stroke-fg"} strokeWidth="4" />
                  <g className={up ? "stroke-fg" : "stroke-canvas"}><path d="M32 32V18" strokeWidth="5" transform={`rotate(${(h % 12) * 30 + m / 2} 32 32)`} /><path d="M32 32V11" strokeWidth="3" transform={`rotate(${m * 6} 32 32)`} /></g>
                </svg>
                <div className="flex flex-col gap-0.5">
                  <h3 className="m-0 font-display text-2xl font-extrabold">{s.city}</h3>
                  <p className="m-0 font-semibold tabular-nums">{now ? `${new Intl.DateTimeFormat("en-GB", { timeZone: s.zone, hour: "2-digit", minute: "2-digit" }).format(now)}. ${state(h)}` : "Checking the clock"}</p>
                  <p className="m-0 text-fg-muted">{s.street}</p>
                  <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="w-fit rounded-[4px] font-semibold underline underline-offset-4 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">{s.phone}</a>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default WorldClock;
