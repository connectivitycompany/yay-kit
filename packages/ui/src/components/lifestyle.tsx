"use client";

import { useId, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { QrCode } from "./qr-code";

/* ==========================================================================
   IngredientList — scale a recipe and tick things off
   ========================================================================== */

export interface Ingredient {
  id: string;
  /** Amount for the base servings; leave out for "a pinch of salt". */
  amount?: number;
  unit?: string;
  name: string;
  note?: string;
}

export interface IngredientListProps extends ComponentProps<"section"> {
  ingredients: Ingredient[];
  /** Servings the amounts are written for. */
  servings: number;
  minServings?: number;
  maxServings?: number;
  title?: string;
  locale?: string;
}

/** Nice kitchen numbers: ½, ¼, ¾, ⅓, ⅔ and sensible rounding. */
export const formatAmount = (n: number, locale?: string): string => {
  const whole = Math.floor(n);
  const frac = n - whole;
  const fr: [number, string][] = [[0.25, "¼"], [1 / 3, "⅓"], [0.5, "½"], [2 / 3, "⅔"], [0.75, "¾"]];
  if (n < 10) {
    if (frac < 0.06) return String(whole || n.toFixed(2).replace(/0+$/, ""));
    if (frac > 0.94) return String(whole + 1);
    const hit = fr.find(([v]) => Math.abs(frac - v) < 0.06);
    if (hit) return `${whole ? whole : ""}${hit[1]}`;
  }
  return new Intl.NumberFormat(locale, { maximumFractionDigits: n < 10 ? 1 : 0 }).format(n >= 100 ? Math.round(n / 5) * 5 : n);
};

/**
 * IngredientList — a servings stepper that rescales every amount, and a
 * checkbox per ingredient so cooks can tick off what's on the counter.
 * The new amounts are announced when servings change.
 */
export const IngredientList = ({ ingredients, servings, minServings = 1, maxServings = 24, title = "Ingredients", locale, className, ...props }: IngredientListProps) => {
  const [count, setCount] = useState(servings);
  const [have, setHave] = useState<string[]>([]);
  const id = useId();
  const k = count / servings;
  const step = (d: number) => setCount((c) => Math.min(maxServings, Math.max(minServings, c + d)));
  const btn = "grid size-9 place-items-center rounded-full border-2 border-line bg-surface text-lg font-bold outline-none hover:border-fg disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-focus";
  return (
    <section aria-labelledby={id} data-slot="ingredient-list" className={cn("flex flex-col gap-4 text-fg", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id={id} className="m-0 font-display text-lg font-extrabold">{title}</h3>
        <div role="group" aria-label="Servings" className="flex items-center gap-2">
          <button type="button" className={btn} aria-label="Fewer servings" disabled={count <= minServings} onClick={() => step(-1)}>−</button>
          <span className="min-w-[5.5rem] text-center text-sm font-semibold tabular-nums min-w-0 wrap-anywhere" aria-live="polite">{count} {count === 1 ? "serving" : "servings"}</span>
          <button type="button" className={btn} aria-label="More servings" disabled={count >= maxServings} onClick={() => step(1)}>+</button>
        </div>
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {ingredients.map((g) => {
          const on = have.includes(g.id);
          return (
            <li key={g.id} className="border-b-2 border-dashed border-line last:border-0">
              <label className="flex cursor-pointer items-start gap-3 py-2.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus">
                <input type="checkbox" checked={on} onChange={() => setHave((h) => (on ? h.filter((x) => x !== g.id) : [...h, g.id]))} className="mt-1 size-4 shrink-0 accent-[var(--yay-color-success)]" />
                <span className={cn("flex-1 min-w-0 wrap-anywhere", on && "text-fg-muted line-through decoration-2")}>
                  {g.amount !== undefined ? <><span className="font-semibold tabular-nums min-w-0 wrap-anywhere">{formatAmount(g.amount * k, locale)}{g.unit ? ` ${g.unit}` : ""}</span>{" "}</> : null}
                  {g.name}
                  {g.note ? <span className="text-fg-muted min-w-0 wrap-anywhere">, {g.note}</span> : null}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

/* ==========================================================================
   HabitGrid — habits × the last 7 days
   ========================================================================== */

export interface Habit {
  id: string;
  name: string;
  emoji?: string;
  /** ISO dates (yyyy-mm-dd) it was done. */
  done: string[];
}

export interface HabitGridProps extends Omit<ComponentProps<"section">, "onToggle"> {
  habits: Habit[];
  onToggle: (habitId: string, isoDate: string, done: boolean) => void;
  /** Last day shown. Default today. */
  end?: Date;
  days?: number;
  title?: string;
  locale?: string;
}

const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Days in a row up to `end` (or up to yesterday if `end` isn't done yet). */
export const habitStreak = (done: string[], end = new Date()): number => {
  const set = new Set(done);
  const d = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  if (!set.has(isoDay(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(isoDay(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
};

/**
 * HabitGrid — a table: one row per habit, one column per day. Each cell is a
 * checkbox named "Read, Tuesday 24 Nov". Streaks show as 🔥 with the number.
 */
export const HabitGrid = ({ habits, onToggle, end, days = 7, title = "Habits", locale, className, ...props }: HabitGridProps) => {
  const id = useId();
  const last = end ?? new Date();
  const cols = Array.from({ length: days }, (_, i) => new Date(last.getFullYear(), last.getMonth(), last.getDate() - (days - 1 - i)));
  const short = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const num = new Intl.DateTimeFormat(locale, { day: "numeric" });
  const long = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "short" });
  const today = isoDay(new Date());
  return (
    <section aria-labelledby={id} data-slot="habit-grid" className={cn("flex flex-col gap-3 text-fg", className)} {...props}>
      <h3 id={id} className="m-0 font-display text-lg font-extrabold">{title}</h3>
      <div className="relative overflow-x-auto">
        <table className="w-full border-separate border-spacing-y-1.5 text-sm">
          <thead>
            <tr>
              <th scope="col" className="sr-only">Habit</th>
              {cols.map((d) => (
                <th key={isoDay(d)} scope="col" abbr={long.format(d)} className={cn("w-9 px-0 text-center text-xs font-semibold", isoDay(d) === today ? "text-fg" : "text-fg-muted min-w-0 wrap-anywhere")}>
                  <span aria-hidden="true" className="block">{short.format(d)}</span>
                  <span aria-hidden="true" className={cn("block tabular-nums", isoDay(d) === today && "mx-auto w-6 rounded-pill bg-fg text-surface")}>{num.format(d)}</span>
                  <span className="sr-only">{long.format(d)}</span>
                </th>
              ))}
              <th scope="col" className="w-11 text-center text-xs font-semibold text-fg-muted">Streak</th>
            </tr>
          </thead>
          <tbody>
            {habits.map((h) => {
              const streak = habitStreak(h.done, last);
              return (
                <tr key={h.id}>
                  <th scope="row" className="pe-2 text-start font-semibold">
                    {h.emoji ? <span aria-hidden="true" className="me-1.5">{h.emoji}</span> : null}
                    {h.name}
                  </th>
                  {cols.map((d) => {
                    const iso = isoDay(d);
                    const on = h.done.includes(iso);
                    return (
                      <td key={iso} className="px-0 text-center">
                        <label className="relative inline-grid size-7 cursor-pointer place-items-center sm:size-8">
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() => onToggle(h.id, iso, !on)}
                            aria-label={`${h.name}, ${long.format(d)}`}
                            className="peer absolute inset-0 m-0 cursor-pointer appearance-none rounded-[calc(9px*var(--yay-radius-scale,1))] border-2 border-line bg-surface outline-none checked:border-success checked:bg-success hover:border-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus"
                          />
                          <span aria-hidden="true" className="pointer-events-none relative text-xs font-bold text-on-success opacity-0 peer-checked:opacity-100">✓</span>
                        </label>
                      </td>
                    );
                  })}
                  <td className="text-center text-sm font-semibold tabular-nums">
                    {streak ? <><span aria-hidden="true">🔥</span>{streak}{" "}<span className="sr-only">days in a row</span></> : <span className="text-fg-muted min-w-0 wrap-anywhere">–<span className="sr-only">no streak</span></span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

/* ==========================================================================
   BoardingPass — a ticket for flights, trains, buses and shows
   ========================================================================== */

export interface PassEnd {
  /** Short code ("EVN") or time ("19:30"). */
  code: string;
  /** Full name ("Yerevan"). */
  name: string;
  /** Time at this end. */
  time?: string;
}

export interface BoardingPassProps extends ComponentProps<"article"> {
  kind?: "flight" | "train" | "bus" | "event";
  /** Carrier, venue or show name. */
  carrier: string;
  from: PassEnd;
  /** Leave out for events. */
  to?: PassEnd;
  passenger: string;
  /** Label above the passenger line. Default "Name" ("Tickets" suits shows). */
  passengerLabel?: string;
  /** Pairs like ["Seat", "14C"], ["Gate", "B7"]. */
  details: [string, string][];
  /** What the code scans to. */
  code: string;
  date?: string;
  status?: { label: string; tone: "ok" | "warn" | "bad" };
}

const kindIcon = { flight: "✈", train: "🚆", bus: "🚌", event: "🎟" } as const;
const statusTone = { ok: "bg-success text-on-success", warn: "bg-accent text-on-accent", bad: "bg-danger text-on-danger" } as const;
const statusMark = { ok: "✓", warn: "!", bad: "✕" } as const;

/**
 * BoardingPass — a tear-off ticket with a scannable QR stub. Everything on it
 * is real text in a description list, so the gate, seat and time can be read
 * out; the status has a symbol and a word.
 */
export const BoardingPass = ({ kind = "flight", carrier, from, to, passenger, passengerLabel = "Name", details, code, date, status, className, ...props }: BoardingPassProps) => {
  const title = to ? `${carrier} ticket, ${from.name} to ${to.name}` : `${carrier} ticket, ${from.name}`;
  return (
    <article aria-label={title} data-slot="boarding-pass" className={cn("flex w-full max-w-md flex-col overflow-hidden rounded-card border-2 border-line bg-surface text-fg shadow-sticker sm:flex-row sm:max-w-2xl", className)} {...props}>
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="m-0 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.08em]"><span aria-hidden="true">{kindIcon[kind]}</span>{carrier}</p>
          {status ? (
            <span className={cn("rounded-[min(var(--yay-radius-pill),0.875rem)] px-2.5 py-0.5 text-xs font-bold min-w-0 wrap-anywhere", statusTone[status.tone])}>
              <span aria-hidden="true">{statusMark[status.tone]} </span>{status.label}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="m-0 font-display text-4xl font-extrabold leading-none tracking-[-0.03em]">{from.code}</p>
            <p className="m-0 truncate text-sm text-fg-muted">{from.name}{from.time ? ` · ${from.time}` : ""}</p>
          </div>
          {to ? (
            <>
              <span aria-hidden="true" className="flex flex-1 items-center gap-1 text-fg-muted"><span className="h-0 flex-1 border-t-2 border-dashed border-line" />{kindIcon[kind]}<span className="h-0 flex-1 border-t-2 border-dashed border-line" /></span>
              <span className="sr-only">to</span>
              <div className="min-w-0 text-end">
                <p className="m-0 font-display text-4xl font-extrabold leading-none tracking-[-0.03em]">{to.code}</p>
                <p className="m-0 truncate text-sm text-fg-muted">{to.name}{to.time ? ` · ${to.time}` : ""}</p>
              </div>
            </>
          ) : null}
        </div>
        <dl className="m-0 grid grid-cols-3 gap-x-3 gap-y-2">
          <div className="col-span-3"><dt className="text-xs font-semibold uppercase tracking-[0.08em] text-fg-muted">{passengerLabel}</dt><dd className="m-0 font-semibold">{passenger}</dd></div>
          {date ? <div><dt className="text-xs font-semibold uppercase tracking-[0.08em] text-fg-muted">Date</dt><dd className="m-0 font-semibold">{date}</dd></div> : null}
          {details.map(([k, v]) => (
            <div key={k}><dt className="text-xs font-semibold uppercase tracking-[0.08em] text-fg-muted">{k}</dt><dd className="m-0 font-display text-lg font-extrabold">{v}</dd></div>
          ))}
        </dl>
      </div>
      <div className="relative flex items-center justify-center border-t-2 border-dashed border-line bg-sunken p-5 sm:border-s-2 sm:border-t-0">
        <span aria-hidden="true" className="absolute -top-3 -start-3 size-6 rounded-full border-2 border-line bg-canvas sm:-start-3 sm:-top-3" />
        <span aria-hidden="true" className="absolute -top-3 -end-3 size-6 rounded-full border-2 border-line bg-canvas sm:-bottom-3 sm:top-auto sm:-start-3 sm:end-auto" />
        <QrCode value={code} size={120} label={`Ticket code ${code}`} caption={<span className="font-mono text-xs">{code}</span>} />
      </div>
    </article>
  );
};
