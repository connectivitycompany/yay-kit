"use client";

import { useEffect, useId, useMemo, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { contrastRatio } from "../lib/color-system";
import { focusRing } from "../lib/play";
import { Problem, useSave } from "../lib/use-save";
import { Button } from "./button";
import { CloseButton } from "./close-button";
import { useLocale } from "./i18n";
import { Input } from "./input";
import { NativeSelect } from "./native-select";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { slugify } from "./practical";

const panel = "rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker";
const chip = cn("min-h-10 cursor-pointer rounded-[min(var(--yay-radius-pill),1.375rem)] border-2 px-3.5 text-sm font-semibold min-w-0 wrap-anywhere", focusRing);
const picked = "border-fg bg-fg text-surface", loose = "border-line bg-surface hover:border-fg-muted";
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/* ---- AwayStatus ----------------------------------------------------------- */

export interface AwayChoice { id: string; label: string; tone?: "success" | "accent" | "danger" | "muted" }
export interface AwayValue { id: string; /** When it goes back to the first choice. */ until?: Date }
export interface AwayStatusProps extends Omit<ComponentProps<"button">, "value" | "defaultValue" | "onChange"> {
  choices?: AwayChoice[];
  value?: AwayValue;
  defaultValue?: AwayValue;
  onValueChange?: (value: AwayValue) => void;
  /** Minutes offered for "clear after". */
  spans?: number[];
  labels?: { clear?: string; never?: string; tomorrow?: string; until?: (time: string) => string; status?: string };
  locale?: string;
}
const awayChoices: AwayChoice[] = [{ id: "here", label: "Here", tone: "success" }, { id: "focus", label: "Heads down", tone: "accent" }, { id: "meeting", label: "In a meeting", tone: "danger" }, { id: "away", label: "Away", tone: "muted" }];
const dots = { success: "bg-success", accent: "bg-accent", danger: "bg-danger", muted: "bg-fg-muted" };

/** AwayStatus — say what you're up to and for how long. It clears itself when the time is up. */
export const AwayStatus = ({ choices = awayChoices, value, defaultValue, onValueChange, spans = [30, 60, 240], labels, locale: localeProp, className, ...props }: AwayStatusProps) => {
  const l = { clear: "Clear after", never: "Don't clear", tomorrow: "Tomorrow", until: (t: string) => `until ${t}`, status: "Your status", ...labels };
  const locale = useLocale(localeProp);
  const [own, setOwn] = useState<AwayValue>(defaultValue ?? { id: choices[0]!.id });
  const [span, setSpan] = useState<number | "tomorrow" | null>(null);
  const v = value ?? own, now = choices.find((c) => c.id === v.id) ?? choices[0]!, home = choices[0]!.id;
  const set = (next: AwayValue) => { setOwn(next); onValueChange?.(next); };
  const latest = useRef(set);
  useEffect(() => { latest.current = set; });
  const end = v.until?.getTime();
  useEffect(() => {
    if (!end) return;
    // long timers overflow, so look again at least once an hour
    let t: ReturnType<typeof setTimeout>;
    const look = () => { const left = end - Date.now(); if (left <= 0) { setSpan(null); latest.current({ id: home }); } else t = setTimeout(look, Math.min(left, 3600000)); };
    look();
    return () => clearTimeout(t);
  }, [end, home]);
  const later = (s: number | "tomorrow" | null) => { if (s === null) return undefined; const d = new Date(); if (s === "tomorrow") { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else d.setMinutes(d.getMinutes() + s); return d; };
  const long = (m: number) => new Intl.NumberFormat(locale, { style: "unit", unit: m < 60 ? "minute" : "hour", unitDisplay: "long" }).format(m < 60 ? m : m / 60);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" data-slot="away-status" className={cn("inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[min(var(--yay-radius-pill),1.375rem)] border-2 border-line bg-surface px-4 py-1.5 text-start font-semibold text-fg hover:border-fg-muted max-w-full wrap-anywhere", focusRing, className)} {...props}>
          <span aria-hidden="true" className={cn("size-3 shrink-0 rounded-full", dots[now.tone ?? "muted"])} />
          <span className="min-w-0">{now.label}</span>
          {v.until ? <span className="font-normal text-fg-muted">{l.until(new Intl.DateTimeFormat(locale, { ...(v.until.toDateString() === new Date().toDateString() ? {} : { weekday: "short" }), hour: "numeric", minute: "2-digit" }).format(v.until))}</span> : null}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-72 flex-col gap-4 p-4">
        <div role="group" aria-label={l.status} className="flex flex-col gap-1">
          {choices.map((c) => (
            <button key={c.id} type="button" aria-pressed={c.id === v.id} onClick={() => set({ id: c.id, until: c.id === home ? undefined : later(span) })} className={cn("flex wrap-anywhere min-h-11 cursor-pointer items-center gap-3 rounded-[12px] px-3 text-start font-semibold hover:bg-fg/6 aria-pressed:bg-sunken", focusRing)}>
              <span aria-hidden="true" className={cn("size-3 shrink-0 rounded-full", dots[c.tone ?? "muted"])} />{c.label}
            </button>
          ))}
        </div>
        {v.id === home ? null : (
          <div role="group" aria-label={l.clear} className="border-t-2 border-dashed border-line pt-3">
            <p className="m-0 mb-2 text-sm text-fg-muted">{l.clear}</p>
            <div className="flex flex-wrap gap-2">
              {([...spans, "tomorrow", null] as const).map((s) => <button key={String(s)} type="button" aria-pressed={span === s} onClick={() => { setSpan(s); set({ id: v.id, until: later(s) }); }} className={cn(chip, span === s ? picked : loose)}>{s === null ? l.never : s === "tomorrow" ? l.tomorrow : long(s)}</button>)}
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

/* ---- ContrastCheck -------------------------------------------------------- */

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
const hexOf = (c: number[]) => `#${c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("")}`;
const bright = (hex: string) => contrastRatio(hex, "#000000") > 4.6;
/** The closest shade of `text` that reaches `goal` on `back`. */
export const readableShade = (text: string, back: string, goal = 4.5) => {
  if (contrastRatio(text, back) >= goal) return text;
  const from = rgb(text);
  for (let i = 1; i <= 100; i++) for (const end of bright(back) ? [0, 255] : [255, 0]) { const c = hexOf(from.map((v) => v + ((end - v) * i) / 100)); if (contrastRatio(c, back) >= goal) return c; }
  return bright(back) ? "#000000" : "#ffffff";
};
export interface ContrastCheckProps extends Omit<ComponentProps<"div">, "onChange"> {
  defaultText?: string;
  defaultBack?: string;
  onColorsChange?: (colors: { text: string; back: string }) => void;
  sample?: ReactNode;
  labels?: { text?: string; back?: string; small?: string; large?: string; strict?: string; pass?: string; fail?: string; fix?: (hex: string) => string; swap?: string };
}

/** ContrastCheck — two colours, a sample, and whether people can read it. Offers the nearest shade that works. */
export const ContrastCheck = ({ defaultText = "#8a8f98", defaultBack = "#ffffff", onColorsChange, sample = "Can everybody read this?", labels, className, ...props }: ContrastCheckProps) => {
  const l = { text: "Text", back: "Background", small: "Body text", large: "Large text", strict: "Strictest level", pass: "Passes", fail: "Too faint", fix: (h: string) => `Use ${h} instead`, swap: "Swap colours", ...labels };
  const [c, setC] = useState({ text: defaultText, back: defaultBack });
  const [typed, setTyped] = useState({ text: defaultText, back: defaultBack });
  const id = useId();
  const set = (next: typeof c) => { setC(next); setTyped(next); onColorsChange?.(next); };
  const type = (k: "text" | "back", raw: string) => {
    setTyped({ ...typed, [k]: raw });
    const h = raw.trim().replace(/^#?/, "#").toLowerCase(), full = /^#[\da-f]{3}$/.test(h) ? `#${[...h.slice(1)].map((x) => x + x).join("")}` : h;
    if (/^#[\da-f]{6}$/.test(full)) { const next = { ...c, [k]: full }; setC(next); onColorsChange?.(next); }
  };
  const ratio = contrastRatio(c.text, c.back), better = readableShade(c.text, c.back);
  return (
    <div data-slot="contrast-check" className={cn(panel, "@container w-full max-w-xl overflow-hidden", className)} {...props}>
      <div className="grid min-h-36 place-items-center p-6 text-center text-xl font-semibold transition-colors duration-300 min-w-0 wrap-anywhere" style={{ background: c.back, color: c.text }}>{sample}</div>
      <div className="flex flex-col gap-5 p-5">
        <div className="grid items-end gap-4 @md:grid-cols-[1fr_auto_1fr]">
          {(["text", "back"] as const).map((k, i) => (
            <div key={k} className={cn("flex flex-col gap-1.5", i && "@md:order-3")}>
              <label htmlFor={`${id}-${k}`} className="font-semibold min-w-0 wrap-anywhere">{l[k]}</label>
              <div className="flex gap-2">
                <input type="color" aria-label={`${l[k]}, picker`} value={c[k]} onChange={(e) => set({ ...c, [k]: e.target.value })} className={cn("size-11 shrink-0 cursor-pointer rounded-[10px] border-2 border-line bg-surface p-0.5", focusRing)} />
                <Input id={`${id}-${k}`} value={typed[k]} spellCheck={false} onChange={(e) => type(k, e.target.value)} onBlur={() => setTyped(c)} className="min-w-0 font-mono" />
              </div>
            </div>
          ))}
          <Button size="icon" variant="paper" aria-label={l.swap} onClick={() => set({ text: c.back, back: c.text })} className="@md:order-2"><svg aria-hidden="true" viewBox="0 0 24 24" {...stroke}><path d="M4 9h15l-4-4M20 15H5l4 4" /></svg></Button>
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t-2 border-dashed border-line pt-4">
          <output aria-live="polite" className="font-display text-4xl font-extrabold tabular-nums tracking-[-0.03em]">{(Math.floor(ratio * 100) / 100).toFixed(2)}</output>
          <ul className="m-0 flex min-w-52 flex-1 list-none flex-col gap-1 p-0">
            {([[l.small, 4.5], [l.large, 3], [l.strict, 7]] as const).map(([name, goal]) => <li key={name} className="flex justify-between gap-4 wrap-anywhere"><span>{name}</span><strong className={ratio >= goal ? "text-success min-w-0 wrap-anywhere" : "text-danger min-w-0 wrap-anywhere"}>{ratio >= goal ? l.pass : l.fail}</strong></li>)}
          </ul>
        </div>
        {better === c.text ? null : <Button size="sm" variant="paper" onClick={() => set({ ...c, text: better })} className="self-start"><span aria-hidden="true" className="size-4 rounded-full border-2 border-line" style={{ background: better }} />{l.fix(better)}</Button>}
      </div>
    </div>
  );
};

/* ---- ReadingSettings ------------------------------------------------------ */

export interface ReadingChoice { size: number; spacing: number; width: number; face: "plain" | "book" }
export interface ReadingSettingsProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  value?: ReadingChoice;
  defaultValue?: ReadingChoice;
  onValueChange?: (value: ReadingChoice) => void;
  labels?: { size?: string; spacing?: string; width?: string; face?: string; plain?: string; book?: string; reset?: string; smaller?: string; larger?: string };
}
const reading: ReadingChoice = { size: 18, spacing: 1.6, width: 62, face: "plain" };
/** Spread on your article to use the reader's choices. */
export const readingStyle = (v: ReadingChoice): CSSProperties => ({ fontSize: v.size, lineHeight: v.spacing, maxWidth: `${v.width}ch`, fontFamily: v.face === "book" ? "Charter, 'Iowan Old Style', Georgia, serif" : undefined });

/** ReadingSettings — text size, line spacing, line length and typeface, applied to whatever is inside. */
export const ReadingSettings = ({ value, defaultValue = reading, onValueChange, labels, children, className, ...props }: ReadingSettingsProps) => {
  const l = { size: "Text size", spacing: "Line spacing", width: "Line length", face: "Typeface", plain: "Plain", book: "Book", reset: "Start over", smaller: "less", larger: "more", ...labels };
  const [own, setOwn] = useState(defaultValue);
  const v = value ?? own;
  const set = (part: Partial<ReadingChoice>) => { const next = { ...v, ...part }; setOwn(next); onValueChange?.(next); };
  const rows = [["size", 14, 30, 2, `${v.size}`], ["spacing", 1.2, 2.2, 0.2, v.spacing.toFixed(1)], ["width", 38, 86, 8, `${v.width}`]] as const;
  return (
    <div data-slot="reading-settings" className={cn("@container w-full text-fg", className)} {...props}>
      <div className={cn(panel, "mb-8 flex flex-wrap items-end gap-x-6 gap-y-4 p-4")}>
        {rows.map(([k, min, max, step, shown]) => (
          <div key={k} role="group" aria-label={l[k]} className="flex flex-col gap-1.5">
            <span aria-hidden="true" className="text-sm text-fg-muted">{l[k]}</span>
            <div className="flex items-center gap-1">
              <Button size="icon" variant="ghost" aria-label={`${l[k]}, ${l.smaller}`} disabled={v[k] <= min} onClick={() => set({ [k]: Number(clamp(v[k] - step, min, max).toFixed(1)) })}>−</Button>
              <span aria-live="polite" className="w-8 text-center font-display font-bold tabular-nums">{shown}</span>
              <Button size="icon" variant="ghost" aria-label={`${l[k]}, ${l.larger}`} disabled={v[k] >= max} onClick={() => set({ [k]: Number(clamp(v[k] + step, min, max).toFixed(1)) })}>+</Button>
            </div>
          </div>
        ))}
        <div role="group" aria-label={l.face} className="flex flex-col gap-1.5">
          <span aria-hidden="true" className="text-sm text-fg-muted">{l.face}</span>
          <div className="flex gap-2">{(["plain", "book"] as const).map((f) => <button key={f} type="button" aria-pressed={v.face === f} onClick={() => set({ face: f })} className={cn(chip, v.face === f ? picked : loose)} style={{ fontFamily: readingStyle({ ...v, face: f }).fontFamily }}>{l[f]}</button>)}</div>
        </div>
        <Button size="sm" variant="ghost" onClick={() => set(defaultValue)} className="ms-auto">{l.reset}</Button>
      </div>
      <div className="transition-[font-size,line-height,max-width] duration-200 motion-reduce:transition-none" style={readingStyle(v)}>{children}</div>
    </div>
  );
};

/* ---- ZoomControl ---------------------------------------------------------- */

export interface ZoomControlProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** 1 is 100%. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (zoom: number) => void;
  /** The stops the buttons go through. */
  stops?: number[];
  /** Works out the zoom that shows everything. Leave out to hide the button. */
  onFit?: () => number;
  labels?: { group?: string; out?: string; in?: string; level?: string; fit?: string };
}

/** ZoomControl — closer, further, a level you can type, and one press to fit everything in. */
export const ZoomControl = ({ value, defaultValue = 1, onValueChange, stops = [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4], onFit, labels, className, ...props }: ZoomControlProps) => {
  const l = { group: "Zoom", out: "Zoom out", in: "Zoom in", level: "Zoom level", fit: "Fit", ...labels };
  const [own, setOwn] = useState(defaultValue);
  const [text, setText] = useState<string | null>(null);
  const v = value ?? own, low = stops[0]!, high = stops[stops.length - 1]!;
  const set = (z: number) => { const next = clamp(Math.round(z * 100) / 100, low, high); setOwn(next); if (next !== v) onValueChange?.(next); };
  const commit = () => { const n = parseFloat((text ?? "").replace(",", ".")); setText(null); if (n > 0) set(n / 100); };
  const step = (d: number) => set((d > 0 ? stops.find((s) => s > v + 0.001) : [...stops].reverse().find((s) => s < v - 0.001)) ?? v);
  return (
    <div role="group" aria-label={l.group} data-slot="zoom-control" className={cn("inline-flex max-w-full flex-wrap items-center gap-1 rounded-sticker border-2 border-line bg-surface p-1 text-fg", className)} {...props}>
      <Button size="icon" variant="ghost" aria-label={l.out} disabled={v <= low} onClick={() => step(-1)}>−</Button>
      <input
        aria-label={l.level} inputMode="decimal" value={text ?? `${Math.round(v * 100)}%`}
        onFocus={(e) => { setText(String(Math.round(v * 100))); const el = e.currentTarget; requestAnimationFrame(() => el.select()); }}
        onChange={(e) => setText(e.target.value)} onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } else if (e.key === "Escape") { setText(null); } else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); setText(null); step(e.key === "ArrowUp" ? 1 : -1); } }}
        className={cn("h-10 w-16 rounded-[8px] bg-transparent text-center font-display font-bold tabular-nums hover:bg-fg/6", focusRing)}
      />
      <Button size="icon" variant="ghost" aria-label={l.in} disabled={v >= high} onClick={() => step(1)}>+</Button>
      {onFit ? <Button size="sm" variant="ghost" onClick={() => set(onFit())}>{l.fit}</Button> : null}
    </div>
  );
};

/* ---- PageRange ------------------------------------------------------------ */

/** Reads "1-3, 5, 8-" and gives the pages in order, or null when it can't. */
export const parsePages = (text: string, total: number): number[] | null => {
  const out = new Set<number>();
  for (const part of text.split(/[,;]/).map((p) => p.trim()).filter(Boolean)) {
    const m = /^(\d*)\s*(?:([-–])\s*(\d*))?$/.exec(part);
    if (!m || (!m[1] && !m[3])) return null;
    const a = m[1] ? Number(m[1]) : 1, b = m[2] ? (m[3] ? Number(m[3]) : total) : a;
    if (a < 1 || b > total || a > b) return null;
    for (let i = a; i <= b; i++) out.add(i);
  }
  return [...out].sort((a, b) => a - b);
};
/** [1, 2, 3, 5] → "1-3, 5" */
export const pagesText = (pages: number[]) => {
  const parts: string[] = [];
  for (let i = 0; i < pages.length; i++) { const from = pages[i]!; while (pages[i + 1] === pages[i]! + 1) i++; parts.push(pages[i] === from ? `${from}` : `${from}-${pages[i]}`); }
  return parts.join(", ");
};
export interface PageRangeProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  total: number;
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (pages: number[]) => void;
  /** Draws a small page. */
  renderPage?: (page: number) => ReactNode;
  labels?: { field?: string; hint?: string; wrong?: (total: number) => string; all?: string; odd?: string; even?: string; page?: (n: number) => string; count?: (n: number, total: number) => string };
}

/** PageRange — which pages to print or export: type "1-3, 5" or press the pages. Shift takes everything between. */
export const PageRange = ({ total, value, defaultValue, onValueChange, renderPage, labels, className, ...props }: PageRangeProps) => {
  const l = { field: "Pages", hint: "Like 1-3, 5", wrong: (n: number) => `Use pages from 1 to ${n}, like 1-3, 5.`, all: "All", odd: "Odd", even: "Even", page: (n: number) => `Page ${n}`, count: (n: number, t: number) => `${n} of ${t} pages`, ...labels };
  const every = useMemo(() => Array.from({ length: total }, (_, i) => i + 1), [total]);
  const [own, setOwn] = useState(defaultValue ?? every);
  const [text, setText] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const last = useRef<number | null>(null), id = useId();
  const v = value ?? own;
  const set = (pages: number[]) => { setOwn(pages); setBad(false); onValueChange?.(pages); };
  return (
    <div data-slot="page-range" className={cn("flex w-full max-w-xl flex-col gap-4 text-fg", className)} {...props}>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex min-w-48 flex-1 flex-col gap-1.5">
          <label htmlFor={id} className="font-semibold min-w-0 wrap-anywhere">{l.field}</label>
          <Input id={id} value={text ?? pagesText(v)} placeholder={l.hint} aria-invalid={bad || undefined} aria-describedby={bad ? `${id}-e` : undefined}
            onChange={(e) => { setText(e.target.value); const p = parsePages(e.target.value, total); if (p) set(p); }}
            onBlur={() => { if (text === null) return; const ok = parsePages(text, total); setBad(!ok); if (ok) setText(null); }} />
        </div>
        <div className="flex gap-2">{([[l.all, every], [l.odd, every.filter((n) => n % 2)], [l.even, every.filter((n) => !(n % 2))]] as const).map(([name, pages]) => <button key={name} type="button" aria-pressed={v.join() === pages.join()} onClick={() => { setText(null); set([...pages]); }} className={cn(chip, v.join() === pages.join() ? picked : loose)}>{name}</button>)}</div>
      </div>
      {bad ? <p id={`${id}-e`} role="alert" className="m-0 text-sm font-semibold text-danger">{l.wrong(total)}</p> : null}
      <div role="group" aria-label={l.field} className="grid max-h-72 grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-3 overflow-y-auto p-1.5">
        {every.map((n) => {
          const on = v.includes(n);
          return (
            <button key={n} type="button" aria-pressed={on} aria-label={l.page(n)} className={cn("relative aspect-[3/4] cursor-pointer overflow-hidden rounded-[8px] border-2 bg-[#fffdf8] text-[#23201d]", focusRing, on ? "border-primary" : "border-line opacity-50 hover:opacity-80")}
              onClick={(e) => { const from = e.shiftKey && last.current ? last.current : n, [a, b] = from < n ? [from, n] : [n, from]; const next = new Set(v); for (let i = a; i <= b; i++) if (on) next.delete(i); else next.add(i); last.current = n; setText(null); set([...next].sort((x, y) => x - y)); }}>
              {renderPage?.(n) ?? <span aria-hidden="true" className="absolute inset-x-2.5 top-2.5 flex flex-col gap-1">{[80, 100, 92, 100, 60].map((w, i) => <span key={i} className="h-0.5 bg-[#23201d]/25" style={{ width: `${w}%` }} />)}</span>}
              <span className={cn("absolute bottom-1 end-1 grid h-5 min-w-5 place-items-center rounded-[5px] px-1 text-xs font-bold tabular-nums", on ? "bg-primary text-on-primary" : "bg-[#23201d]/10")}>{n}</span>
            </button>
          );
        })}
      </div>
      <p role="status" className="m-0 text-fg-muted">{l.count(v.length, total)}</p>
    </div>
  );
};

/* ---- SortBuilder ---------------------------------------------------------- */

export interface SortField { id: string; label: string; type?: "text" | "number" | "date" }
export interface SortRule { id: string; down?: boolean }
/** Sorts rows by the first rule, then the next one where they tie. Empty values go last. */
export const sortRows = <T extends Record<string, unknown>>(rows: T[], rules: SortRule[], locale?: string): T[] => {
  const words = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
  return [...rows].sort((a, b) => {
    for (const r of rules) {
      const x = a[r.id], y = b[r.id], nx = x === null || x === undefined || x === "", ny = y === null || y === undefined || y === "";
      if (nx || ny) { if (nx && ny) continue; return nx ? 1 : -1; }
      const d = typeof x === "number" && typeof y === "number" ? x - y : x instanceof Date && y instanceof Date ? x.getTime() - y.getTime() : words.compare(String(x), String(y));
      if (d) return r.down ? -d : d;
    }
    return 0;
  });
};
export interface SortBuilderProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  fields: SortField[];
  value?: SortRule[];
  defaultValue?: SortRule[];
  onValueChange?: (rules: SortRule[]) => void;
  labels?: { title?: string; first?: string; then?: string; add?: string; up?: (f: string) => string; remove?: (f: string) => string; field?: (n: number) => string; order?: (f: string) => string; ways?: Record<"text" | "number" | "date", [string, string]>; none?: string };
}

/** SortBuilder — sort by country, then by total. Put the rules in order and switch their direction. */
export const SortBuilder = ({ fields, value, defaultValue = [], onValueChange, labels, className, ...props }: SortBuilderProps) => {
  const l = { title: "Sort", first: "Sort by", then: "then by", add: "Add another", up: (f: string) => `Move ${f} up`, remove: (f: string) => `Stop sorting by ${f}`, field: (n: number) => `Field ${n}`, order: (f: string) => `${f}, order`, ways: { text: ["A to Z", "Z to A"], number: ["Low to high", "High to low"], date: ["Oldest first", "Newest first"] } as Record<"text" | "number" | "date", [string, string]>, none: "In the order they came.", ...labels };
  const [own, setOwn] = useState(defaultValue);
  const box = useRef<HTMLDivElement>(null);
  const v = value ?? own, free = fields.filter((f) => !v.some((r) => r.id === f.id));
  const set = (next: SortRule[]) => { setOwn(next); onValueChange?.(next); };
  return (
    <div ref={box} role="group" aria-label={l.title} data-slot="sort-builder" className={cn(panel, "@container flex w-full max-w-xl flex-col gap-3 p-5", className)} {...props}>
      {v.length ? (
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {v.map((r, i) => {
            const f = fields.find((x) => x.id === r.id), name = f?.label ?? r.id;
            return (
              <li key={r.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-2 @md:grid-cols-[4.5rem_1fr_10rem_auto_auto]">
                <span className="text-fg-muted @max-md:col-span-3">{i ? l.then : l.first}</span>
                <NativeSelect aria-label={l.field(i + 1)} value={r.id} onChange={(e) => set(v.map((x, k) => (k === i ? { ...x, id: e.target.value } : x)))} className="@max-md:col-span-3">
                  {fields.filter((x) => x.id === r.id || free.includes(x)).map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
                </NativeSelect>
                <Button size="sm" variant="paper" aria-label={`${l.order(name)}: ${l.ways[f?.type ?? "text"][r.down ? 1 : 0]}`} onClick={() => set(v.map((x, k) => (k === i ? { ...x, down: !x.down } : x)))} className="min-h-11">{l.ways[f?.type ?? "text"][r.down ? 1 : 0]}</Button>
                <Button size="icon" variant="ghost" aria-label={l.up(name)} disabled={!i} onClick={() => { const next = [...v]; next.splice(i - 1, 0, next.splice(i, 1)[0]!); set(next); }}><svg aria-hidden="true" viewBox="0 0 24 24" {...stroke}><path d="M12 19V5M6 11l6-6 6 6" /></svg></Button>
                <CloseButton aria-label={l.remove(name)} onClick={() => { set(v.filter((_, k) => k !== i)); requestAnimationFrame(() => box.current?.querySelector<HTMLElement>("[data-add]")?.focus()); }} />
              </li>
            );
          })}
        </ol>
      ) : <p className="m-0 text-fg-muted">{l.none}</p>}
      <Button data-add="" size="sm" variant="ghost" aria-disabled={!free.length || undefined} onClick={() => free[0] && set([...v, { id: free[0].id }])} className="-ms-1 self-start">{l.add}</Button>
    </div>
  );
};

/* ---- SlugInput ------------------------------------------------------------ */

/** Like slugify, but keeps a dash at the end so you can go on typing. */
const typedSlug = (text: string) => { const t = text.replace(/['’]/g, "").replace(/ß/g, "ss"), s = slugify(t); return s && /[^\p{L}\p{N}]$/u.test(t) ? `${s}-` : s; };
export interface SlugInputProps extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "prefix"> {
  /** Shown before the box, like "yourshop.com/". */
  prefix?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (slug: string) => void;
  /** Is it free? Return true, or another name to suggest. */
  onCheck: (slug: string) => Promise<true | string> | true | string;
  label?: string;
  labels?: { checking?: string; free?: string; taken?: string; use?: (s: string) => string; failed?: string };
}

/** SlugInput — pick a web address. It tidies what you type, checks it's free and suggests another when it isn't. */
export const SlugInput = ({ prefix = "", value, defaultValue = "", onValueChange, onCheck, label = "Web address", labels, className, id: idProp, ...props }: SlugInputProps) => {
  const l = { checking: "Checking…", free: "It's yours if you want it.", taken: "Somebody has that one.", use: (s: string) => `Use ${s}`, failed: "Couldn't check just now.", ...labels };
  const auto = useId(), id = idProp ?? auto;
  const [own, setOwn] = useState(defaultValue);
  const [state, setState] = useState<{ is: "idle" | "checking" | "free" | "taken" | "failed"; other?: string }>({ is: "idle" });
  const v = value ?? own, clean = v.replace(/-+$/, ""), check = useRef(onCheck);
  useEffect(() => { check.current = onCheck; });
  useEffect(() => {
    if (!clean) return setState({ is: "idle" });
    let live = true;
    setState({ is: "checking" });
    const t = setTimeout(async () => { try { const r = await check.current(clean); if (live) setState(r === true ? { is: "free" } : { is: "taken", other: r }); } catch { if (live) setState({ is: "failed" }); } }, 400);
    return () => { live = false; clearTimeout(t); };
  }, [clean]);
  const set = (text: string) => { const s = typedSlug(text); setOwn(s); onValueChange?.(s); };
  return (
    <div data-slot="slug-input" className={cn("flex w-full max-w-md flex-col gap-2 text-fg", className)}>
      <label htmlFor={id} className="font-semibold min-w-0 wrap-anywhere">{label}</label>
      <div dir="ltr" className="flex min-h-11 items-center rounded-sticker border-2 border-line bg-surface ps-4 transition-colors hover:border-fg-muted focus-within:border-fg">
        {prefix ? <span className="max-w-1/2 shrink-0 wrap-anywhere py-1 leading-tight text-fg-muted">{prefix}</span> : null}
        <input id={id} value={v} spellCheck={false} autoCapitalize="none" autoComplete="off" aria-describedby={`${id}-s`} aria-invalid={state.is === "taken" || undefined} onChange={(e) => set(e.target.value)} onBlur={() => clean !== v && set(clean)} className="h-full min-w-0 flex-1 bg-transparent pe-3 font-semibold outline-none" {...props} />
        <span aria-hidden="true" className={cn("me-3 grid size-6 shrink-0 place-items-center rounded-full transition-colors", state.is === "free" ? "bg-success text-on-success" : state.is === "taken" ? "bg-danger text-on-danger" : "text-fg-muted")}>
          {state.is === "checking" ? <span className="size-4 animate-spin rounded-full border-2 border-line border-t-fg motion-reduce:animate-none" /> : state.is === "free" ? <svg viewBox="0 0 24 24" className="size-4" {...stroke} strokeWidth={3.4}><path d="m5 13 4 4L19 7" /></svg> : state.is === "taken" ? <svg viewBox="0 0 24 24" className="size-4" {...stroke} strokeWidth={3.4}><path d="M6 6l12 12M18 6 6 18" /></svg> : null}
        </span>
      </div>
      <div id={`${id}-s`} role="status" className="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-1">
        {state.is === "idle" ? null : <span className={cn(state.is === "taken" ? "font-semibold text-danger" : "text-fg-muted")}>{l[state.is]}</span>}
        {state.is === "taken" && state.other ? <Button size="sm" variant="paper" onClick={() => set(state.other!)}>{l.use(state.other)}</Button> : null}
      </div>
    </div>
  );
};

/* ---- CouponInput ---------------------------------------------------------- */

export interface CouponInputProps extends Omit<ComponentProps<"div">, "children"> {
  /** Check a code. Return what it's worth, like "10% off", or throw / return { error }. */
  onApply: (code: string) => Promise<string | { error: string }> | string | { error: string };
  onRemove?: (code: string) => void;
  labels?: { open?: string; field?: string; apply?: string; checking?: string; empty?: string; failed?: string; remove?: (c: string) => string };
}

/** CouponInput — a discount code that stays out of the way until somebody has one, then sticks on like a coupon. */
export const CouponInput = ({ onApply, onRemove, labels, className, ...props }: CouponInputProps) => {
  const l = { open: "Got a discount code?", field: "Discount code", apply: "Apply", checking: "Checking…", empty: "Type the code first.", failed: "Couldn't check that. Try again.", remove: (c: string) => `Remove ${c}`, ...labels };
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [won, setWon] = useState<{ code: string; worth: string } | null>(null);
  const { busy, error, setError, save } = useSave(l.failed);
  const box = useRef<HTMLInputElement>(null), root = useRef<HTMLDivElement>(null), id = useId();
  const soon = (what: () => HTMLElement | null | undefined) => requestAnimationFrame(() => what()?.focus());
  return (
    <div ref={root} data-slot="coupon-input" className={cn("w-full max-w-sm text-fg", className)} {...props}>
      {won ? (
        <div className="flex animate-yay-pop-in items-stretch motion-reduce:animate-none">
          <div className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-s-[12px] bg-success px-4 py-3 text-on-success"><strong className="truncate font-mono tracking-wide">{won.code}</strong><span className="font-display font-bold">{won.worth}</span></div>
          <button type="button" aria-label={l.remove(won.code)} onClick={() => { onRemove?.(won.code); setWon(null); setCode(""); setOpen(true); soon(() => box.current); }} className={cn("grid w-12 cursor-pointer place-items-center rounded-e-[12px] border-s-2 border-dashed border-on-success/50 bg-success text-on-success hover:brightness-95", focusRing)}><svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" {...stroke}><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </div>
      ) : !open ? <Button variant="ghost" size="sm" className="-ms-3" onClick={() => { setOpen(true); soon(() => box.current); }}>{l.open}</Button> : (
        <form noValidate className="flex flex-col gap-1.5" onSubmit={async (e) => {
          e.preventDefault();
          const c = code.trim().toUpperCase();
          if (!c) { setError(l.empty); box.current?.focus(); return; }
          let worth = "";
          if (await save(async () => { const r = await onApply(c); if (typeof r === "string") { worth = r; return; } return r.error; })) { setWon({ code: c, worth }); soon(() => root.current?.querySelector("button")); }
          else box.current?.focus();
        }}>
          <label htmlFor={id} className="font-semibold min-w-0 wrap-anywhere">{l.field}</label>
          <div className="flex gap-2">
            <Input ref={box} id={id} value={code} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={Boolean(error) || undefined} onChange={(e) => { setCode(e.target.value); setError(""); }} className="min-w-0 flex-1 font-mono uppercase" />
            <Button type="submit" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? l.checking : l.apply}</Button>
          </div>
          <Problem>{error}</Problem>
        </form>
      )}
      <span role="status" className="sr-only">{won ? `${won.code}, ${won.worth}` : ""}</span>
    </div>
  );
};

/* ---- HistorySteps --------------------------------------------------------- */

export interface HistoryStep { id: string; label: string; /** "Just now", "14:02"… */ note?: string }
export interface HistoryStepsProps extends Omit<ComponentProps<"div">, "onChange"> {
  /** Oldest first. */
  steps: HistoryStep[];
  /** Which step you're on. */
  at: number;
  onAtChange: (at: number) => void;
  /** Listen for Ctrl/⌘ Z and Shift Z anywhere on the page, except in text boxes. */
  shortcuts?: boolean;
  labels?: { title?: string; undo?: string; redo?: string; now?: string };
}

/** HistorySteps — everything you did, newest on top. Go back to any moment, and forward again. */
export const HistorySteps = ({ steps, at, onAtChange, shortcuts = false, labels, className, ...props }: HistoryStepsProps) => {
  const l = { title: "History", undo: "Undo", redo: "Redo", now: "You are here", ...labels };
  const go = (n: number) => { if (n >= 0 && n < steps.length && n !== at) onAtChange(n); };
  const latest = useRef(go), here = useRef(at);
  useEffect(() => { latest.current = go; here.current = at; });
  useEffect(() => {
    if (!shortcuts) return;
    const key = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z" || (e.target as HTMLElement).closest?.("input, textarea, [contenteditable=true]")) return;
      e.preventDefault();
      latest.current(here.current + (e.shiftKey ? 1 : -1));
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [shortcuts]);
  return (
    <div role="group" aria-label={l.title} data-slot="history-steps" className={cn(panel, "w-full max-w-xs p-3", className)} {...props}>
      <div className="flex items-center gap-1 border-b-2 border-dashed border-line pb-2 ps-2">
        <strong className="me-auto font-display text-lg min-w-0 wrap-anywhere">{l.title}</strong>
        <Button size="icon" variant="ghost" aria-label={l.undo} aria-disabled={at <= 0 || undefined} onClick={() => go(at - 1)}><svg aria-hidden="true" viewBox="0 0 24 24" {...stroke}><path d="M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3" /></svg></Button>
        <Button size="icon" variant="ghost" aria-label={l.redo} aria-disabled={at >= steps.length - 1 || undefined} onClick={() => go(at + 1)}><svg aria-hidden="true" viewBox="0 0 24 24" {...stroke}><path d="m16 5 4 4-4 4M20 9H10a6 6 0 0 0 0 12h3" /></svg></Button>
      </div>
      <ol reversed className="m-0 mt-2 flex max-h-80 list-none flex-col overflow-y-auto p-0.5">
        {steps.map((s, i) => ({ s, i })).reverse().map(({ s, i }) => (
          <li key={s.id}>
            <button type="button" aria-current={i === at ? "step" : undefined} onClick={() => go(i)} className={cn("relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[10px] px-2.5 text-start hover:bg-fg/6 aria-[current]:bg-sunken", focusRing, i > at && "text-fg-muted")}>
              <span aria-hidden="true" className={cn("size-3 shrink-0 rounded-full border-2 transition-colors", i === at ? "border-primary bg-primary" : i < at ? "border-fg bg-fg" : "border-line bg-transparent")} />
              <span className={cn("min-w-0 flex-1 truncate", i === at && "font-bold")}>{s.label}</span>
              {i === at ? <span className="sr-only">{l.now}</span> : null}
              {s.note ? <span className="shrink-0 text-sm text-fg-muted">{s.note}</span> : null}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
};

/* ---- Rsvp ----------------------------------------------------------------- */

export type RsvpAnswer = "yes" | "maybe" | "no";
export interface RsvpReply { answer: RsvpAnswer; guests: number; note: string }
export interface RsvpProps extends Omit<ComponentProps<"form">, "title" | "onSubmit"> {
  title: ReactNode;
  /** When and where. */
  detail?: ReactNode;
  /** How many people somebody can bring. */
  maxGuests?: number;
  /** Return a message when it can't be saved. */
  onReply: (reply: RsvpReply) => Promise<string | void> | string | void;
  labels?: { ask?: string; yes?: string; maybe?: string; no?: string; guests?: string; note?: string; send?: string; sending?: string; change?: string; choose?: string; failed?: string; fewer?: string; more?: string; thanks?: (r: RsvpReply) => string };
}

/** Rsvp — coming, maybe or can't. Bring people, leave a note, and change your mind later. */
export const Rsvp = ({ title, detail, maxGuests = 0, onReply, labels, className, ...props }: RsvpProps) => {
  const l = { ask: "Are you coming?", yes: "I'm in", maybe: "Maybe", no: "Can't make it", guests: "Bringing anybody?", note: "Anything we should know?", send: "Send reply", sending: "Sending…", change: "Change my reply", choose: "Pick an answer first.", failed: "Couldn't send that. Try again.", fewer: "One fewer", more: "One more", thanks: (r: RsvpReply) => (r.answer === "yes" ? (r.guests ? `See you there, all ${r.guests + 1} of you.` : "See you there!") : r.answer === "maybe" ? "We'll keep a chair free." : "We'll miss you."), ...labels };
  const [answer, setAnswer] = useState<RsvpAnswer | null>(null);
  const [guests, setGuests] = useState(0);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState<RsvpReply | null>(null);
  const { busy, error, setError, save } = useSave(l.failed);
  const id = useId(), form = useRef<HTMLFormElement>(null);
  // keep the keyboard where the buttons were
  const moved = useRef(false);
  useEffect(() => { if (sent && moved.current) form.current?.querySelector<HTMLElement>("[data-change]")?.focus(); moved.current = false; }, [sent]);
  const order: RsvpAnswer[] = ["yes", "maybe", "no"];
  const arrows = (e: ReactKeyboardEvent) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const next = order[(order.indexOf(answer ?? "yes") + d + 3) % 3]!; setAnswer(next); setError(""); form.current?.querySelector<HTMLElement>(`[data-answer="${next}"]`)?.focus(); };
  return (
    <form ref={form} noValidate data-slot="rsvp" className={cn(panel, "flex w-full max-w-md flex-col gap-5 p-6", className)} {...props} onSubmit={async (e) => {
      e.preventDefault();
      if (!answer) { setError(l.choose); form.current?.querySelector<HTMLElement>("[data-answer]")?.focus(); return; }
      const reply = { answer, guests: answer === "no" ? 0 : guests, note: note.trim() };
      if (await save(() => onReply(reply))) { moved.current = true; setSent(reply); }
    }}>
      <div><h3 className="m-0 font-display text-2xl font-extrabold leading-tight tracking-[-0.03em]">{title}</h3>{detail ? <p className="m-0 mt-1 text-fg-muted">{detail}</p> : null}</div>
      {sent ? (
        <div className="flex flex-col items-start gap-4"><p role="status" className="m-0 animate-yay-pop-in font-display text-xl font-bold motion-reduce:animate-none">{l.thanks(sent)}</p><Button data-change="" variant="paper" onClick={() => setSent(null)}>{l.change}</Button></div>
      ) : (
        <>
          <div role="radiogroup" aria-label={l.ask} onKeyDown={arrows} className="grid grid-cols-3 gap-2">
            {order.map((a) => (
              <button key={a} type="button" role="radio" data-answer={a} aria-checked={answer === a} tabIndex={answer === a || (!answer && a === "yes") ? 0 : -1} onClick={() => { setAnswer(a); setError(""); }} className={cn("flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[14px] border-2 px-1 text-center font-semibold leading-tight min-w-0 wrap-anywhere", focusRing, answer === a ? picked : loose)}>
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" {...stroke}>{a === "yes" ? <path d="m5 13 4 4L19 7" /> : a === "no" ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 12q4-6 8 0t8 0" />}</svg>{l[a]}
              </button>
            ))}
          </div>
          {maxGuests && answer && answer !== "no" ? (
            <div role="group" aria-label={l.guests} className="flex items-center justify-between gap-3"><span className="font-semibold min-w-0 wrap-anywhere">{l.guests}</span><span className="flex items-center gap-1"><Button size="icon" variant="ghost" aria-label={l.fewer} disabled={!guests} onClick={() => setGuests(guests - 1)}>−</Button><span aria-live="polite" className="w-8 text-center font-display text-lg font-bold tabular-nums">{guests}</span><Button size="icon" variant="ghost" aria-label={l.more} disabled={guests >= maxGuests} onClick={() => setGuests(guests + 1)}>+</Button></span></div>
          ) : null}
          <div className="flex flex-col gap-1.5"><label htmlFor={id} className="font-semibold min-w-0 wrap-anywhere">{l.note}</label><Input id={id} value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} /></div>
          <Problem>{error}</Problem>
          <Button type="submit" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? l.sending : l.send}</Button>
        </>
      )}
    </form>
  );
};
