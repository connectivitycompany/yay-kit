"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Button } from "@yaykit/ui";

/* A wind-up timer. Drag it round, or use the arrow keys, then let it tick. */
const presets = [{ name: "Tea", min: 4 }, { name: "Egg", min: 7 }, { name: "Pasta", min: 11 }, { name: "Nap", min: 20 }];
const show = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const KitchenTimer = () => {
  const [left, setLeft] = useState(7 * 60);
  const [running, setRunning] = useState(false);
  const [rang, setRang] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    if (!running) return;
    const end = Date.now() + left * 1000;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (!s) {
        setRunning(false);
        setRang(true);
      }
    }, 250);
    return () => clearInterval(id);
    // the end time is fixed when it starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const wind = (seconds: number) => {
    setRunning(false);
    setRang(false);
    setLeft(Math.max(0, Math.min(3600, seconds)));
  };
  const angle = (e: ReactPointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    return (Math.atan2(e.clientY - b.y - b.height / 2, e.clientX - b.x - b.width / 2) * 180) / Math.PI;
  };
  const move = (e: ReactPointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const a = angle(e);
    const by = ((a - last.current + 540) % 360) - 180;
    // turning right winds it up, one whole turn is an hour
    const minutes = Math.round(by / 6);
    if (!minutes) return;
    last.current = a;
    wind(Math.round(left / 60 + minutes) * 60);
  };
  const keys = (e: ReactKeyboardEvent) => {
    const step = { ArrowUp: 60, ArrowRight: 60, ArrowDown: -60, ArrowLeft: -60, PageUp: 600, PageDown: -600 }[e.key];
    if (step) wind(Math.round(left / 60) * 60 + step);
    else if (e.key === "Home") wind(0);
    else if (e.key === "End") wind(3600);
    else return;
    e.preventDefault();
  };

  return (
    <div className="grid min-h-dvh place-items-center bg-accent px-5 py-8 text-on-accent">
      <div className="flex w-full max-w-md flex-col items-center gap-8 text-center">
        <header className="flex flex-col items-center">
          <h1 className="m-0 font-display text-xl font-extrabold">{rang ? "Ding. It's ready." : running ? "Ticking" : "Wind it up"}</h1>
          <p className="m-0 font-display text-8xl font-extrabold tracking-[-0.06em] tabular-nums">{show(left)}</p>
          <span role="status" className="sr-only">{rang ? "Time's up" : ""}</span>
        </header>
        <div className="relative w-full max-w-80">
          <svg aria-hidden="true" viewBox="0 0 24 14" className="mx-auto mb-1 h-4 w-7" fill="currentColor"><path d="M12 14 2 0h20Z" /></svg>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Minutes"
            aria-valuemin={0}
            aria-valuemax={60}
            aria-valuenow={Math.ceil(left / 60)}
            aria-valuetext={`${Math.ceil(left / 60)} minutes`}
            onKeyDown={keys}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = angle(e); }}
            onPointerMove={move}
            className="aspect-square w-full cursor-grab touch-none select-none overflow-hidden rounded-full outline-none active:cursor-grabbing focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-8 focus-visible:outline-on-accent"
          >
            <svg viewBox="0 0 300 300" className="size-full" style={{ transform: `rotate(${(left / 10).toFixed(2)}deg)` }}>
              <circle cx="150" cy="150" r="149" className="fill-surface" />
              {Array.from({ length: 60 }, (_, m) => (
                <g key={m} transform={`rotate(${-m * 6} 150 150)`} className="fill-fg stroke-fg">
                  <path d={m % 5 ? "M150 8v8" : "M150 8v17"} strokeWidth={m % 5 ? 1.5 : 3} strokeLinecap="round" />
                  {m % 10 ? null : <text x="150" y="50" textAnchor="middle" stroke="none" className="font-display text-[22px] font-extrabold">{m}</text>}
                </g>
              ))}
              <circle cx="150" cy="150" r="74" className="fill-primary" />
              <rect x="134" y="70" width="32" height="160" rx="16" className="fill-on-primary" />
            </svg>
          </div>
        </div>
        <Button size="lg" className="w-full max-w-xs" disabled={!left} onClick={() => { setRang(false); setRunning(!running); }}>{running ? "Stop" : "Start"}</Button>
        <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
          {presets.map((p) => (
            <li key={p.name}><Button size="sm" variant="paper" onClick={() => wind(p.min * 60)}>{p.name}, {p.min} min</Button></li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default KitchenTimer;
