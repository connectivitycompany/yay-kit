"use client";

import { useId, useRef, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { CloseButton } from "./close-button";
import { useLocale } from "./i18n";
import { Input } from "./input";
import { Switch } from "./switch";
import { TimeBox } from "./time-box";

/* ---- OpeningHours --------------------------------------------------------- */

export interface OpenSpan {
  /** "09:00", on a 24 hour clock. */
  from: string;
  /** Earlier than `from` means it closes after midnight. */
  to: string;
}

/** Hours for each weekday: 0 is Sunday, 6 is Saturday. An empty list is a closed day. */
export type WeekHours = Record<number, OpenSpan[]>;

const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Is it open at this moment? Knows about bars that close at two in the morning. */
export const isOpenAt = (hours: WeekHours, when: Date) => {
  const day = when.getDay(), now = when.getHours() * 60 + when.getMinutes();
  return (hours[day] ?? []).some((s) => now >= mins(s.from) && (mins(s.to) <= mins(s.from) || now < mins(s.to))) || (hours[(day + 6) % 7] ?? []).some((s) => mins(s.to) <= mins(s.from) && now < mins(s.to));
};

export interface OpeningHoursLabels {
  title: string;
  closed: string;
  open: (day: string) => string;
  from: (day: string, n: number) => string;
  to: (day: string, n: number) => string;
  until: string;
  add: string;
  addTo: (day: string) => string;
  remove: (day: string, n: number) => string;
  copy: string;
  copyFrom: (day: string) => string;
  copied: (day: string) => string;
  overnight: string;
  overlap: string;
}

const hoursEnglish: OpeningHoursLabels = {
  title: "Opening hours",
  closed: "Closed",
  open: (d) => `Open on ${d}`,
  from: (d, n) => (n > 1 ? `${d}, opens again at` : `${d}, opens at`),
  to: (d, n) => (n > 1 ? `${d}, closes again at` : `${d}, closes at`),
  until: "to",
  add: "Add a break",
  addTo: (d) => `Add a break on ${d}`,
  remove: (d, n) => `Remove the hours after break ${n - 1} on ${d}`,
  copy: "Copy to every open day",
  copyFrom: (d) => `Copy ${d} to every open day`,
  copied: (d) => `Every open day now has ${d}'s hours`,
  overnight: "Closes the next day",
  overlap: "These hours overlap.",
};

export interface OpeningHoursProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  value?: WeekHours;
  defaultValue?: WeekHours;
  onValueChange?: (value: WeekHours) => void;
  weekStartsOn?: 0 | 1 | 6;
  labels?: Partial<OpeningHoursLabels>;
  locale?: string;
}

const nineToFive: WeekHours = { 0: [], 1: [{ from: "09:00", to: "17:00" }], 2: [{ from: "09:00", to: "17:00" }], 3: [{ from: "09:00", to: "17:00" }], 4: [{ from: "09:00", to: "17:00" }], 5: [{ from: "09:00", to: "17:00" }], 6: [] };

/** OpeningHours — a week of hours with lunch breaks and late nights, and one press to copy a day to the others. */
export const OpeningHours = ({ value, defaultValue = nineToFive, onValueChange, weekStartsOn = 1, labels, locale: localeProp, className, ...props }: OpeningHoursProps) => {
  const l = { ...hoursEnglish, ...labels };
  const locale = useLocale(localeProp);
  const [own, setOwn] = useState(defaultValue);
  const [said, setSaid] = useState("");
  // switching a day off and on again brings its hours back
  const kept = useRef<WeekHours>({});
  const v = value ?? own;
  const set = (next: WeekHours) => {
    setOwn(next);
    onValueChange?.(next);
  };
  const setDay = (d: number, spans: OpenSpan[]) => set({ ...v, [d]: spans });
  const name = (d: number) => new Intl.DateTimeFormat(locale, { weekday: "long" }).format(new Date(2026, 1, 1 + d, 12));
  const end = (s: OpenSpan) => mins(s.to) + (mins(s.to) <= mins(s.from) ? 1440 : 0);

  return (
    <div role="group" aria-label={l.title} data-slot="opening-hours" className={cn("@container w-full max-w-2xl rounded-card border-(length:--yay-edge-width) border-edge bg-surface px-5 py-1 text-fg shadow-sticker", className)} {...props}>
      <ul className="m-0 flex list-none flex-col p-0">
        {Array.from({ length: 7 }, (_, i) => (i + weekStartsOn) % 7).map((d) => {
          const spans = v[d] ?? [], day = name(d), last = spans[spans.length - 1];
          const clash = spans.some((s, i) => i > 0 && mins(s.from) < end(spans[i - 1]!));
          const room = last ? end(last) + 60 < 1440 : false;
          return (
            <li key={d} className="grid gap-x-4 gap-y-3 border-b-2 border-dashed border-line py-4 last:border-0 @lg:grid-cols-[11rem_1fr]">
              <label className="flex min-h-11 items-center gap-3 font-display font-bold">
                <Switch
                  aria-label={l.open(day)}
                  checked={spans.length > 0}
                  onCheckedChange={(on) => {
                    if (!on) kept.current[d] = spans;
                    setDay(d, on ? (kept.current[d]?.length ? kept.current[d]! : [{ from: "09:00", to: "17:00" }]) : []);
                  }}
                />
                <span className="first-letter:uppercase min-w-0 wrap-anywhere">{day}</span>
              </label>
              {spans.length ? (
                <div className="flex min-w-0 flex-col gap-2">
                  {spans.map((s, i) => (
                    <div key={i} className="flex flex-wrap items-center gap-2">
                      <TimeBox locale={locale} aria-label={l.from(day, i + 1)} aria-invalid={(clash && i > 0) || undefined} className="min-w-0 flex-1 basis-20 @sm:w-36 @sm:flex-none" value={s.from} onValueChange={(t) => setDay(d, spans.map((x, k) => (k === i ? { ...x, from: t } : x)))} />
                      <span className="text-fg-muted min-w-0 wrap-anywhere">{l.until}</span>
                      <TimeBox locale={locale} aria-label={l.to(day, i + 1)} className="min-w-0 flex-1 basis-20 @sm:w-36 @sm:flex-none" value={s.to} onValueChange={(t) => setDay(d, spans.map((x, k) => (k === i ? { ...x, to: t } : x)))} />
                      {i > 0 ? <CloseButton aria-label={l.remove(day, i + 1)} onClick={() => setDay(d, spans.filter((_, k) => k !== i))} /> : null}
                      {mins(s.to) <= mins(s.from) ? <span className="text-sm text-fg-muted min-w-0 wrap-anywhere">{l.overnight}</span> : null}
                    </div>
                  ))}
                  {clash ? <p role="alert" className="m-0 text-sm font-semibold text-danger">{l.overlap}</p> : null}
                  <div className="-ms-3 flex flex-wrap gap-1">
                    <Button size="sm" variant="ghost" aria-label={l.addTo(day)} disabled={!room} onClick={() => last && setDay(d, [...spans, { from: clock(end(last) + 60), to: clock(Math.min(1439, end(last) + 240)) }])}>{l.add}</Button>
                    <Button size="sm" variant="ghost" aria-label={l.copyFrom(day)} onClick={() => { set(Object.fromEntries(Array.from({ length: 7 }, (_, k) => [k, v[k]?.length ? spans.map((s) => ({ ...s })) : []]))); setSaid(l.copied(day)); }}>{l.copy}</Button>
                  </div>
                </div>
              ) : <span className="flex min-h-11 items-center text-fg-muted min-w-0 wrap-anywhere">{l.closed}</span>}
            </li>
          );
        })}
      </ul>
      <span role="status" className="sr-only">{said}</span>
    </div>
  );
};

/* ---- DurationInput -------------------------------------------------------- */

/** Reads "1h 30m", "1:30", "90", "1.5h", "2 days". Returns minutes, or null if it can't tell. */
export const parseDuration = (text: string): number | null => {
  const t = text.trim().toLowerCase().replace(/(\d),(\d)/g, "$1.$2");
  if (!t) return null;
  const colon = /^(\d+):([0-5]\d)$/.exec(t);
  if (colon) return Number(colon[1]) * 60 + Number(colon[2]);
  if (/^\d+(\.\d+)?$/.test(t)) return Math.round(Number(t));
  let total = 0;
  const rest = t.replace(/(\d+(?:\.\d+)?)\s*(days?|d|hours?|hrs?|h|minutes?|mins?|m)(?![a-z])/g, (_, n: string, u: string) => {
    total += Number(n) * (u[0] === "d" ? 1440 : u[0] === "h" ? 60 : 1);
    return "";
  });
  // "1h 30" is an hour and a half to everybody
  const tail = /^(?:\s|and|,)*(\d+)\s*$/.exec(rest);
  if (tail && rest !== t) return Math.round(total + Number(tail[1]));
  return rest === t || rest.replace(/and|,|\s/g, "") ? null : Math.round(total);
};

/** 90 → "1h 30m" */
export const durationText = (minutes: number, units = { d: "d", h: "h", m: "m" }) => {
  const d = Math.floor(minutes / 1440), h = Math.floor((minutes % 1440) / 60), m = minutes % 60;
  return [d && `${d}${units.d}`, h && `${h}${units.h}`, m && `${m}${units.m}`].filter(Boolean).join(" ") || `0${units.m}`;
};

export interface DurationInputProps extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "min" | "max" | "step" | "type"> {
  /** In minutes. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (minutes: number | null) => void;
  min?: number;
  max?: number;
  /** How far the arrow keys go, in minutes. */
  step?: number;
  /** Shown while the text can't be read. */
  unclear?: string;
  units?: { d: string; h: string; m: string };
}

/** DurationInput — type "1h 30m", "1:30" or "90" and it understands. Works inside a Field. */
export const DurationInput = ({ value, defaultValue = null, onValueChange, min = 0, max = 525600, step = 15, unclear = "Try 1h 30m, 1:30 or 90.", units, className, onBlur, onKeyDown, ...props }: DurationInputProps) => {
  const [own, setOwn] = useState<number | null>(defaultValue);
  const [text, setText] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const id = useId();
  const v = value === undefined ? own : value;
  const set = (m: number | null) => {
    const next = m === null ? null : Math.min(max, Math.max(min, m));
    setOwn(next);
    onValueChange?.(next);
    return next;
  };
  return (
    <div data-slot="duration-input" className={cn("flex w-full flex-col gap-2", className)}>
      <Input
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        {...props}
        aria-invalid={wrong || props["aria-invalid"]}
        aria-errormessage={wrong ? id : undefined}
        value={text ?? (v === null ? "" : durationText(v, units))}
        onChange={(e) => { setText(e.target.value); setWrong(false); }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.key === "Enter" && text !== null) { const m = parseDuration(text); if (m !== null) { set(m); setText(null); } }
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          const now = (text === null ? v : parseDuration(text)) ?? 0, up = e.key === "ArrowUp";
          set(up ? (Math.floor(now / step) + 1) * step : (Math.ceil(now / step) - 1) * step);
          setText(null);
          setWrong(false);
        }}
        onBlur={(e) => {
          onBlur?.(e);
          if (text === null) return;
          const m = parseDuration(text);
          if (m === null && text.trim()) return setWrong(true);
          set(m);
          setText(null);
        }}
      />
      {wrong ? <p id={id} role="alert" className="m-0 text-sm font-semibold text-danger">{unclear}</p> : null}
    </div>
  );
};
