"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { calm, chance, focusRing, wait } from "../lib/play";
import { Button } from "./button";

/* Things from the kitchen drawer: every one of them does what it looks like it does. */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const arrows = (e: ReactKeyboardEvent, back: () => void, on: () => void, first?: () => void, last?: () => void) => {
  const act = { ArrowLeft: back, ArrowDown: back, ArrowRight: on, ArrowUp: on, Home: first, End: last }[e.key];
  if (!act) return;
  e.preventDefault();
  act();
};

/* ---- ZipReveal ------------------------------------------------------------ */

export interface ZipRevealProps extends Omit<ComponentProps<"div">, "defaultValue"> {
  /** What's on the closed jacket. */
  cover?: ReactNode;
  label?: string;
  /** From 0, closed, to 1. */
  defaultOpen?: number;
  /** The fabric. */
  colour?: string;
  onOpenChange?: (open: boolean) => void;
}

/** ZipReveal — a zip across your content. Pull it along and the cloth folds back. */
export const ZipReveal = ({ cover, label = "Zip", defaultOpen = 0, colour = "#2f4a63", onOpenChange, children, className, ...props }: ZipRevealProps) => {
  const [p, setP] = useState(defaultOpen);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLDivElement>(null), was = useRef(defaultOpen > 0.9), moved = useRef(false), id = useId();
  const set = (v: number) => { const n = clamp(v, 0, 1); setP(n); const open = n > 0.9; if (open !== was.current) { was.current = open; onOpenChange?.(open); } };
  const at = (e: ReactPointerEvent) => { const r = box.current!.getBoundingClientRect(); return clamp((e.clientX - r.left - 18) / (r.width - 36), 0, 1); };
  const x = 3 + p * 94, gap = Math.min(1, p * 1.6) * 50, soft = held ? "" : "transition-[d] duration-500 ease-settle motion-reduce:transition-none";
  // the two flaps meet at the pull and lie open behind it
  const flap = (up: boolean) => { const y = (v: number) => (up ? 50 - v : 50 + v), edge = up ? 0 : 100; return `M0 ${edge}L0 ${y(gap)}C${x * 0.4} ${y(gap)} ${x * 0.72} ${y(gap * 0.7)} ${x} 50L100 50L100 ${edge}Z`; };
  const line = (up: boolean) => { const y = (v: number) => (up ? 50 - v : 50 + v); return `M0 ${y(gap)}C${x * 0.4} ${y(gap)} ${x * 0.72} ${y(gap * 0.7)} ${x} 50L100 50`; };
  return (
    <div ref={box} data-slot="zip-reveal" className={cn("relative isolate overflow-hidden rounded-card text-fg", className)} {...props}>
      <div inert={p < 0.6} className="size-full">{children}</div>
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("pointer-events-none absolute inset-0 size-full transition-opacity duration-300", p > 0.97 && "opacity-0")}>
        {[true, false].map((up) => <g key={String(up)}><path d={flap(up)} fill={colour} className={soft} /><path d={line(up)} fill="none" stroke="#e8c15a" strokeWidth="7" strokeDasharray="3 2.4" vectorEffect="non-scaling-stroke" className={soft} /></g>)}
      </svg>
      {cover ? <div id={`${id}-c`} className="pointer-events-none absolute inset-0 text-white transition-opacity duration-300" style={{ opacity: 1 - Math.min(1, p * 2.4) }}>{cover}</div> : null}
      <button
        type="button" role="slider" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)}
        className={cn("absolute top-1/2 grid h-14 w-11 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none place-items-center rounded-[10px] active:cursor-grabbing", focusRing, !held && "transition-[left] duration-500 ease-settle motion-reduce:transition-none")}
        style={{ left: `clamp(1.4rem, ${x}%, calc(100% - 1.4rem))` }}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); moved.current = false; setHeld(true); }}
        onPointerMove={(e) => { if (held) { moved.current = true; set(at(e)); } }}
        onPointerUp={() => { setHeld(false); if (moved.current) { if (p > 0.82) set(1); else if (p < 0.12) set(0); } }}
        onPointerCancel={() => setHeld(false)}
        onClick={() => { if (!moved.current) set(p > 0.5 ? 0 : 1); moved.current = false; }}
        onKeyDown={(e) => arrows(e, () => set(p - 0.1), () => set(p + 0.1), () => set(0), () => set(1))}
      >
        <svg aria-hidden="true" viewBox="0 0 44 56" className="size-full drop-shadow-[0_3px_3px_rgb(0_0_0/0.35)]"><path d="M12 17h20l-3 20H15z" fill="#f0cd6c" stroke="#8a6420" strokeWidth="2" /><rect x="17" y="31" width="10" height="22" rx="5" fill="#e0b64f" stroke="#8a6420" strokeWidth="2" /><circle cx="22" cy="47" r="2.4" fill="#8a6420" /></svg>
      </button>
    </div>
  );
};

/* ---- Matchbox ------------------------------------------------------------- */

export interface MatchboxProps extends Omit<ComponentProps<"div">, "title"> {
  /** On the sleeve. */
  title: ReactNode;
  note?: ReactNode;
  label?: string;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Matchbox — a small box with a tray. Push it open and read what's inside. */
export const Matchbox = ({ title, note, label = "Matchbox", defaultOpen = false, onOpenChange, children, className, ...props }: MatchboxProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div data-slot="matchbox" className={cn("relative w-full max-w-72 pt-1 text-[#2a211b]", className)} {...props}>
      <div className="relative h-44">
        <div id={id} inert={!open} className={cn("absolute inset-x-2 top-1 h-40 rounded-b-[6px] border-4 border-[#d9c4a0] overflow-auto wrap-anywhere bg-[#fffaf0] p-4 shadow-[inset_0_6px_12px_rgb(80_50_20/0.25)] transition-[translate] duration-500 ease-settle motion-reduce:transition-none", open && "translate-y-32")}>{children}</div>
        <button type="button" aria-expanded={open} aria-controls={id} aria-label={label} onClick={() => { setOpen(!open); onOpenChange?.(!open); }} className={cn("absolute inset-0 cursor-pointer overflow-hidden rounded-[8px] bg-[#f2b632] shadow-sticker", focusRing)}>
          <span aria-hidden="true" className="absolute inset-3 rounded-[4px] border-3 border-[#b7381f]" />
          <span className="absolute inset-x-6 top-6 bottom-10 grid place-content-center gap-1 text-center"><span className="font-display text-3xl font-extrabold leading-none tracking-[-0.03em] text-[#b7381f] line-clamp-3 min-w-0 wrap-anywhere">{title}</span>{note ? <span className="font-semibold line-clamp-2 min-w-0 wrap-anywhere">{note}</span> : null}</span>
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-6 bg-[#4a2f27] bg-[radial-gradient(#6d4a3e_1px,transparent_1.4px)] bg-size-[5px_5px]" />
        </button>
      </div>
      <div className={cn("transition-[height] duration-500 ease-settle motion-reduce:transition-none", open ? "h-32" : "h-0")} />
    </div>
  );
};

/* ---- PictureReel ---------------------------------------------------------- */

export interface ReelPicture { id: string; picture: ReactNode; caption: string }
export interface PictureReelProps extends Omit<ComponentProps<"div">, "children" | "onChange"> {
  pictures: ReelPicture[];
  label?: string;
  leverLabel?: string;
  onIndexChange?: (index: number) => void;
}

/** PictureReel — a toy viewer. Press the lever and the next picture clicks round. */
export const PictureReel = ({ pictures, label = "Picture viewer", leverLabel = "Next picture", onIndexChange, className, ...props }: PictureReelProps) => {
  const [turn, setTurn] = useState(0);
  const [down, setDown] = useState(false);
  const n = pictures.length, i = ((turn % n) + n) % n, now = pictures[i]!, step = 360 / n;
  const go = (d: number) => { setTurn(turn + d); onIndexChange?.((((turn + d) % n) + n) % n); setDown(true); setTimeout(() => setDown(false), 180); };
  return (
    <div role="group" aria-label={label} data-slot="picture-reel" onKeyDown={(e) => arrows(e, () => go(-1), () => go(1))} className={cn("relative w-full max-w-sm select-none text-fg", className)} {...props}>
      <div className="relative aspect-[8/7] overflow-hidden rounded-[44px_44px_90px_90px] bg-[#c5372c] shadow-sticker">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-3 bg-white/20" />
        <span aria-hidden="true" className="absolute left-1/2 top-[-38%] aspect-square w-[92%] rounded-full bg-[#f6f0e4] shadow-[0_2px_0_rgb(0_0_0/0.25)] transition-[rotate] duration-400 ease-pop motion-reduce:transition-none" style={{ translate: "-50% 0", rotate: `${-turn * step}deg` }}>
          {pictures.map((p, k) => <span key={p.id} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ rotate: `${k * step}deg` }}><span className="absolute -left-4 bottom-[-9.4rem] block h-6 w-8 rounded-[3px] bg-[#4b423a]" /></span>)}
        </span>
        <div className="absolute inset-x-[13%] bottom-[13%] top-[27%] overflow-hidden rounded-[18px] border-8 border-[#2a1512] bg-[#2a1512]">
          {pictures.map((p, k) => { const off = ((k - i + n + Math.floor(n / 2)) % n) - Math.floor(n / 2); return <div key={p.id} aria-hidden={k !== i} className="absolute inset-0 transition-[translate,opacity] duration-400 ease-pop motion-reduce:transition-none [&>*]:size-full [&>*]:object-cover" style={{ translate: `${clamp(off, -1, 1) * 104}% 0`, opacity: Math.abs(off) > 1 ? 0 : 1 }}>{p.picture}</div>; })}
        </div>
      </div>
      <button type="button" aria-label={leverLabel} onClick={() => go(1)} className={cn("absolute -end-2 top-[34%] h-24 w-8 cursor-pointer rounded-[10px] border-2 border-[#1d1513] bg-[#f4f0e8] shadow-sticker transition-[translate,background-color] duration-300 hover:bg-white motion-reduce:transition-none", focusRing, down && "translate-y-5")} />
      <p aria-live="polite" className="m-0 mt-4 text-center text-lg font-semibold">{now.caption} <span className="font-normal text-fg-muted tabular-nums min-w-0 wrap-anywhere">{i + 1}/{n}</span></p>
    </div>
  );
};

/* ---- RotaryDial ----------------------------------------------------------- */

export interface RotaryDialProps extends Omit<ComponentProps<"div">, "children" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (digits: string) => void;
  maxLength?: number;
  labels?: { dial?: string; number?: string; back?: string; empty?: string };
}

/** RotaryDial — an old telephone dial. Put a finger in a hole, turn it to the stop and let go. Clicks and number keys work too. */
export const RotaryDial = ({ value, defaultValue = "", onValueChange, maxLength = 12, labels, className, ...props }: RotaryDialProps) => {
  const l = { dial: "Telephone dial", number: "Number", back: "Delete the last digit", empty: "Dial a number", ...labels };
  const [own, setOwn] = useState(defaultValue);
  const [a, setA] = useState(0);
  const [mode, setMode] = useState<"rest" | "held" | "there" | "back">("rest");
  const disc = useRef<HTMLDivElement>(null), grab = useRef({ digit: 0, last: 0, sum: 0 }), busy = useRef(false), typed = useRef(value ?? own);
  const v = value ?? own;
  useEffect(() => { typed.current = v; }, [v]);
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0], holes = (k: number) => 40 - k * 28, reach = (d: number) => 80 + ((d + 9) % 10) * 28;
  const put = (next: string) => { typed.current = next; setOwn(next); onValueChange?.(next); };
  const add = (d: number) => { if (typed.current.length < maxLength) put(typed.current + d); };
  const spin = async (d: number) => {
    if (busy.current) return;
    busy.current = true;
    if (!calm()) { const ms = 160 + reach(d) * 1.1; setMode("there"); setA(reach(d)); await wait(ms); setMode("back"); setA(0); await wait(ms * 0.9); }
    setMode("rest");
    add(d);
    busy.current = false;
  };
  const angle = (e: ReactPointerEvent) => { const r = disc.current!.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
  const ms = mode === "held" || mode === "rest" ? 0 : 160 + a * 1.1;
  return (
    <div role="group" aria-label={l.dial} data-slot="rotary-dial" className={cn("flex w-fit max-w-full flex-col items-center gap-5 text-fg", className)} {...props}
      onKeyDown={(e) => { if (/^\d$/.test(e.key)) { e.preventDefault(); void spin(Number(e.key)); } else if (e.key === "Backspace") put(typed.current.slice(0, -1)); }}>
      <div className="flex min-h-12 items-center gap-2"><output aria-label={l.number} aria-live="polite" className={cn("min-w-0 wrap-anywhere font-display text-2xl font-extrabold tabular-nums tracking-wide", !v && "font-normal tracking-normal text-fg-muted")}>{v || l.empty}</output>{v ? <Button size="icon" variant="ghost" aria-label={l.back} onClick={() => put(v.slice(0, -1))}>←</Button> : null}</div>
      <div className="relative size-72 rounded-full bg-[#25201d] shadow-sticker">
        {digits.map((d, k) => <span key={d} aria-hidden="true" className="absolute left-1/2 top-1/2 grid size-11 place-items-center font-display text-xl font-extrabold text-[#fff6e3]" style={{ translate: `calc(-50% + ${Math.cos((holes(k) * Math.PI) / 180) * 106}px) calc(-50% + ${Math.sin((holes(k) * Math.PI) / 180) * 106}px)` }}>{d}</span>)}
        <div ref={disc} className="absolute inset-0 rounded-full" style={{ rotate: `${a}deg`, transition: ms ? `rotate ${ms}ms ${mode === "back" ? "linear" : "cubic-bezier(.4,.1,.4,1)"}` : "none" }}>
          <svg aria-hidden="true" viewBox="0 0 288 288" className="absolute inset-0 size-full"><path fillRule="evenodd" fill="#e9dcc0" fillOpacity=".93" d={`M144 6a138 138 0 1 0 .1 0z${digits.map((_, k) => { const t = (holes(k) * Math.PI) / 180, x = 144 + Math.cos(t) * 106, y = 144 + Math.sin(t) * 106; return `M${x - 22} ${y}a22 22 0 1 0 44 0a22 22 0 1 0-44 0z`; }).join("")}`} /><circle cx="144" cy="144" r="56" fill="#fff9ec" stroke="#cbb88f" strokeWidth="3" /></svg>
          {digits.map((d, k) => (
            <button key={d} type="button" aria-label={String(d)} className={cn("absolute left-1/2 top-1/2 size-11 cursor-pointer touch-none rounded-full hover:bg-white/15", focusRing, "focus-visible:outline-offset-0 focus-visible:outline-[#fff6e3]")} style={{ translate: `calc(-50% + ${Math.cos((holes(k) * Math.PI) / 180) * 106}px) calc(-50% + ${Math.sin((holes(k) * Math.PI) / 180) * 106}px)` }}
              onPointerDown={(e) => { if (e.button || busy.current) return; e.currentTarget.setPointerCapture?.(e.pointerId); grab.current = { digit: d, last: angle(e), sum: 0 }; setMode("held"); }}
              onPointerMove={(e) => { if (mode !== "held") return; const g = grab.current, t = angle(e); g.sum = clamp(g.sum + ((((t - g.last + 540) % 360) + 360) % 360) - 180, 0, reach(g.digit)); g.last = t; setA(g.sum); }}
              onPointerUp={() => { if (mode !== "held") return; const g = grab.current; if (g.sum < 8) { setMode("rest"); setA(0); return; } setMode("back"); setA(0); if (g.sum > reach(g.digit) - 16) add(g.digit); }}
              onPointerCancel={() => { setMode("rest"); setA(0); }}
              onClick={() => { if (grab.current.sum < 8) void spin(d); grab.current.sum = 0; }}
            />
          ))}
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-3.5 w-16 origin-left rounded-pill bg-[#c9ced4] shadow-[0_2px_3px_rgb(0_0_0/0.4)]" style={{ transform: "rotate(104deg) translateX(84px)" }} />
      </div>
    </div>
  );
};

/* ---- Abacus --------------------------------------------------------------- */

export interface AbacusProps extends Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** How many rods: 3 goes up to 999. */
  rods?: number;
  label?: string;
  rodLabel?: (worth: number) => string;
}
const beads = ["#d94f35", "#f0b429", "#2f8f6b", "#3f74b5", "#8a5aa8"];

/** Abacus — push the beads and it adds up. Nine to a rod. */
export const Abacus = ({ value, defaultValue = 0, onValueChange, rods = 4, label = "Abacus", rodLabel = (w) => `Beads worth ${w}`, className, ...props }: AbacusProps) => {
  const [own, setOwn] = useState(defaultValue);
  const v = clamp(Math.round(value ?? own), 0, 10 ** rods - 1);
  const set = (rod: number, count: number) => { const worth = 10 ** rod, next = v + (clamp(count, 0, 9) - (Math.floor(v / worth) % 10)) * worth; setOwn(next); onValueChange?.(next); };
  return (
    <div role="group" aria-label={label} data-slot="abacus" className={cn("w-full max-w-md text-fg", className)} {...props}>
      <div className="flex flex-col gap-1 rounded-[14px] border-[12px] border-[#8a5a34] bg-[#f7ecd8] px-1 py-3 shadow-sticker">
        {Array.from({ length: rods }, (_, k) => rods - 1 - k).map((rod) => {
          const count = Math.floor(v / 10 ** rod) % 10;
          return (
            <div key={rod} role="slider" tabIndex={0} aria-label={rodLabel(10 ** rod)} aria-valuemin={0} aria-valuemax={9} aria-valuenow={count} onKeyDown={(e) => arrows(e, () => set(rod, count - 1), () => set(rod, count + 1), () => set(rod, 0), () => set(rod, 9))} className={cn("relative h-12 rounded-[8px]", focusRing, "focus-visible:outline-offset-0 focus-visible:outline-[#2a211b]")}>
              <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[#5d5148]" />
              {Array.from({ length: 9 }, (_, b) => {
                const on = b < count;
                return <span key={b} aria-hidden="true" onClick={() => set(rod, on ? b : b + 1)} className="absolute top-1 h-10 w-[7.4%] cursor-pointer rounded-[45%] border-2 border-black/25 shadow-[inset_-3px_-4px_0_rgb(0_0_0/0.16),inset_3px_4px_0_rgb(255_255_255/0.28)] transition-[left,filter] duration-300 ease-pop hover:brightness-110 motion-reduce:transition-none" style={{ left: `${b * 7.7 + (on ? 0.5 : 30)}%`, background: beads[rod % beads.length] }} />;
              })}
            </div>
          );
        })}
      </div>
      <output aria-live="polite" className="mt-4 block text-center font-display text-4xl font-extrabold tabular-nums tracking-[-0.03em]">{v.toLocaleString("en")}</output>
    </div>
  );
};

/* ---- Typewriter ----------------------------------------------------------- */

export interface TypewriterProps extends Omit<ComponentProps<"div">, "children" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (text: string) => void;
  maxLength?: number;
  label?: string;
  placeholder?: string;
}
const keyRows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

/** Typewriter — a text box you'd want to write in. The keys go down as you type and the paper moves up. */
export const Typewriter = ({ value, defaultValue = "", onValueChange, maxLength = 240, label = "Your letter", placeholder = "Dear…", className, ...props }: TypewriterProps) => {
  const [own, setOwn] = useState(defaultValue);
  const [hit, setHit] = useState("");
  const area = useRef<HTMLTextAreaElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined), root = useRef<HTMLDivElement>(null), id = useId();
  const v = value ?? own;
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { const t = area.current; if (t) { t.style.height = "0"; t.style.height = `${Math.max(96, t.scrollHeight)}px`; } }, [v]);
  const put = (text: string) => { const next = text.slice(0, maxLength), k = next.length > v.length ? next.at(-1)!.toLowerCase() : ""; setOwn(next); onValueChange?.(next); setHit(k); clearTimeout(timer.current); timer.current = setTimeout(() => setHit(""), 130); };
  const press = (k: string) => { const t = area.current, a = t?.selectionStart ?? v.length, b = t?.selectionEnd ?? a; put(v.slice(0, a) + k + v.slice(b)); requestAnimationFrame(() => t?.setSelectionRange(a + 1, a + 1)); };
  const key = "grid h-9 min-w-0 flex-1 cursor-pointer place-items-center rounded-full border-2 border-[#c8ccd1] bg-[#26231f] text-sm font-bold uppercase text-[#fff9ec] transition-[translate,background-color] [transition-duration:75ms,300ms] hover:bg-[#47413a] motion-reduce:transition-none";
  return (
    <div ref={root} data-slot="typewriter" className={cn("w-full max-w-lg", className)} {...props}>
      <div className="relative z-1 mx-[9%] rounded-t-[4px] bg-[#fffdf6] px-6 pb-6 pt-5 text-[#26231f] shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_-6px_18px_-10px_rgb(0_0_0/0.4)]">
        <label htmlFor={id} className="mb-2 block text-sm text-[#6a6258]">{label}</label>
        <textarea ref={area} id={id} value={v} maxLength={maxLength} placeholder={placeholder} onChange={(e) => put(e.target.value)} className="block w-full resize-none overflow-hidden bg-transparent font-mono text-lg leading-8 outline-none placeholder:text-[#6a6258]" />
      </div>
      <div className="relative z-2 -mt-3 rounded-[26px_26px_18px_18px] bg-[#2f7a78] px-[5%] pb-6 pt-12 shadow-sticker focus-within:outline-3 focus-within:outline-dashed focus-within:outline-offset-4 focus-within:outline-focus">
        <span aria-hidden="true" className="absolute -inset-x-2 top-2 h-6 rounded-pill bg-[#26231f]" /><span aria-hidden="true" className="absolute -left-4 top-0 h-10 w-6 rounded-[6px] bg-[#c8ccd1]" /><span aria-hidden="true" className="absolute -right-4 top-0 h-10 w-6 rounded-[6px] bg-[#c8ccd1]" />
        <div aria-hidden="true" className="flex flex-col gap-2">
          {keyRows.map((r, i) => <div key={r} className="flex justify-center gap-1.5" style={{ paddingInline: `${i * 5}%` }}>{[...r].map((k) => <button key={k} type="button" tabIndex={-1} onMouseDown={(e) => { e.preventDefault(); area.current?.focus(); press(k); }} className={cn(key, hit === k && "translate-y-1 bg-[#d94f35]")}>{k}</button>)}</div>)}
          <button type="button" tabIndex={-1} aria-label=" " onMouseDown={(e) => { e.preventDefault(); area.current?.focus(); press(" "); }} className={cn(key, "mx-auto w-1/2 flex-none", hit === " " && "translate-y-1 bg-[#d94f35]")} />
        </div>
      </div>
    </div>
  );
};

/* ---- TearPad -------------------------------------------------------------- */

export interface TearPadProps extends Omit<ComponentProps<"div">, "children" | "onChange"> {
  /** One per sheet, top first. */
  sheets: { id: string; content: ReactNode }[];
  label?: string;
  tearLabel?: string;
  againLabel?: string;
  /** Shown on the cardboard when the pad is used up. */
  empty?: ReactNode;
  onTear?: (index: number) => void;
}

/** TearPad — a pad of notes. Pull the top one off, or press the button, and there's another underneath. */
export const TearPad = ({ sheets, label = "Notepad", tearLabel = "Tear off", againLabel = "New pad", empty = "That was the last one.", onTear, className, ...props }: TearPadProps) => {
  const [at, setAt] = useState(0);
  const top = useRef<HTMLDivElement>(null), grab = useRef<{ x: number; y: number } | null>(null), busy = useRef(false);
  const left = sheets.length - at;
  const tear = async (dx = 60, dy = 90) => {
    if (busy.current || !left) return;
    busy.current = true;
    const el = top.current;
    if (el && !calm()) await el.animate?.([{ translate: el.style.translate || "0 0", rotate: el.style.rotate || "0deg", opacity: 1 }, { translate: `${dx * 5}px ${Math.max(180, dy * 3)}px`, rotate: `${clamp(dx / 4, -38, 38)}deg`, opacity: 0 }], { duration: 420, easing: "cubic-bezier(.4,0,.8,.5)" }).finished.catch(() => {});
    onTear?.(at);
    setAt(at + 1);
    busy.current = false;
  };
  const drop = (e: ReactPointerEvent) => {
    const g = grab.current, el = top.current;
    grab.current = null;
    if (!g || !el) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (Math.hypot(dx, dy) > 90) { void tear(dx, dy); return; }
    const from = [el.style.translate || "0 0", el.style.rotate || "0deg"];
    el.style.translate = el.style.rotate = "";
    if (!calm()) el.animate?.({ translate: [from[0]!, "0 0"], rotate: [from[1]!, "0deg"] }, { duration: 320, easing: "cubic-bezier(.3,1.5,.5,1)" });
  };
  return (
    <div role="group" aria-label={label} data-slot="tear-pad" className={cn("flex w-full max-w-72 flex-col items-center gap-5 text-fg", className)} {...props}>
      <div className="relative h-72 w-full text-[#2a251d]">
        <div className="absolute inset-0 grid place-items-center rounded-[6px] bg-[#b99467] p-6 text-center font-semibold">{left ? null : empty}</div>
        {sheets.slice(at, at + 3).map((s, k) => (
          <div key={s.id} ref={k ? undefined : top} aria-hidden={k > 0 || undefined} inert={k > 0}
            className={cn("absolute inset-x-0 bottom-0 top-3 origin-top overflow-hidden rounded-b-[6px] bg-[#fff0a8] p-6 pt-8 text-xl leading-snug shadow-[0_1px_0_rgb(0_0_0/0.2)]", !k && "cursor-grab touch-pan-y select-none active:cursor-grabbing")}
            style={{ zIndex: 3 - k, marginBottom: -k * 4, marginInline: k * 1.5 }}
            {...(k ? {} : {
              onPointerDown: (e: ReactPointerEvent) => { if (e.button || busy.current || (e.target as HTMLElement).closest("a, button, input")) return; e.currentTarget.setPointerCapture?.(e.pointerId); grab.current = { x: e.clientX, y: e.clientY }; },
              onPointerMove: (e: ReactPointerEvent) => { const g = grab.current, el = top.current; if (!g || !el) return; const dx = e.clientX - g.x, dy = Math.max(0, e.clientY - g.y); el.style.translate = `${dx * 0.8}px ${dy * 0.8}px`; el.style.rotate = `${dx / 14}deg`; },
              onPointerUp: drop, onPointerCancel: drop,
            })}>
            {s.content}
          </div>
        ))}
        <span aria-hidden="true" className="absolute -inset-x-1 top-0 z-4 h-6 rounded-[6px] bg-[#c5372c] shadow-[0_2px_4px_rgb(0_0_0/0.3)]" />
      </div>
      <Button variant="paper" onClick={() => (left ? void tear() : setAt(0))}>{left ? tearLabel : againLabel}</Button>
      <span role="status" className="sr-only">{left ? `${at + 1}/${sheets.length}` : ""}</span>
    </div>
  );
};

/* ---- WaxSeal -------------------------------------------------------------- */

export interface WaxSealProps extends Omit<ComponentProps<"button">, "children" | "onChange"> {
  /** One or two letters, or a small picture. */
  mark: ReactNode;
  sealed?: boolean;
  defaultSealed?: boolean;
  onSealedChange?: (sealed: boolean) => void;
  colour?: string;
  labels?: { seal?: string; sealed?: string };
}
const blob = "M60 5c13-2 18 7 29 10s19 11 18 23 9 17 6 29-13 15-19 25-19 12-30 14-19 6-30-1S16 91 11 80 3 63 7 50s7-22 17-31S46 7 60 5z";

/** WaxSeal — press to seal the deal. Wax spreads, the stamp comes down and leaves your initials. */
export const WaxSeal = ({ mark, sealed, defaultSealed = false, onSealedChange, colour = "#b3261e", labels, className, onClick, ...props }: WaxSealProps) => {
  const l = { seal: "Press to seal", sealed: "Sealed", ...labels };
  const [own, setOwn] = useState(defaultSealed);
  const on = sealed ?? own, wax = useRef<SVGSVGElement>(null), stamp = useRef<HTMLSpanElement>(null);
  const press = () => {
    const next = !on;
    setOwn(next);
    onSealedChange?.(next);
    if (!next || calm()) return;
    wax.current?.animate?.({ scale: [0.2, 1.12, 1.12, 1.18, 1], offset: [0, 0.45, 0.6, 0.7, 1] }, { duration: 760, easing: "ease-out" });
    stamp.current?.animate?.({ translate: ["0 -90px", "0 -90px", "0 -6px", "0 -6px", "0 -90px"], opacity: [0, 1, 1, 1, 0], offset: [0, 0.3, 0.55, 0.7, 1] }, { duration: 900, easing: "ease-in-out" });
  };
  return (
    <button type="button" data-slot="wax-seal" aria-pressed={on} onClick={(e) => { onClick?.(e); if (!e.defaultPrevented) press(); }} className={cn("group/seal inline-flex max-w-full cursor-pointer flex-col items-center gap-2 rounded-card p-2 font-semibold text-fg wrap-anywhere", focusRing, className)} {...props}>
      <span aria-hidden="true" className="relative grid size-28 place-items-center">
        <span className={cn("absolute inset-3 rounded-full border-3 border-dashed border-line group-hover/seal:border-fg-muted", on && "opacity-0")} />
        <svg ref={wax} viewBox="0 0 120 112" className={cn("absolute inset-0 size-full transition-opacity duration-200", !on && "opacity-0")}>
          <path d={blob} fill={colour} /><path d={blob} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="3" transform="translate(5 5) scale(.92)" /><circle cx="59" cy="56" r="33" fill="#000" fillOpacity=".17" /><path d="M29 62a33 33 0 0 0 61 6" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <span className={cn("relative font-display text-3xl font-extrabold tracking-[-0.04em] transition-[opacity,color] duration-300", on ? "text-white/85 [text-shadow:0_-1.5px_0_rgb(0_0_0/0.4)]" : "text-fg-muted")}>{mark}</span>
        <span ref={stamp} className="absolute bottom-6 h-24 w-14 opacity-0"><svg viewBox="0 0 56 96" className="size-full"><path d="M20 4h16a8 8 0 0 1 8 8c0 12-8 16-8 30v26H20V42c0-14-8-18-8-30a8 8 0 0 1 8-8z" fill="#7a4526" /><rect x="6" y="68" width="44" height="22" rx="5" fill="#dcae4d" /></svg></span>
      </span>
      <span className="max-w-full wrap-anywhere">{on ? l.sealed : l.seal}</span>
    </button>
  );
};

/* ---- Hourglass ------------------------------------------------------------ */

export interface HourglassProps extends Omit<ComponentProps<"div">, "children"> {
  /** How long the sand takes, in seconds. */
  seconds: number;
  autoStart?: boolean;
  onDone?: () => void;
  labels?: { name?: string; start?: string; turn?: string; left?: (s: number) => string; done?: string };
}

/** Hourglass — turn it over and the sand runs. Turn it early and you get back only what has fallen, like a real one. */
export const Hourglass = ({ seconds, autoStart = false, onDone, labels, className, ...props }: HourglassProps) => {
  const l = { name: "Hourglass", start: "Start", turn: "Turn it over", left: (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, done: "Time's up", ...labels };
  // how much sand is up top, 0 to 1
  const [up, setUp] = useState(1);
  const [on, setOn] = useState(autoStart);
  const [flips, setFlips] = useState(0);
  const from = useRef({ at: 0, up: 1 }), done = useRef(onDone);
  useEffect(() => { done.current = onDone; });
  useEffect(() => {
    if (!on) return;
    from.current.at = performance.now();
    const t = setInterval(() => { const u = Math.max(0, from.current.up - (performance.now() - from.current.at) / 1000 / seconds); setUp(u); if (!u) { clearInterval(t); setOn(false); done.current?.(); } }, 100);
    return () => clearInterval(t);
  }, [on, flips, seconds]);
  const turn = () => { if (!on && up === 1) { from.current.up = 1; setOn(true); return; } from.current = { at: performance.now(), up: 1 - up }; setUp(1 - up); setFlips(flips + 1); setOn(true); };
  const left = Math.ceil(up * seconds - 0.01), id = useId(), hi = 62 - Math.sqrt(up) * 46, lo = 142 - Math.sqrt(1 - up) * 46;
  return (
    <div role="group" aria-label={l.name} data-slot="hourglass" className={cn("flex w-fit flex-col items-center gap-4 text-fg", className)} {...props}>
      <div aria-hidden="true" key={flips} className={cn("w-32", flips > 0 && "yay-hourglass-turn")}>
        <svg viewBox="0 0 104 160" className="w-full">
          <defs><clipPath id={id}><path d="M20 14h64c0 34-26 44-28 66 2 22 28 32 28 66H20c0-34 26-44 28-66-2-22-28-32-28-66z" /></clipPath></defs>
          <path d="M20 14h64c0 34-26 44-28 66 2 22 28 32 28 66H20c0-34 26-44 28-66-2-22-28-32-28-66z" fill="#cfe6ec" fillOpacity=".55" />
          <g clipPath={`url(#${id})`} fill="#e2ab3f"><path d={`M0 ${hi + 8}q52 ${on ? 12 : -4} 104 0V80H0z`} opacity={up > 0.005 ? 1 : 0} /><path d={`M0 ${lo + 8}q52 -14 104 0V160H0z`} opacity={up < 0.995 ? 1 : 0} />{on && up > 0 ? <rect x="50.600" y="76" width="2.800" height="72" /> : null}</g>
          <path d="M20 14h64c0 34-26 44-28 66 2 22 28 32 28 66H20c0-34 26-44 28-66-2-22-28-32-28-66z" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M30 24c2 18 12 28 17 38" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="4" strokeLinecap="round" />
          <rect x="10" y="4" width="84" height="12" rx="4" fill="#8a5a34" /><rect x="10" y="144" width="84" height="12" rx="4" fill="#8a5a34" />
        </svg>
      </div>
      <span role="timer" className="font-display text-3xl font-extrabold tabular-nums tracking-[-0.03em]">{up ? l.left(left) : l.done}</span>
      <Button variant="paper" onClick={turn}>{!on && up === 1 ? l.start : l.turn}</Button>
      <span role="status" className="sr-only">{up ? "" : l.done}</span>
    </div>
  );
};

/* ---- SlidingPuzzle -------------------------------------------------------- */

export interface SlidingPuzzleProps extends Omit<ComponentProps<"div">, "children"> {
  /** A picture that fills its box: an <img> or an <svg>. */
  picture: ReactNode;
  /** Tiles along one side. */
  size?: 3 | 4;
  onSolve?: (moves: number) => void;
  labels?: { name?: string; tile?: (n: number) => string; shuffle?: string; moves?: (n: number) => string; solved?: (n: number) => string };
}

/** SlidingPuzzle — your picture cut into tiles with one missing. Always possible, since it's mixed by sliding. */
export const SlidingPuzzle = ({ picture, size = 3, onSolve, labels, className, ...props }: SlidingPuzzleProps) => {
  const l = { name: "Sliding puzzle", tile: (n: number) => `Tile ${n}`, shuffle: "Mix it up", moves: (n: number) => (n === 1 ? "1 move" : `${n} moves`), solved: (n: number) => `Done in ${n}!`, ...labels };
  const n = size * size, start = Array.from({ length: n }, (_, i) => i);
  // spots[tile] is where that tile lies; the last tile is the gap
  const [spots, setSpots] = useState(start);
  const [moves, setMoves] = useState(0);
  const [mixed, setMixed] = useState(false);
  const gap = spots[n - 1]!, near = (a: number, b: number) => Math.abs((a % size) - (b % size)) + Math.abs(Math.floor(a / size) - Math.floor(b / size)) === 1;
  const slide = (tile: number) => {
    if (!mixed || !near(spots[tile]!, gap)) return;
    const next = [...spots];
    next[n - 1] = spots[tile]!;
    next[tile] = gap;
    setSpots(next);
    setMoves(moves + 1);
    if (next.every((s, i) => s === i)) { setMixed(false); onSolve?.(moves + 1); }
  };
  const mix = () => {
    const next = [...start];
    let last = -1;
    for (let i = 0; i < n * 14; i++) { const g = next[n - 1]!, able = start.slice(0, -1).filter((t) => t !== last && near(next[t]!, g)), t = able[chance(able.length)]!; next[n - 1] = next[t]!; next[t] = g; last = t; }
    if (next.every((s, i) => s === i)) return mix();
    setSpots(next); setMoves(0); setMixed(true);
  };
  const keys = (e: ReactKeyboardEvent) => {
    const d = { ArrowUp: size, ArrowDown: -size, ArrowLeft: 1, ArrowRight: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const t = spots.indexOf(gap + d);
    if (t >= 0 && near(gap + d, gap)) slide(t);
  };
  return (
    <div role="group" aria-label={l.name} data-slot="sliding-puzzle" className={cn("flex w-full max-w-80 flex-col gap-4 text-fg", className)} {...props}>
      <div onKeyDown={keys} className="relative aspect-square rounded-[14px] bg-[#4a3a2e] p-2 shadow-sticker">
        <div className="relative size-full overflow-hidden rounded-[8px]">
          {start.map((t) => {
            const s = spots[t]!;
            return (
              <button key={t} type="button" aria-label={l.tile(t + 1)} aria-disabled={!mixed || !near(s, gap) || undefined} tabIndex={t === n - 1 ? -1 : 0} onClick={() => slide(t)}
                className={cn("absolute overflow-hidden rounded-[6px] transition-[left,top,opacity] duration-200 ease-out motion-reduce:transition-none", focusRing, "focus-visible:z-1 focus-visible:-outline-offset-4 focus-visible:outline-[#fff]", mixed && near(s, gap) ? "cursor-pointer" : "cursor-default", t === n - 1 && mixed && "pointer-events-none opacity-0")}
                style={{ width: `calc(${100 / size}% - 2px)`, height: `calc(${100 / size}% - 2px)`, left: `calc(${((s % size) * 100) / size}% + 1px)`, top: `calc(${(Math.floor(s / size) * 100) / size}% + 1px)` }}>
                <span aria-hidden="true" className="absolute block [&>*]:block [&>*]:size-full [&>*]:object-cover" style={{ width: `${size * 100}%`, height: `${size * 100}%`, left: `${-(t % size) * 100}%`, top: `${-Math.floor(t / size) * 100}%` }}>{picture}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex min-h-11 items-center justify-between gap-3"><Button variant="paper" onClick={mix}>{l.shuffle}</Button><span role="status" className="font-display text-lg font-bold tabular-nums">{mixed ? l.moves(moves) : moves ? l.solved(moves) : ""}</span></div>
    </div>
  );
};
