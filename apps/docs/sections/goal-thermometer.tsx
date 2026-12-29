"use client";

import { useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* A fundraiser on the village-hall thermometer. Pick an amount and watch where it takes it. */
const goal = 20000, before = 13240;
const marks = [{ at: 5000, what: "New roof felt" }, { at: 10000, what: "Heating that works" }, { at: 15000, what: "A ramp at the side door" }, { at: 20000, what: "A piano, in tune" }];
const amounts = [15, 40, 100, 500];
const euro = (n: number) => `€${n.toLocaleString("en")}`;

const GoalThermometer = () => {
  const [pick, setPick] = useState(40);
  const [given, setGiven] = useState(0);
  const raised = before + given, y = (n: number) => 330 - (Math.min(n, goal) / goal) * 300, next = marks.find((m) => m.at > raised);
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[minmax(0,26rem)_1fr] lg:gap-24">
        <svg viewBox="0 0 400 430" role="img" aria-label={`${euro(raised)} raised of ${euro(goal)}`} className="order-2 mx-auto block w-full max-w-md text-fg md:order-1">
          <path d="M62 34a28 28 0 0 1 56 0v300a50 50 0 1 1-56 0z" className="fill-surface stroke-fg" strokeWidth="5" />
          <rect x="74" width="32" rx="0" className="fill-danger transition-[y,height] duration-1000 ease-settle motion-reduce:transition-none" style={{ y: `${y(raised)}px`, height: `${376 - y(raised)}px` }} /><circle cx="90" cy="376" r="38" className="fill-danger" /><path d="M66 364a28 28 0 0 1 14-16" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="6" strokeLinecap="round" />
          <rect x="74" width="32" className="fill-danger/35 transition-[y,height] duration-500 ease-settle motion-reduce:transition-none" style={{ y: `${y(raised + pick)}px`, height: `${y(raised) - y(raised + pick)}px` }} />
          {Array.from({ length: 21 }, (_, i) => <path key={i} d={`M118 ${330 - i * 15}h${i % 5 ? 9 : 20}`} stroke="currentColor" strokeWidth="3" />)}
          {marks.map((m) => <g key={m.at} className={cn("transition-opacity duration-500", raised < m.at && "opacity-70")}><text x="150" y={y(m.at) + 1} className="fill-fg font-display text-[20px] font-extrabold">{euro(m.at)}</text><text x="150" y={y(m.at) + 21} className="fill-fg text-[16px]" textDecoration={raised >= m.at ? "line-through" : undefined}>{m.what}</text></g>)}
        </svg>
        <div className="order-1 md:order-2">
          <h2 className="m-0 max-w-[12ch] font-display text-[clamp(2.25rem,6vw,4.500rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">It&apos;s getting warmer</h2>
          <p className="m-0 mt-5 max-w-[36ch] text-xl text-fg-muted">The hall has hosted every wedding, wake and wrestling match since 1952. It needs a hand.</p>
          <p aria-live="polite" className="m-0 mt-8 font-display text-[clamp(2.5rem,5vw,3.750rem)] font-extrabold leading-none tracking-[-0.04em] tabular-nums">{euro(raised)}</p>
          <p className="m-0 mt-2 text-lg">{next ? <>{euro(next.at - raised)} until “{next.what.toLowerCase()}”</> : "All of it. Thank you!"}</p>
          <div role="group" aria-label="How much?" className="mt-7 flex flex-wrap gap-2">{amounts.map((a) => <button key={a} type="button" aria-pressed={pick === a} onClick={() => setPick(a)} className={cn("h-13 min-w-20 cursor-pointer rounded-sticker border-2 px-5 text-lg font-bold outline-none transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-dashed focus-visible:outline-focus", pick === a ? "border-fg bg-fg text-surface" : "border-line bg-surface hover:border-fg-muted")}>{euro(a)}</button>)}</div>
          <Button size="lg" className="mt-4" onClick={() => setGiven(given + pick)}>Give {euro(pick)}</Button>
        </div>
      </div>
    </section>
  );
};

export default GoalThermometer;
