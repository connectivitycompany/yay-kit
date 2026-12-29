"use client";

import { useState } from "react";
import { Button, Slider } from "@yaykit/ui";

/* Drag the day along: the sun moves, the sky changes and so does the line. */
const day = [
  { from: 5, sky: ["#f9c9a7", "#fbe7cf"], line: "The oven's been on since four", note: "First loaves at seven. Come early, they go quickly." },
  { from: 9, sky: ["#a9d8ee", "#eaf6f7"], line: "Coffee, and a seat by the window", note: "Cinnamon buns until they run out." },
  { from: 13, sky: ["#8fcdea", "#f7ecc9"], line: "Soup, with the end of the loaf", note: "Lunch until three, and no booking." },
  { from: 17, sky: ["#f0a27e", "#f7d9a8"], line: "Take tomorrow's breakfast home", note: "Everything on the shelf is half price from six." },
  { from: 21, sky: ["#1d2547", "#3d3f6e"], line: "The dough is asleep. So are we", note: "Order now and we'll put your name on a bag." },
];

const DayDial = () => {
  const [hour, setHour] = useState(10);
  const now = [...day].reverse().find((d) => hour >= d.from) ?? day[4]!;
  const dark = now.from === 21, t = (hour - 5) / 18;
  const clock = `${Math.floor(hour)}:${hour % 1 ? "30" : "00"}`;
  return (
    <section className={`relative isolate overflow-hidden px-5 pb-10 pt-20 transition-colors duration-500 sm:px-12 lg:pt-28 ${dark ? "text-white" : "text-[#1f1a17]"}`}>
      <div aria-hidden="true" className="absolute inset-0 -z-20" style={{ background: `linear-gradient(${now.sky[0]}, ${now.sky[1]} 75%)` }} />
      {/* the sun goes over and the moon takes its place */}
      <div aria-hidden="true" className={`absolute -z-10 size-32 -translate-x-1/2 rounded-full sm:size-44 ${dark ? "bg-[#f4efdc]" : "bg-[#ffd35c]"}`} style={{ left: `${64 + t * 28}%`, top: `${58 - Math.sin(t * Math.PI) * 50}%` }} />
      <div aria-hidden="true" className={`absolute inset-x-0 bottom-0 -z-10 h-24 rounded-t-[50%_100%] ${dark ? "bg-[#12172f]" : "bg-[#d9a066]"}`} />
      <div className="mx-auto flex min-h-[30rem] max-w-5xl flex-col justify-between gap-12">
        <div className="flex max-w-3xl flex-col items-start gap-6">
          <h1 aria-live="polite" className="m-0 font-display text-[clamp(2.75rem,7.5vw,6rem)] font-extrabold leading-[0.92] tracking-[-0.055em] text-balance">{now.line}</h1>
          <p className="m-0 text-xl font-medium">{now.note}</p>
          <Button size="lg" variant="paper" asChild><a href="#order">Order for {hour >= 18 ? "tomorrow" : "today"}</a></Button>
        </div>
        <div className="flex items-center gap-5 self-center rounded-full bg-surface px-6 py-3 text-fg shadow-sticker">
          <span className="w-14 font-display text-xl font-extrabold tabular-nums">{clock}</span>
          <Slider aria-label="Time of day" className="w-44 sm:w-80" min={5} max={23} step={0.5} value={[hour]} onValueChange={(v) => setHour(v[0] ?? 8)} getValueText={(v) => `${Math.floor(v)}:${v % 1 ? "30" : "00"}`} />
        </div>
      </div>
    </section>
  );
};

export default DayDial;
