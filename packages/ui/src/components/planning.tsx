"use client";

import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { Problem, useSave } from "../lib/use-save";
import { Button } from "./button";
import { useLocale } from "./i18n";
import { Input, Textarea } from "./input";
import { NativeSelect } from "./native-select";
import { Slider } from "./slider";

const panel = "rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker";
const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus";
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/* ---- MeetingPlanner ------------------------------------------------------- */

export interface MeetingPerson {
  id: string;
  name: string;
  /** Like "Asia/Tokyo". */
  zone: string;
}
const parts = (at: Date, zone: string) => Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(at).map((p) => [p.type, Number(p.value)])) as Record<"year" | "month" | "day" | "hour" | "minute", number>;
const offset = (at: Date, zone: string) => { const p = parts(at, zone); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(at.getTime() / 60000) * 60000; };

/** Midnight on a day ("2026-05-12") in a zone, as a real moment. */
export const midnightIn = (day: string, zone: string) => {
  const [y = 1970, m = 1, d = 1] = day.split("-").map(Number), wall = Date.UTC(y, m - 1, d);
  const guess = wall - offset(new Date(wall), zone);
  return new Date(wall - offset(new Date(guess), zone));
};
/** How a moment feels somewhere: 2 is office hours, 1 is early or late, 0 is night. */
export const hourComfort = (at: Date, zone: string): 0 | 1 | 2 => {
  const h = parts(at, zone).hour;
  return h >= 9 && h < 17 ? 2 : h >= 7 && h < 21 ? 1 : 0;
};
/** The kindest whole hour of the day for everyone. */
export const bestMeetingHour = (day: string, people: MeetingPerson[]) => {
  const start = people[0] ? midnightIn(day, people[0].zone).getTime() : 0;
  let best = 0, top = -1;
  for (let h = 0; h < 24; h++) {
    const c = people.map((p) => hourComfort(new Date(start + h * 36e5), p.zone));
    const score = Math.min(...c) * 100 + c.reduce<number>((a, b) => a + b, 0);
    if (score > top) { top = score; best = h; }
  }
  return new Date(start + best * 36e5);
};

export interface MeetingPlannerLabels {
  title: string;
  best: string;
  comfort: [night: string, edge: string, office: string];
}
const meetingWords: MeetingPlannerLabels = { title: "Meeting time", best: "Find the kindest time", comfort: ["asleep", "early or late", "office hours"] };

export interface MeetingPlannerProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** The first person's day is the one shown. */
  people: MeetingPerson[];
  /** The day, as "2026-05-12". */
  day: string;
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (start: Date) => void;
  locale?: string;
  labels?: Partial<MeetingPlannerLabels>;
}

/** MeetingPlanner — one time, everyone's clock. Slide until nobody is asleep. */
export const MeetingPlanner = ({ people, day, value, defaultValue, onValueChange, locale, labels, className, ...props }: MeetingPlannerProps) => {
  const l = { ...meetingWords, ...labels };
  const loc = useLocale(locale);
  const start = useMemo(() => midnightIn(day, people[0]?.zone ?? "UTC").getTime(), [day, people]);
  const [own, setOwn] = useState(() => defaultValue ?? new Date(start + 12 * 36e5));
  const at = value ?? own, half = clamp(Math.round((at.getTime() - start) / 18e5), 0, 47);
  const set = (n: number) => { const d = new Date(start + clamp(n, 0, 47) * 18e5); setOwn(d); onValueChange?.(d); };
  const time = (p: MeetingPerson) => new Intl.DateTimeFormat(loc, { timeZone: p.zone, weekday: "short", hour: "numeric", minute: "2-digit" }).format(new Date(start + half * 18e5));
  const fill = ["bg-sunken", "bg-[color-mix(in_oklab,var(--yay-color-success)_32%,var(--yay-color-surface))]", "bg-success"];
  const strip = useRef<HTMLDivElement>(null);
  const point = (e: ReactPointerEvent) => { const r = strip.current!.getBoundingClientRect(); set(Math.floor(((e.clientX - r.left) / r.width) * 48)); };
  return (
    <div data-slot="meeting-planner" className={cn(panel, "flex w-full max-w-2xl flex-col gap-5 p-5", className)} {...props}>
      <div
        ref={strip} role="slider" tabIndex={0} aria-label={l.title} aria-valuemin={0} aria-valuemax={47} aria-valuenow={half}
        aria-valuetext={people.map((p) => `${p.name} ${time(p)}, ${l.comfort[hourComfort(new Date(start + half * 18e5), p.zone)]}`).join(". ")} suppressHydrationWarning
        className={cn("flex cursor-ew-resize touch-pan-y select-none flex-col gap-5 rounded-[8px]", focusRing)}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); point(e); }}
        onPointerMove={(e) => e.buttons === 1 && point(e)}
        onKeyDown={(e) => {
          const n = { ArrowRight: half + 1, ArrowUp: half + 1, ArrowLeft: half - 1, ArrowDown: half - 1, PageUp: half + 6, PageDown: half - 6, Home: 0, End: 47 }[e.key];
          if (n !== undefined) { e.preventDefault(); set(n); }
        }}
      >
        {people.map((p) => {
          const c = hourComfort(new Date(start + half * 18e5), p.zone);
          return (
            <div key={p.id} className="flex flex-col gap-2">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3"><span className="min-w-0 font-display font-bold">{p.name}</span><span className={cn("shrink-0 tabular-nums max-w-full wrap-anywhere", c ? "" : "text-danger")} suppressHydrationWarning>{time(p)}, {l.comfort[c]}</span></div>
              <div className="relative flex gap-px">
                {Array.from({ length: 24 }, (_, h) => <span key={h} className={cn("h-8 flex-1 first:rounded-s-[7px] last:rounded-e-[7px]", fill[hourComfort(new Date(start + h * 36e5), p.zone)])} />)}
                <span className="absolute -inset-y-1 w-1.5 -translate-x-1/2 rounded-full bg-fg ring-2 ring-surface" style={{ left: `${((half + 0.5) / 48) * 100}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <Button variant="paper" className="self-start" onClick={() => { const d = bestMeetingHour(day, people); setOwn(d); onValueChange?.(d); }}>{l.best}</Button>
    </div>
  );
};

/* ---- BudgetSplit ---------------------------------------------------------- */

/** Moves one share and lets the unlocked others make room, so the sum stays the same. */
export const rebalance = (values: Record<string, number>, id: string, next: number, locked: string[] = [], total = 100): Record<string, number> => {
  const ids = Object.keys(values), free = ids.filter((k) => k !== id && !locked.includes(k));
  const held = ids.filter((k) => k !== id && locked.includes(k)).reduce((a, k) => a + values[k]!, 0);
  const room = Math.max(0, total - held), mine = free.length ? clamp(Math.round(next), 0, room) : room, rest = room - mine;
  const sum = free.reduce((a, k) => a + values[k]!, 0);
  const exact = free.map((k) => (sum ? (values[k]! / sum) * rest : rest / free.length)), whole = exact.map(Math.floor);
  let left = rest - whole.reduce((a, b) => a + b, 0);
  for (const i of exact.map((x, i) => [x - whole[i]!, i] as const).sort((a, b) => b[0] - a[0]).map((x) => x[1])) { if (left <= 0) break; whole[i]!++; left--; }
  return Object.fromEntries(ids.map((k) => [k, k === id ? mine : locked.includes(k) ? values[k]! : whole[free.indexOf(k)]!]));
};

export interface BudgetSplitProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  parts: { id: string; label: string }[];
  /** Whole numbers that add up to total. */
  value?: Record<string, number>;
  defaultValue?: Record<string, number>;
  onValueChange?: (value: Record<string, number>) => void;
  total?: number;
  /** A share as words: `(n) => \`€${n * 40}\`` */
  format?: (n: number) => string;
  label?: string;
  lockLabel?: (part: string) => string;
}
const tones = ["var(--yay-color-primary)", "var(--yay-color-accent)", "var(--yay-color-success)", "color-mix(in oklab, var(--yay-color-primary) 45%, var(--yay-color-surface))", "color-mix(in oklab, var(--yay-color-accent) 45%, var(--yay-color-surface))", "color-mix(in oklab, var(--yay-color-success) 45%, var(--yay-color-surface))"];

/** BudgetSplit — sliders that always add up. Lock the ones that mustn't move. */
export const BudgetSplit = ({ parts: list, value, defaultValue, onValueChange, total = 100, format = (n) => `${n}%`, label = "How it's split", lockLabel = (p) => `Lock ${p}`, className, ...props }: BudgetSplitProps) => {
  const [own, setOwn] = useState(() => defaultValue ?? rebalance(Object.fromEntries(list.map((p) => [p.id, 0])), list[0]?.id ?? "", total / Math.max(1, list.length), [], total));
  const [locked, setLocked] = useState<string[]>([]);
  const v = value ?? own;
  const set = (id: string, n: number) => { const next = rebalance(v, id, n, locked, total); setOwn(next); onValueChange?.(next); };
  return (
    <div role="group" aria-label={label} data-slot="budget-split" className={cn(panel, "flex w-full max-w-xl flex-col gap-5 p-5", className)} {...props}>
      <div aria-hidden="true" className="flex h-9 gap-0.5 overflow-hidden rounded-[10px] bg-sunken">
        {list.map((p, i) => <span key={p.id} style={{ width: `${((v[p.id] ?? 0) / total) * 100}%`, background: tones[i % tones.length] }} />)}
      </div>
      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {list.map((p, i) => {
          const held = locked.includes(p.id);
          return (
            <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4">
              <span className="flex min-w-0 items-center gap-2.5 font-display font-bold"><span aria-hidden="true" className="size-3.5 shrink-0 rounded-full" style={{ background: tones[i % tones.length] }} /><span className="truncate">{p.label}</span></span>
              <span className="min-w-16 text-end font-semibold tabular-nums">{format(v[p.id] ?? 0)}</span>
              <Slider aria-label={p.label} min={0} max={total} value={[v[p.id] ?? 0]} disabled={held} getValueText={format} onValueChange={([n]) => set(p.id, n!)} />
              <button type="button" aria-pressed={held} aria-label={lockLabel(p.label)} onClick={() => setLocked((x) => (held ? x.filter((k) => k !== p.id) : [...x, p.id]))} className={cn("grid size-11 cursor-pointer place-items-center justify-self-end rounded-full border-0", focusRing, held ? "bg-fg text-canvas" : "bg-sunken text-fg")}>
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="9" rx="2.500" /><path d={held ? "M8 11V8a4 4 0 0 1 8 0v3" : "M8 11V7a4 4 0 0 1 7.500-2"} /></svg>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/* ---- PhotoPins ------------------------------------------------------------ */

export interface PhotoPin {
  id: string;
  /** From the left and the top, 0 to 100. */
  x: number;
  y: number;
  text: string;
  author?: string;
  done?: boolean;
}
export interface PhotoPinsLabels {
  help: string;
  add: string;
  pin: (n: number, text: string) => string;
  draft: string;
  note: string;
  save: string;
  cancel: string;
  empty: string;
  none: string;
  resolve: (n: number) => string;
  failed: string;
}
const pinWords: PhotoPinsLabels = { help: "Press the picture where you want to say something.", add: "Add a note", pin: (n, t) => `Note ${n}: ${t}`, draft: "New note. Move it with the arrow keys.", note: "Your note", save: "Pin it", cancel: "Cancel", empty: "Write a few words first.", none: "No notes yet.", resolve: (n) => `Mark note ${n} as done`, failed: "That didn't work. Try again." };

export interface PhotoPinsProps extends Omit<ComponentProps<"div">, "children"> {
  /** The picture: an img with alt text. */
  children: ReactNode;
  pins: PhotoPin[];
  /** Return a message if it didn't work. */
  onAdd: (pin: Pick<PhotoPin, "x" | "y" | "text">) => Promise<string | void> | string | void;
  onDoneChange?: (id: string, done: boolean) => void;
  labels?: Partial<PhotoPinsLabels>;
}

/** PhotoPins — notes pinned to a spot on a picture, for proofs, rooms and screenshots. */
export const PhotoPins = ({ children, pins, onAdd, onDoneChange, labels, className, ...props }: PhotoPinsProps) => {
  const l = { ...pinWords, ...labels };
  const [draft, setDraft] = useState<{ x: number; y: number } | null>(null);
  const [text, setText] = useState("");
  const [at, setAt] = useState<string | null>(null);
  const { busy, error, setError, save } = useSave(l.failed);
  const uid = useId(), box = useRef<HTMLTextAreaElement>(null), adder = useRef<HTMLButtonElement>(null);
  const open = (x: number, y: number) => { setDraft({ x: clamp(x, 2, 98), y: clamp(y, 2, 98) }); setAt(null); setError(""); requestAnimationFrame(() => box.current?.focus({ preventScroll: true })); };
  const close = () => { setDraft(null); setText(""); setError(""); requestAnimationFrame(() => adder.current?.focus({ preventScroll: true })); };
  const dot = "absolute grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full rounded-bl-[4px] border-2 border-[#fffdf7] font-display text-sm font-extrabold tabular-nums shadow-[0_2px_6px_rgb(0_0_0/0.45)]";
  return (
    <div data-slot="photo-pins" className={cn("@container w-full text-fg", className)} {...props}>
      <div className="grid gap-5 @2xl:grid-cols-[1.500fr_1fr]">
        <div className="relative self-start overflow-hidden rounded-card">
          <div className="cursor-crosshair [&>*]:block [&>*]:h-auto [&>*]:w-full" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); open(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100); }}>{children}</div>
          {pins.map((p, i) => <button key={p.id} type="button" aria-label={l.pin(i + 1, p.text)} aria-pressed={at === p.id} onClick={() => { setAt(at === p.id ? null : p.id); }} className={cn(dot, "cursor-pointer", focusRing, at === p.id ? "z-10 scale-115 bg-accent text-on-accent" : p.done ? "bg-[#6b675f] text-[#fffdf7]" : "bg-primary text-on-primary")} style={{ left: `${p.x}%`, top: `${p.y}%` }}>{p.done ? "✓" : i + 1}</button>)}
          {draft ? (
            <button
              type="button" aria-label={l.draft} className={cn(dot, "z-10 cursor-move bg-accent text-on-accent", focusRing)} style={{ left: `${draft.x}%`, top: `${draft.y}%` }}
              onKeyDown={(e) => { const m = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (m) { e.preventDefault(); setDraft({ x: clamp(draft.x + m[0]!, 2, 98), y: clamp(draft.y + m[1]!, 2, 98) }); } }}
            >+</button>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          {draft ? (
            <form noValidate className={cn(panel, "flex flex-col gap-3 p-4")} onKeyDown={(e) => e.key === "Escape" && close()} onSubmit={async (e) => { e.preventDefault(); if (!text.trim()) { setError(l.empty); box.current?.focus(); return; } if (await save(() => onAdd({ ...draft, text: text.trim() }))) close(); }}>
              <label htmlFor={uid} className="font-display font-bold">{l.note}</label>
              <Textarea ref={box} id={uid} rows={2} value={text} aria-invalid={Boolean(error) || undefined} onChange={(e) => { setText(e.target.value); setError(""); }} />
              <Problem>{error}</Problem>
              <div className="flex gap-2"><Button type="submit" size="sm" aria-busy={busy || undefined}>{l.save}</Button><Button size="sm" variant="ghost" onClick={close}>{l.cancel}</Button></div>
            </form>
          ) : <div className="flex flex-col items-start gap-3"><p className="m-0 text-fg-muted">{l.help}</p><Button ref={adder} size="sm" variant="paper" onClick={() => open(50, 50)}>{l.add}</Button></div>}
          {pins.length ? (
            <ol className="m-0 flex list-none flex-col p-0">
              {pins.map((p, i) => (
                <li key={p.id} className={cn("flex items-start gap-3 rounded-[12px] p-2.5", at === p.id && "bg-sunken")}>
                  <span aria-hidden="true" className="mt-0.5 w-5 shrink-0 text-end font-display font-extrabold tabular-nums">{i + 1}</span>
                  <span className="min-w-0 flex-1"><span className={cn(p.done && "text-fg-muted line-through")}>{p.text}</span>{p.author ? <span className="block text-sm text-fg-muted">{p.author}</span> : null}</span>
                  {onDoneChange ? <input type="checkbox" aria-label={l.resolve(i + 1)} checked={Boolean(p.done)} onChange={(e) => onDoneChange(p.id, e.target.checked)} className={cn("mt-0.5 size-6 shrink-0 accent-(--yay-color-primary)", focusRing)} /> : null}
                </li>
              ))}
            </ol>
          ) : <p className="m-0 text-fg-muted">{l.none}</p>}
        </div>
      </div>
    </div>
  );
};

/* ---- FindReplace ---------------------------------------------------------- */

export interface FindOptions { matchCase?: boolean; wholeWord?: boolean }
/** Where a text appears, as [start, end] pairs. */
export const findMatches = (text: string, query: string, { matchCase, wholeWord }: FindOptions = {}): [number, number][] => {
  if (!query) return [];
  const safe = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(wholeWord ? `(?<![\\p{L}\\p{N}_])${safe}(?![\\p{L}\\p{N}_])` : safe, matchCase ? "gu" : "giu");
  return [...text.matchAll(re)].map((m) => [m.index, m.index + m[0].length]);
};
export interface FindReplaceLabels {
  find: string;
  replace: string;
  matchCase: string;
  wholeWord: string;
  previous: string;
  next: string;
  one: string;
  all: string;
  count: (at: number, all: number) => string;
  none: string;
  replaced: (n: number) => string;
  text: string;
}
const findWords: FindReplaceLabels = { find: "Find", replace: "Replace with", matchCase: "Match case", wholeWord: "Whole words", previous: "Previous match", next: "Next match", one: "Replace", all: "Replace all", count: (a, n) => `${a} of ${n}`, none: "No matches", replaced: (n) => (n === 1 ? "1 replaced" : `${n} replaced`), text: "Text" };

export interface FindReplaceProps extends Omit<ComponentProps<"div">, "onChange"> {
  value: string;
  onValueChange: (value: string) => void;
  defaultQuery?: string;
  labels?: Partial<FindReplaceLabels>;
}

/** FindReplace — find words in a text, step through them and swap one or all. */
export const FindReplace = ({ value, onValueChange, defaultQuery = "", labels, className, ...props }: FindReplaceProps) => {
  const l = { ...findWords, ...labels };
  const [query, setQuery] = useState(defaultQuery);
  const [swap, setSwap] = useState("");
  const [opt, setOpt] = useState<FindOptions>({});
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState("");
  const hits = useMemo(() => findMatches(value, query, opt), [value, query, opt]);
  const now = hits.length ? at % hits.length : 0;
  const view = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = view.current, m = el?.querySelector<HTMLElement>("[data-now]");
    if (el && m && (m.offsetTop < el.scrollTop || m.offsetTop + m.offsetHeight > el.scrollTop + el.clientHeight)) el.scrollTop = m.offsetTop - el.clientHeight / 2;
  }, [now, hits]);
  const step = (d: number) => { setSaid(""); if (hits.length) setAt((now + d + hits.length) % hits.length); };
  const one = () => { const h = hits[now]; if (!h) return; onValueChange(value.slice(0, h[0]) + swap + value.slice(h[1])); setSaid(l.replaced(1)); const again = findMatches(swap, query, opt).length; setAt(now + again); };
  const all = () => { if (!hits.length) return; let out = "", from = 0; for (const [a, b] of hits) { out += value.slice(from, a) + swap; from = b; } onValueChange(out + value.slice(from)); setAt(0); setSaid(l.replaced(hits.length)); };
  const flag = (k: keyof FindOptions, name: string) => <label className="flex min-h-9 cursor-pointer items-center gap-2 font-semibold min-w-0 wrap-anywhere"><input type="checkbox" checked={Boolean(opt[k])} onChange={(e) => { setOpt({ ...opt, [k]: e.target.checked }); setAt(0); setSaid(""); }} className={cn("size-5 accent-(--yay-color-primary)", focusRing)} />{name}</label>;
  const arrow = (d: 1 | -1) => <Button size="icon" variant="paper" aria-label={d > 0 ? l.next : l.previous} aria-disabled={!hits.length || undefined} onClick={() => step(d)}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d={d > 0 ? "m6 9 6 6 6-6" : "m6 15 6-6 6 6"} /></svg></Button>;
  return (
    <div data-slot="find-replace" className={cn(panel, "@container flex w-full max-w-2xl flex-col gap-4 p-5", className)} {...props}>
      <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-3 @lg:grid-cols-[minmax(0,1fr)_auto]">
        <label className="flex min-w-0 flex-col gap-1.5 font-semibold">{l.find}<Input value={query} onChange={(e) => { setQuery(e.target.value); setAt(0); setSaid(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); step(e.shiftKey ? -1 : 1); } }} /></label>
        <div className="flex gap-2">{arrow(-1)}{arrow(1)}</div>
        <label className="flex min-w-0 flex-col gap-1.5 font-semibold">{l.replace}<Input value={swap} onChange={(e) => setSwap(e.target.value)} /></label>
        <div className="flex flex-wrap gap-2"><Button variant="paper" aria-disabled={!hits.length || undefined} onClick={one}>{l.one}</Button><Button aria-disabled={!hits.length || undefined} onClick={all}>{l.all}</Button></div>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">{flag("matchCase", l.matchCase)}{flag("wholeWord", l.wholeWord)}<span role="status" className="ms-auto text-fg-muted tabular-nums min-w-0 wrap-anywhere">{[said, query ? (hits.length ? l.count(now + 1, hits.length) : l.none) : ""].filter(Boolean).join(". ")}</span></div>
      <div ref={view} role="region" aria-label={l.text} tabIndex={0} className={cn("relative max-h-64 overflow-y-auto whitespace-pre-wrap rounded-[12px] bg-sunken p-4 leading-relaxed", focusRing)}>
        {hits.map(([a, b], i) => <Fragment key={i}>{value.slice(i ? hits[i - 1]![1] : 0, a)}<mark data-now={i === now || undefined} className={cn("rounded-[4px] px-0.5", i === now ? "bg-primary text-on-primary" : "bg-[color-mix(in_oklab,var(--yay-color-primary)_24%,var(--yay-color-surface))] text-fg")}>{value.slice(a, b)}</mark></Fragment>)}
        {value.slice(hits.length ? hits[hits.length - 1]![1] : 0)}
      </div>
    </div>
  );
};

/* ---- UnitInput ------------------------------------------------------------ */

export interface UnitChoice {
  id: string;
  label: string;
  /** How much one of these is in your base unit: with kilos as the base, a pound is 0.45359237. */
  size: number;
}
export interface UnitInputProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** Names the number box. */
  label: string;
  units: UnitChoice[];
  /** Always in the base unit, whatever is on screen. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  defaultUnit?: string;
  /** Most decimals to show. */
  digits?: number;
  unitLabel?: (label: string) => string;
}

/** UnitInput — a number and its unit. Switch from kilos to pounds and the number follows; what you save never drifts. */
export const UnitInput = ({ label, units, value, defaultValue = null, onValueChange, defaultUnit, digits = 2, unitLabel = (x) => `Unit for ${x}`, className, ...props }: UnitInputProps) => {
  const [own, setOwn] = useState<number | null>(defaultValue);
  const [unit, setUnit] = useState(defaultUnit ?? units[0]?.id ?? "");
  const [typing, setTyping] = useState<string | null>(null);
  const v = value === undefined ? own : value, size = units.find((u) => u.id === unit)?.size ?? 1;
  const uid = useId();
  return (
    <div data-slot="unit-input" className={cn("flex w-full max-w-xs flex-col gap-1.5 text-fg", className)} {...props}>
      <label htmlFor={uid} className="font-display font-bold">{label}</label>
      <div className="flex gap-2">
        <Input
          id={uid} inputMode="decimal" className="min-w-0 flex-1 tabular-nums" value={typing ?? (v === null ? "" : String(Number((v / size).toFixed(digits))))}
          onChange={(e) => {
            const t = e.target.value.replace(/[^\d.,-]/g, ""), n = Number(t.replace(",", "."));
            setTyping(t);
            const next = t.trim() === "" || Number.isNaN(n) ? null : Number((n * size).toPrecision(12));
            setOwn(next); onValueChange?.(next);
          }}
          onBlur={() => setTyping(null)}
        />
        <NativeSelect aria-label={unitLabel(label)} className="w-28 shrink-0" value={unit} onChange={(e) => { setTyping(null); setUnit(e.target.value); }}>{units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}</NativeSelect>
      </div>
    </div>
  );
};
