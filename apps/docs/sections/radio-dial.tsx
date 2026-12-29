"use client";

import { useState } from "react";
import { Button, Slider, cn } from "@yaykit/ui";

/* Tune the radio, and the headline changes with the station. Between stations there's only noise. */
const stations = [
  { at: 89, name: "Night Kitchen", head: "Songs for washing up", text: "Slow records and a warm voice, until the last plate is dry." },
  { at: 95, name: "Harbour FM", head: "News you can finish", text: "Ten minutes, twice a day. Then we play something and leave you alone." },
  { at: 102, name: "Radio Garage", head: "Louder than the drill", text: "Four hours of guitars, chosen by a person who fixes bikes." },
];

const RadioDial = () => {
  const [mhz, setMhz] = useState(95);
  const near = stations.find((s) => Math.abs(s.at - mhz) <= 0.7);
  return (
    <section className="overflow-hidden bg-canvas px-5 py-16 text-fg sm:px-12 lg:py-24">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <div aria-live="polite" className="flex min-h-64 flex-col justify-end sm:min-h-72">
          <h1 className={cn("m-0 max-w-[13ch] font-display text-[clamp(2.75rem,9vw,7rem)] font-extrabold leading-[0.9] tracking-[-0.055em]", !near && "text-fg-muted/50 blur-[3px]")}>{near ? near.head : "Shhhkrrrsh"}</h1>
          <p className="m-0 mt-5 max-w-[40ch] text-xl text-fg-muted">{near ? near.text : "Nothing here. Keep turning."}</p>
        </div>
        <div className="rounded-[26px] bg-[#8a4b2a] p-4 text-[#2a1b10] shadow-sticker-lift sm:p-6">
          <div className="rounded-[16px] bg-[#f6e6c2] px-5 pb-5 pt-6 sm:px-9">
            <div aria-hidden="true" className="relative mx-3.5 h-16">
              {Array.from({ length: 21 }, (_, i) => <span key={i} className={cn("absolute bottom-0 w-0.5 -translate-x-1/2 bg-[#2a1b10]", i % 5 ? "h-3 opacity-50" : "h-6")} style={{ left: `${i * 5}%` }} />)}
              {[88, 93, 98, 103, 108].map((n) => <span key={n} className="absolute top-1 -translate-x-1/2 font-display font-bold tabular-nums" style={{ left: `${((n - 88) / 20) * 100}%` }}>{n}</span>)}
              <span className="absolute -bottom-1 top-0 w-1 -translate-x-1/2 rounded-full bg-[#c4331f]" style={{ left: `${((mhz - 88) / 20) * 100}%` }} />
            </div>
            <Slider aria-label="Tune the radio" min={88} max={108} step={0.1} value={[mhz]} onValueChange={([n]) => setMhz(n!)} getValueText={(n) => `${n.toFixed(1)} megahertz`} />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 px-1">
            <div className="flex flex-wrap gap-2">{stations.map((s) => <button key={s.name} type="button" aria-pressed={near === s} onClick={() => setMhz(s.at)} className={cn("min-h-11 cursor-pointer rounded-[10px] border-0 px-4 font-semibold outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-dashed focus-visible:outline-[#f6e6c2]", near === s ? "bg-[#2a1b10] text-[#f6e6c2]" : "bg-[#f6e6c2] text-[#2a1b10]")}>{s.name}</button>)}</div>
            <Button asChild><a href="#listen">Listen live</a></Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RadioDial;
