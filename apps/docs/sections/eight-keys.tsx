"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@yaykit/ui";

/* Features on a keyboard. Every key has a note and something to say. */
const keys = [
  { note: "C", hz: 261.63, title: "Lessons at your pace", text: "Twelve minutes each. Stop halfway and it remembers the bar you were on." },
  { note: "D", hz: 293.66, title: "It listens", text: "Play along and it hears which notes were late. It says so kindly." },
  { note: "E", hz: 329.63, title: "Songs you know", text: "Nine hundred of them, from lullabies to the one from that advert." },
  { note: "F", hz: 349.23, title: "Any old piano", text: "Grandma's upright works. So does the folding one under your bed." },
  { note: "G", hz: 392, title: "Slow it down", text: "Half speed, same pitch. Loop the four bars that keep going wrong." },
  { note: "A", hz: 440, title: "Real teachers", text: "Send a recording on Sunday, get notes back by Tuesday from a person." },
  { note: "B", hz: 493.88, title: "Play together", text: "Two pianos, two houses, one song. We take care of the delay." },
  { note: "C", hz: 523.25, title: "First month free", text: "And if you stop, your recordings are still yours." },
];
const black = [0, 1, 3, 4, 5];
const colours = ["#d94f35", "#e58a2f", "#e7b93a", "#6a9b4c", "#2f8f83", "#3f74b5", "#6d5aa8", "#b34d85"];

const EightKeys = () => {
  const [at, setAt] = useState<number | null>(null);
  const [quiet, setQuiet] = useState(false);
  const sound = useRef<AudioContext | null>(null);
  useEffect(() => () => { void sound.current?.close(); }, []);
  const play = (i: number) => {
    setAt(i);
    if (quiet || typeof AudioContext === "undefined") return;
    const ac = (sound.current ??= new AudioContext()), now = ac.currentTime;
    void ac.resume();
    // a struck string: the higher parts die away first
    [1, 2, 3, 4].forEach((h) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = keys[i]!.hz * h; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.16 / h ** 1.6, now + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6 / h); o.connect(g).connect(ac.destination); o.start(now); o.stop(now + 1.7 / h); });
  };
  const k = at === null ? null : keys[at]!;
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 lg:min-h-52 lg:grid-cols-2 lg:gap-16">
          <h2 className="m-0 max-w-[12ch] font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Eight reasons, one octave</h2>
          <div aria-live="polite" className="min-h-40">{k ? <><h3 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">{k.title}</h3><p className="m-0 mt-3 max-w-[36ch] text-xl">{k.text}</p></> : <p className="m-0 max-w-[30ch] text-xl text-fg-muted">Press a key. Each one plays its note and tells you something about us.</p>}</div>
        </div>
        <div className="relative mt-8 rounded-t-[14px] bg-[#1f1b19] px-2 pt-8 sm:px-4">
          <span aria-hidden="true" className="absolute inset-x-2 top-6 h-2 bg-[#a3322a] sm:inset-x-4" />
          <div role="group" aria-label="Piano keys" className="relative flex gap-[3px]">
            {keys.map((x, i) => (
              <button key={i} type="button" aria-pressed={at === i} aria-label={`${x.note}, ${x.title}`} onClick={() => play(i)} className={cn("flex h-56 min-w-0 flex-1 cursor-pointer items-end justify-center rounded-b-[10px] pb-5 font-display text-xl font-extrabold text-[#23201d] outline-none transition-[background-color,box-shadow,translate] [transition-duration:300ms,150ms,150ms] focus-visible:z-2 focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-dashed focus-visible:outline-[#23201d] motion-reduce:transition-none sm:h-72", at === i ? "translate-y-1 shadow-[inset_0_-4px_0_rgb(0_0_0/0.18)]" : "bg-[#fffdf6] shadow-[inset_0_-14px_0_#ddd5c4] hover:bg-[#f7efdd]")} style={at === i ? { background: colours[i] } : undefined}><span className={cn("grid size-10 place-items-center rounded-full", at === i && "bg-white")}>{x.note}</span></button>
            ))}
            {black.map((b) => <span key={b} aria-hidden="true" className="pointer-events-none absolute top-0 z-1 h-[56%] w-[7%] -translate-x-1/2 rounded-b-[7px] bg-[#23201d] shadow-[inset_0_-8px_0_#4a423c,inset_3px_0_0_#3b3430]" style={{ left: `${(b + 1) * 12.5}%` }} />)}
          </div>
        </div>
        <label className="mt-6 inline-flex min-h-11 cursor-pointer items-center gap-3 font-semibold"><input type="checkbox" checked={!quiet} onChange={(e) => setQuiet(!e.target.checked)} className="size-5 accent-(--yay-color-primary)" />Sound</label>
      </div>
    </section>
  );
};

export default EightKeys;
