"use client";

import { useState } from "react";
import { Button, Slider } from "@yaykit/ui";

/* A player you tune like a radio. Between stations there's only hiss. */
const LOW = 88;
const HIGH = 108;
const stations = [
  { at: 89.4, name: "Radio Slow", show: "Long songs for short drives", host: "Ines Duarte" },
  { at: 93.1, name: "Kitchen FM", show: "Soup, live at eleven", host: "Tom Achebe" },
  { at: 97.6, name: "Night Bus", show: "Requests from the back seat", host: "Lena Fischer" },
  { at: 101.2, name: "Harbour 101", show: "Shipping news with a band", host: "Marit Solheim" },
  { at: 105.8, name: "The Attic", show: "Records nobody returned", host: "Omar Haddad" },
];
const place = (f: number) => `${(((f - LOW) / (HIGH - LOW)) * 100).toFixed(2)}%`;

const RadioDial = () => {
  const [freq, setFreq] = useState(97.6);
  const [playing, setPlaying] = useState(true);
  const near = stations.reduce((a, b) => (Math.abs(b.at - freq) < Math.abs(a.at - freq) ? b : a));
  const signal = Math.max(0, 1 - Math.abs(near.at - freq) / 0.8);
  const tuned = signal > 0.5;
  return (
    <div className="grid min-h-dvh items-center bg-primary px-4 py-8 text-fg sm:px-10">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-7 rounded-[32px] bg-surface p-5 shadow-sticker-lift sm:p-9">
        <div aria-hidden="true" className="grid h-36 grid-cols-[repeat(24,1fr)] items-center gap-y-1 rounded-[18px] bg-sunken px-5 py-4 sm:h-48">
          {Array.from({ length: 168 }, (_, i) => {
            const x = i % 24;
            const y = Math.floor(i / 24);
            const wave = Math.abs(Math.sin(x * 0.55 + near.at) * 2.6);
            const lit = playing && tuned && Math.abs(y - 3) <= wave;
            return <span key={i} className={`justify-self-center rounded-full transition-[width,height,background-color] duration-500 ease-settle motion-reduce:transition-none ${lit ? "size-2.5 bg-accent sm:size-3.5" : "size-1.5 bg-fg/35"}`} />;
          })}
        </div>
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0" role="status">
            <h1 className="m-0 font-display text-3xl font-extrabold leading-tight tracking-[-0.04em] sm:text-4xl">{tuned ? near.name : "Hiss"}</h1>
            <p className="m-0 text-fg-muted">{tuned ? `${near.show}, with ${near.host}` : "Nothing here. Keep turning."}</p>
          </div>
          <Button size="lg" className="w-28 shrink-0 px-0" onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</Button>
        </div>
        <div className="flex flex-col gap-4">
          <p className="m-0 font-display text-6xl font-extrabold tracking-[-0.05em] tabular-nums">{freq.toFixed(1)}<span className="ms-2 text-lg tracking-normal text-fg-muted">FM</span></p>
          <div aria-hidden="true" className="relative mx-3.5 h-12">
            {Array.from({ length: 41 }, (_, i) => <span key={i} className={`absolute bottom-0 w-0.5 -translate-x-1/2 bg-fg-muted ${i % 10 ? "h-2.5" : "h-5"}`} style={{ left: `${i * 2.5}%` }} />)}
            {[88, 93, 98, 103, 108].map((n) => <span key={n} className="absolute top-0 -translate-x-1/2 text-sm font-semibold tabular-nums" style={{ left: place(n) }}>{n}</span>)}
            <span className="absolute inset-y-0 w-1 -translate-x-1/2 rounded-full bg-accent" style={{ left: place(freq) }} />
          </div>
          <Slider value={[freq]} min={LOW} max={HIGH} step={0.1} onValueChange={([v]) => setFreq(Number(v!.toFixed(1)))} thumbLabels={["Tune"]} getValueText={(v) => `${v.toFixed(1)} FM`} />
        </div>
        <ul aria-label="Saved stations" className="m-0 grid list-none grid-cols-5 gap-2 p-0">
          {stations.map((s, i) => (
            <li key={s.at}>
              <button type="button" aria-pressed={freq === s.at} aria-label={`${i + 1}, ${s.name}`} onClick={() => setFreq(s.at)} className="grid h-12 w-full cursor-pointer place-items-center rounded-[12px] bg-sunken font-display text-lg font-extrabold outline-none transition-[translate,background-color] aria-pressed:translate-y-0.5 aria-pressed:bg-accent aria-pressed:text-on-accent focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none">{i + 1}</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default RadioDial;
