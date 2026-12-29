"use client";

import { useRef } from "react";
import { useCalm, useScrollProgress } from "@yaykit/ui";

/* Customers as stamps in a passport. They land one by one as you scroll. */
const stamps = [
  { name: "Fjord Radio", place: "Bergen", shape: "round", tone: "text-primary", turn: -9 },
  { name: "Casa Limón", place: "Seville", shape: "box", tone: "text-danger", turn: 5 },
  { name: "Halfway Books", place: "Leeds", shape: "oval", tone: "text-fg", turn: -4 },
  { name: "Atelier Nuit", place: "Lyon", shape: "box", tone: "text-primary", turn: 8 },
  { name: "Tram 28 Coffee", place: "Lisbon", shape: "round", tone: "text-fg", turn: 6 },
  { name: "Moss & Daughters", place: "Galway", shape: "oval", tone: "text-danger", turn: -7 },
  { name: "Kiosk Nine", place: "Vienna", shape: "box", tone: "text-fg", turn: -3 },
  { name: "Blue Door Yoga", place: "Athens", shape: "round", tone: "text-primary", turn: 4 },
];
const shapes: Record<string, string> = { round: "size-36 rounded-full sm:size-44", box: "h-28 w-40 rounded-[10px] sm:h-32 sm:w-48", oval: "h-28 w-40 rounded-[50%] sm:h-32 sm:w-52" };

const PassportStamps = () => {
  const ref = useRef<HTMLUListElement>(null);
  const seen = useScrollProgress(ref), calm = useCalm(ref);
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="m-0 mb-10 max-w-[13em] font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance">Been around. Eight towns and still travelling.</h2>
        <ul ref={ref} className="m-0 grid list-none grid-cols-2 place-items-center gap-x-3 gap-y-6 rounded-[28px] border-2 border-line bg-surface px-3 py-10 sm:grid-cols-3 lg:grid-cols-4 lg:px-10">
          {stamps.map((s, i) => {
            const landed = calm || seen > 0.14 + i * 0.045;
            return (
              <li key={s.name} style={{ rotate: `${s.turn}deg` }} className={`${s.tone} transition-[scale,opacity] duration-300 ease-pop motion-reduce:transition-none ${landed ? "scale-100 opacity-100" : "scale-[1.35] opacity-0"}`}>
                <div className={`grid max-w-[37vw] place-items-center border-[5px] border-double border-current p-3 text-center ${shapes[s.shape]}`}>
                  <span className="flex flex-col gap-0.5"><strong className="font-display text-lg font-extrabold leading-[1.05] sm:text-xl">{s.name}</strong><span className="text-sm font-semibold">{s.place}</span></span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default PassportStamps;
