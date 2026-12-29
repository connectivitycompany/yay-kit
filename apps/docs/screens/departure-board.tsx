"use client";

import { useEffect, useRef, useState } from "react";
import { SegmentedControl, useCalm } from "@yaykit/ui";

/* A station board with letters that flip into place. */
const boards = {
  out: [
    { time: "09:12", place: "Porto", track: "4", note: "On time. Quiet coach at the front." },
    { time: "09:27", place: "Ghent", track: "11", note: "Leaves 6 minutes late, a door is being stubborn." },
    { time: "09:40", place: "Bergen", track: "2", note: "On time. Sit on the left for the fjord." },
    { time: "10:05", place: "Trieste", track: "7", note: "On time. Change at Venice for the coast." },
    { time: "10:18", place: "Lyon", track: "1", note: "Full. Seats without a booking are in coach 9." },
  ],
  in: [
    { time: "09:08", place: "Basel", track: "3", note: "Just in. Doors open on the right." },
    { time: "09:31", place: "Krakow", track: "8", note: "On time after nine hours. Bring coffee." },
    { time: "09:44", place: "Utrecht", track: "11", note: "Two minutes early, which never happens." },
    { time: "09:59", place: "Malmo", track: "5", note: "On time. Bikes come off at the back." },
    { time: "10:22", place: "Seville", track: "2", note: "Expected 10:31. Slow through the hills." },
  ],
};
const letters = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:";

const Flaps = ({ text, length, wait = 0 }: { text: string; length: number; wait?: number }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const calm = useCalm(ref);
  const goal = text.toUpperCase().padEnd(length).slice(0, length);
  const [shown, setShown] = useState(goal);
  useEffect(() => {
    if (calm) return setShown(goal);
    let id: ReturnType<typeof setInterval>;
    const t = setTimeout(() => {
      id = setInterval(() => {
        setShown((now) => {
          if (now === goal) {
            clearInterval(id);
            return now;
          }
          return [...goal].map((c, i) => (now[i] === c ? c : letters[(letters.indexOf(now[i]!) + 1) % letters.length]!)).join("");
        });
      }, 32);
    }, wait);
    return () => {
      clearTimeout(t);
      clearInterval(id);
    };
  }, [goal, calm, wait]);
  return (
    <span ref={ref} aria-hidden="true" className="flex gap-0.5">
      {[...shown].map((c, i) => (
        <span key={i} className="relative grid h-9 w-[1.15rem] place-items-center overflow-hidden rounded-[4px] bg-canvas font-mono text-lg font-bold text-fg sm:h-14 sm:w-9 sm:text-3xl">
          {c}
          <span className="absolute inset-x-0 top-1/2 h-px bg-fg/20" />
        </span>
      ))}
    </span>
  );
};

const DepartureBoard = () => {
  const [way, setWay] = useState<"out" | "in">("out");
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="min-h-dvh bg-canvas px-3 py-8 text-fg sm:px-10 sm:py-12">
      <div className="mx-auto flex max-w-3xl flex-col gap-7">
        <header className="flex flex-wrap items-end justify-between gap-4 px-2">
          <h1 className="m-0 font-display text-4xl font-extrabold leading-none tracking-[-0.04em] sm:text-6xl">{way === "out" ? "Leaving soon" : "Coming in"}</h1>
          <SegmentedControl aria-label="Show" value={way} onValueChange={(v) => { setWay(v as "out" | "in"); setOpen(null); }} options={[{ value: "out", label: "Departures" }, { value: "in", label: "Arrivals" }]} />
        </header>
        <div className="rounded-[20px] bg-fg p-2 text-canvas shadow-sticker-lift sm:p-5">
          <ul className="m-0 flex list-none flex-col p-0">
            {boards[way].map((t, i) => (
              <li key={i} className="border-b border-canvas/25 last:border-0">
                <button type="button" aria-expanded={open === i} aria-controls={`note-${i}`} onClick={() => setOpen(open === i ? null : i)} className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] px-1 py-2.5 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-canvas sm:gap-5 sm:px-2 sm:py-3.5">
                  <span className="sr-only">{t.time}, {t.place}, platform {t.track}</span>
                  <Flaps text={t.time} length={5} wait={i * 70} />
                  <Flaps text={t.place} length={7} wait={i * 70 + 40} />
                  <Flaps text={t.track.padStart(2)} length={2} wait={i * 70 + 80} />
                </button>
                <p id={`note-${i}`} hidden={open !== i} className="m-0 px-2 pb-4 text-lg">{t.note}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="m-0 px-2 text-fg-muted">Time, place, platform. Tap a train to hear more about it.</p>
      </div>
    </div>
  );
};

export default DepartureBoard;
