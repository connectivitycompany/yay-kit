"use client";

import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { Avatar, AvatarFallback, type AvatarTone } from "./avatar";
import { Button } from "./button";
import { QrCode } from "./qr-code";

/* ==========================================================================
   ReviewSummary — average, star breakdown and filter by stars
   ========================================================================== */

export interface ReviewSummaryProps extends ComponentProps<"section"> {
  /** How many reviews have 5, 4, 3, 2 and 1 stars: { 5: 120, 4: 30, … }. */
  counts: Partial<Record<1 | 2 | 3 | 4 | 5, number>>;
  /** Clicking a row filters by that many stars; null clears. */
  value?: number | null;
  onValueChange?: (stars: number | null) => void;
  title?: string;
  locale?: string;
}

/** Average rating from star counts, to one decimal. */
export const averageRating = (counts: ReviewSummaryProps["counts"]): number => {
  let n = 0;
  let sum = 0;
  for (const s of [1, 2, 3, 4, 5] as const) {
    n += counts[s] ?? 0;
    sum += s * (counts[s] ?? 0);
  }
  return n ? Math.round((sum / n) * 10) / 10 : 0;
};

/**
 * ReviewSummary — the big average with stars, how many reviews, and a bar per
 * star level. With onValueChange each bar is a toggle that filters the list.
 */
export const ReviewSummary = ({ counts, value = null, onValueChange, title = "Reviews", locale, className, ...props }: ReviewSummaryProps) => {
  const id = useId();
  const total = [1, 2, 3, 4, 5].reduce((a, s) => a + (counts[s as 1] ?? 0), 0);
  const avg = averageRating(counts);
  const n = new Intl.NumberFormat(locale);
  const one = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <section aria-labelledby={id} data-slot="review-summary" className={cn("flex flex-col gap-4 text-fg sm:flex-row sm:items-center sm:gap-8", className)} {...props}>
      <div className="flex max-w-full shrink-0 flex-col items-start gap-1 sm:max-w-1/2 sm:items-center sm:text-center">
        <h3 id={id} className="sr-only">{title}</h3>
        <p className="m-0 font-display text-5xl font-extrabold leading-none tracking-[-0.03em] tabular-nums">{one.format(avg)}</p>
        <p className="m-0 text-lg text-accent" role="img" aria-label={`${one.format(avg)} out of 5 stars`}>
          <span aria-hidden="true">{"★".repeat(Math.round(avg))}<span className="text-line">{"★".repeat(5 - Math.round(avg))}</span></span>
        </p>
        <p className="m-0 text-sm text-fg-muted min-w-0 wrap-anywhere">{n.format(total)} {total === 1 ? "review" : "reviews"}</p>
      </div>
      <ul className="m-0 flex w-full list-none flex-col gap-1 p-0">
        {[5, 4, 3, 2, 1].map((s) => {
          const c = counts[s as 1] ?? 0;
          const pct = total ? Math.round((c / total) * 100) : 0;
          const label = `${s} ${s === 1 ? "star" : "stars"}: ${n.format(c)} ${c === 1 ? "review" : "reviews"}, ${pct}%`;
          const bar = (
            <>
              <span aria-hidden="true" className="w-8 shrink-0 text-sm font-semibold tabular-nums">{s} ★</span>
              <span aria-hidden="true" className="h-2.5 flex-1 overflow-hidden rounded-pill bg-sunken"><span className="block h-full rounded-pill bg-accent" style={{ width: `${pct}%` }} /></span>
              <span aria-hidden="true" className="w-10 shrink-0 text-end text-sm tabular-nums text-fg-muted">{pct}%</span>
            </>
          );
          return (
            <li key={s}>
              {onValueChange ? (
                <button
                  type="button"
                  aria-pressed={value === s}
                  aria-label={`Show ${label}`}
                  disabled={!c}
                  onClick={() => onValueChange(value === s ? null : s)}
                  className={cn("flex w-full items-center gap-2 rounded-pill px-2 py-1 outline-none hover:bg-sunken disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-focus", value === s && "bg-sunken ring-2 ring-fg")}
                >
                  {bar}
                </button>
              ) : (
                <span role="img" aria-label={label} className="flex items-center gap-2 px-2 py-1">{bar}</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

/* ==========================================================================
   WeatherCard — now and the next days
   ========================================================================== */

export type WeatherKind = "sun" | "partly" | "cloud" | "rain" | "storm" | "snow" | "fog" | "wind";

const weatherIcon: Record<WeatherKind, string> = { sun: "☀️", partly: "⛅", cloud: "☁️", rain: "🌧️", storm: "⛈️", snow: "🌨️", fog: "🌫️", wind: "💨" };
const weatherWord: Record<WeatherKind, string> = { sun: "Sunny", partly: "Partly cloudy", cloud: "Cloudy", rain: "Rain", storm: "Thunderstorms", snow: "Snow", fog: "Fog", wind: "Windy" };

export interface WeatherDay {
  date: Date;
  kind: WeatherKind;
  high: number;
  low: number;
  /** Chance of rain, 0–100. */
  rain?: number;
}

export interface WeatherCardProps extends ComponentProps<"section"> {
  place: string;
  now: { temp: number; kind: WeatherKind; feelsLike?: number; wind?: number; humidity?: number };
  days?: WeatherDay[];
  unit?: "C" | "F";
  locale?: string;
}

/**
 * WeatherCard — today's temperature and conditions in words (never only an
 * icon), plus a row of days with highs, lows and chance of rain. The day bars
 * show each day's range against the whole week.
 */
export const WeatherCard = ({ place, now, days = [], unit = "C", locale, className, ...props }: WeatherCardProps) => {
  const id = useId();
  const deg = (t: number) => `${Math.round(t)}°`;
  const wd = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const wdLong = new Intl.DateTimeFormat(locale, { weekday: "long" });
  const lo = Math.min(...days.map((d) => d.low), now.temp);
  const hi = Math.max(...days.map((d) => d.high), now.temp);
  const span = hi - lo || 1;
  return (
    <section aria-labelledby={id} data-slot="weather-card" className={cn("flex flex-col gap-4 rounded-card border-2 border-line bg-surface p-5 text-fg", className)} {...props}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 id={id} className="m-0 text-sm font-bold uppercase tracking-[0.08em] text-fg-muted">{place}</h3>
          <p className="m-0 font-display text-6xl font-extrabold leading-none tracking-[-0.04em] tabular-nums">
            {deg(now.temp)}<span className="sr-only">{unit === "C" ? " Celsius" : " Fahrenheit"}</span>
          </p>
          <p className="m-0 mt-1 font-semibold">{weatherWord[now.kind]}</p>
        </div>
        <span aria-hidden="true" className="text-6xl leading-none">{weatherIcon[now.kind]}</span>
      </div>
      {now.feelsLike !== undefined || now.wind !== undefined || now.humidity !== undefined ? (
        <dl className="m-0 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {now.feelsLike !== undefined ? <div className="flex gap-1"><dt className="text-fg-muted">Feels like</dt><dd className="m-0 font-semibold">{deg(now.feelsLike)}</dd></div> : null}
          {now.wind !== undefined ? <div className="flex gap-1"><dt className="text-fg-muted">Wind</dt><dd className="m-0 font-semibold">{now.wind} {unit === "C" ? "km/h" : "mph"}</dd></div> : null}
          {now.humidity !== undefined ? <div className="flex gap-1"><dt className="text-fg-muted">Humidity</dt><dd className="m-0 font-semibold">{now.humidity}%</dd></div> : null}
        </dl>
      ) : null}
      {days.length ? (
        <ul aria-label="Next days" className="m-0 flex list-none flex-col gap-1 border-t-2 border-dashed border-line p-0 pt-3">
          {days.map((d) => (
            <li
              key={d.date.toISOString()}
              aria-label={`${wdLong.format(d.date)}: ${weatherWord[d.kind]}, high ${deg(d.high)}, low ${deg(d.low)}${d.rain ? `, ${d.rain}% chance of rain` : ""}`}
              className="grid grid-cols-[2.5rem_1.75rem_2.75rem_2rem_1fr_2rem] items-center gap-1.5 text-sm"
            >
              <span aria-hidden="true" className="font-semibold">{wd.format(d.date)}</span>
              <span aria-hidden="true" className="text-lg">{weatherIcon[d.kind]}</span>
              <span aria-hidden="true" className="text-xs font-semibold text-[color-mix(in_oklab,var(--color-sky)_60%,var(--color-fg))]">{d.rain ? `${d.rain}%` : ""}</span>
              <span aria-hidden="true" className="text-end tabular-nums text-fg-muted">{deg(d.low)}</span>
              <span aria-hidden="true" className="relative h-1.5 rounded-pill bg-sunken">
                <span className="absolute inset-y-0 rounded-pill bg-gradient-to-r from-sky to-accent" style={{ insetInlineStart: `${((d.low - lo) / span) * 100}%`, width: `${Math.max(6, ((d.high - d.low) / span) * 100)}%` }} />
              </span>
              <span aria-hidden="true" className="font-semibold tabular-nums">{deg(d.high)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
};

/* ==========================================================================
   ExpenseSplit — who paid, who owes, and the fewest payments to settle
   ========================================================================== */

export interface SplitPerson { id: string; name: string; initials: string; tone?: AvatarTone }
export interface SplitExpense {
  id: string;
  what: string;
  amount: number;
  paidBy: string;
  /** Who shares it equally. Defaults to everyone. */
  split?: string[];
  /** "payment" = someone paying a friend back; it moves balances but isn't spending. */
  kind?: "expense" | "payment";
}
export interface Settlement { from: string; to: string; amount: number }

/** Each person's balance: positive = is owed money, negative = owes. */
export const splitBalances = (people: SplitPerson[], expenses: SplitExpense[]): Record<string, number> => {
  const bal: Record<string, number> = Object.fromEntries(people.map((p) => [p.id, 0]));
  for (const e of expenses) {
    const who = e.split?.length ? e.split : people.map((p) => p.id);
    const share = e.amount / who.length;
    bal[e.paidBy] = (bal[e.paidBy] ?? 0) + e.amount;
    for (const w of who) bal[w] = (bal[w] ?? 0) - share;
  }
  for (const k of Object.keys(bal)) bal[k] = Math.round(bal[k]! * 100) / 100;
  return bal;
};

/** The fewest payments that settle everyone (greedy: biggest debtor pays biggest creditor). */
export const settleUp = (balances: Record<string, number>): Settlement[] => {
  const debt = Object.entries(balances).filter(([, v]) => v < -0.005).map(([id, v]) => ({ id, v: -v }));
  const cred = Object.entries(balances).filter(([, v]) => v > 0.005).map(([id, v]) => ({ id, v }));
  const out: Settlement[] = [];
  debt.sort((a, b) => b.v - a.v);
  cred.sort((a, b) => b.v - a.v);
  let i = 0;
  let j = 0;
  while (i < debt.length && j < cred.length) {
    const amt = Math.min(debt[i]!.v, cred[j]!.v);
    out.push({ from: debt[i]!.id, to: cred[j]!.id, amount: Math.round(amt * 100) / 100 });
    debt[i]!.v -= amt;
    cred[j]!.v -= amt;
    if (debt[i]!.v < 0.005) i++;
    if (cred[j]!.v < 0.005) j++;
  }
  return out;
};

export interface ExpenseSplitProps extends ComponentProps<"section"> {
  people: SplitPerson[];
  expenses: SplitExpense[];
  currency?: string;
  locale?: string;
  /** Called when someone marks a payment as done. */
  onSettle?: (s: Settlement) => void;
  title?: string;
}

/**
 * ExpenseSplit — everyone's balance (owed in green with +, owes in red with −,
 * never colour alone) and the fewest payments to settle up, each with a
 * "Mark as paid" button.
 */
export const ExpenseSplit = ({ people, expenses, currency = "USD", locale, onSettle, title = "Balances", className, ...props }: ExpenseSplitProps) => {
  const id = useId();
  const bal = splitBalances(people, expenses);
  const plan = settleUp(bal);
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(n);
  const who = (pid: string) => people.find((p) => p.id === pid)!;
  const total = expenses.filter((e) => e.kind !== "payment").reduce((a, e) => a + e.amount, 0);
  return (
    <section aria-labelledby={id} data-slot="expense-split" className={cn("flex flex-col gap-4 text-fg", className)} {...props}>
      <div className="flex items-baseline justify-between gap-2">
        <h3 id={id} className="m-0 font-display text-lg font-extrabold">{title}</h3>
        <p className="m-0 text-sm text-fg-muted min-w-0 wrap-anywhere">{money(total)} spent</p>
      </div>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {people.map((p) => {
          const v = bal[p.id] ?? 0;
          const state = v > 0.005 ? "gets back" : v < -0.005 ? "owes" : "is settled";
          return (
            <li key={p.id} className="flex items-center gap-3 rounded-[calc(14px*var(--yay-radius-scale,1))] border-2 border-line bg-surface px-3 py-2">
              <Avatar size="sm" aria-hidden="true"><AvatarFallback tone={p.tone}>{p.initials}</AvatarFallback></Avatar>
              <span className="flex-1 font-semibold min-w-0 wrap-anywhere">{p.name}</span>
              <span className={cn("text-sm font-semibold tabular-nums", v > 0.005 ? "text-success" : v < -0.005 ? "text-danger" : "text-fg-muted")}>
                <span className="sr-only">{state} </span>
                <span aria-hidden="true">{v > 0.005 ? "+" : v < -0.005 ? "−" : ""}</span>
                {Math.abs(v) > 0.005 ? money(Math.abs(v)) : "settled ✓"}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col gap-2">
        <h4 className="m-0 text-sm font-bold uppercase tracking-[0.08em] text-fg-muted">To settle up</h4>
        {plan.length ? (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {plan.map((s) => (
              <li key={`${s.from}-${s.to}`} className="flex flex-wrap items-center gap-2 rounded-[calc(14px*var(--yay-radius-scale,1))] bg-sunken px-3 py-2 text-sm">
                <span className="flex-1 min-w-0 wrap-anywhere">
                  <strong>{who(s.from).name}</strong> pays <strong>{who(s.to).name}</strong>{" "}
                  <span className="font-display text-base font-extrabold tabular-nums">{money(s.amount)}</span>
                </span>
                {onSettle ? <Button size="sm" variant="paper" onClick={() => onSettle(s)}>Mark as paid<span className="sr-only">: {who(s.from).name} to {who(s.to).name}</span></Button> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-sm text-fg-muted min-w-0 wrap-anywhere">Everyone is settled up. 🎉</p>
        )}
      </div>
    </section>
  );
};

/* ==========================================================================
   LessonList — a course outline with progress
   ========================================================================== */

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  state: "done" | "current" | "open" | "locked";
  kind?: "video" | "reading" | "quiz";
}
export interface LessonModule { id: string; title: string; lessons: Lesson[] }

export interface LessonListProps extends ComponentProps<"nav"> {
  modules: LessonModule[];
  /** Selected lesson id. */
  value?: string;
  onValueChange?: (id: string) => void;
  title?: string;
}

const kindIcon = { video: "▶", reading: "📄", quiz: "?" } as const;

/**
 * LessonList — modules with lessons, a progress bar for the course and each
 * module, and states said in words: done, now, locked. Locked lessons can't be
 * opened; the current one is aria-current.
 */
export const LessonList = ({ modules, value, onValueChange, title = "Course", className, ...props }: LessonListProps) => {
  const all = modules.flatMap((m) => m.lessons);
  const done = all.filter((l) => l.state === "done").length;
  const pct = all.length ? Math.round((done / all.length) * 100) : 0;
  return (
    <nav aria-label={title} data-slot="lesson-list" className={cn("flex flex-col gap-4 text-fg", className)} {...props}>
      <div className="flex flex-col gap-1.5">
        <p className="m-0 flex justify-between text-sm font-semibold wrap-anywhere"><span className="min-w-0">{title}</span><span className="shrink-0 ps-3 tabular-nums">{pct}% done</span></p>
        <div role="progressbar" aria-label={`${title} progress`} aria-valuemin={0} aria-valuemax={all.length} aria-valuenow={done} aria-valuetext={`${done} of ${all.length} lessons done`} className="h-2 overflow-hidden rounded-pill bg-sunken">
          <div className="h-full rounded-pill bg-success" style={{ width: `${pct}%` }} />
        </div>
      </div>
      {modules.map((m, mi) => {
        const md = m.lessons.filter((l) => l.state === "done").length;
        return (
          <section key={m.id} aria-labelledby={`${m.id}-h`} className="flex flex-col gap-1">
            <h3 id={`${m.id}-h`} className="m-0 flex items-baseline justify-between gap-2 text-sm font-bold">
              <span className="min-w-0 wrap-anywhere">{mi + 1}. {m.title}</span>
              <span className="shrink-0 font-semibold text-fg-muted tabular-nums">{md}/{m.lessons.length}</span>
            </h3>
            <ol className="m-0 flex list-none flex-col p-0">
              {m.lessons.map((l) => {
                const locked = l.state === "locked";
                const selected = value === l.id;
                return (
                  <li key={l.id}>
                    <button
                      type="button"
                      disabled={locked}
                      aria-current={selected ? "page" : undefined}
                      onClick={() => onValueChange?.(l.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-[calc(12px*var(--yay-radius-scale,1))] px-2 py-2 text-start text-sm outline-none hover:bg-sunken disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-focus",
                        selected && "bg-sunken font-semibold",
                      )}
                    >
                      <span aria-hidden="true" className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2 text-[10px] font-bold", l.state === "done" ? "border-success bg-success text-on-success" : l.state === "current" ? "border-primary bg-primary text-on-primary" : "border-line")}>
                        {l.state === "done" ? "✓" : locked ? "🔒" : kindIcon[l.kind ?? "video"]}
                      </span>
                      <span className="min-w-0 flex-1">
                        {l.title}
                        <span className="sr-only">, {l.state === "done" ? "done" : l.state === "current" ? "up next" : locked ? "locked" : "not started"}{l.kind ? `, ${l.kind}` : ""}</span>
                      </span>
                      <span className="shrink-0 text-xs text-fg-muted tabular-nums">{l.minutes} min</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </nav>
  );
};

/* ==========================================================================
   Quiz — one question at a time, right/wrong with an explanation
   ========================================================================== */

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  /** Index of the right answer. */
  answer: number;
  explain?: string;
}

export interface QuizProps extends Omit<ComponentProps<"section">, "onSubmit"> {
  questions: QuizQuestion[];
  title?: string;
  /** Called at the end with the score. */
  onFinish?: (score: number, total: number) => void;
}

/**
 * Quiz — pick an answer, Check, and see if it was right (✓ / ✕ and words,
 * not only green/red) with a short explanation; Next moves on and focus
 * follows. The end shows the score and lets you try again.
 */
export const Quiz = ({ questions, title = "Quiz", onFinish, className, ...props }: QuizProps) => {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const headRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const id = useId();
  const q = questions[i]!;
  useEffect(() => {
    if (moved.current) headRef.current?.focus();
  }, [i, done]);

  const next = () => {
    moved.current = true;
    if (i + 1 >= questions.length) {
      setDone(true);
      onFinish?.(score, questions.length);
    } else {
      setI(i + 1);
      setPick(null);
      setChecked(false);
    }
  };

  if (done) {
    return (
      <section aria-labelledby={id} data-slot="quiz" className={cn("flex flex-col items-center gap-3 rounded-card border-2 border-line bg-surface p-6 text-center text-fg", className)} {...props}>
        <h3 id={id} ref={headRef} tabIndex={-1} className="m-0 font-display text-2xl font-extrabold outline-none">{score === questions.length ? "Perfect! 🎉" : score >= questions.length / 2 ? "Nice work!" : "Keep going!"}</h3>
        <p className="m-0 text-lg">You got <strong>{score} of {questions.length}</strong> right.</p>
        <Button
          variant="paper"
          onClick={() => {
            setI(0);
            setPick(null);
            setChecked(false);
            setScore(0);
            setDone(false);
          }}
        >
          Try again
        </Button>
      </section>
    );
  }

  const right = pick === q.answer;
  return (
    <section aria-labelledby={id} data-slot="quiz" className={cn("flex flex-col gap-4 rounded-card border-2 border-line bg-surface p-5 text-fg", className)} {...props}>
      <div className="flex items-center justify-between gap-2 text-sm font-semibold text-fg-muted wrap-anywhere">
        <span>{title}</span>
        <span className="tabular-nums min-w-0 wrap-anywhere">Question {i + 1} of {questions.length}</span>
      </div>
      <h3 id={id} ref={headRef} tabIndex={-1} className="m-0 font-display text-xl font-extrabold outline-none">{q.question}</h3>
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" disabled={checked}>
        <legend className="sr-only">{q.question}</legend>
        {q.options.map((o, oi) => {
          const isAnswer = checked && oi === q.answer;
          const isWrongPick = checked && oi === pick && !right;
          return (
            <label
              key={oi}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-[calc(12px*var(--yay-radius-scale,1))] border-2 px-3 py-2.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus has-[:disabled]:cursor-default",
                isAnswer ? "border-success bg-success/15" : isWrongPick ? "border-danger bg-danger/10" : pick === oi ? "border-fg bg-sunken" : "border-line hover:border-fg",
              )}
            >
              <input type="radio" name={`${id}-${q.id}`} checked={pick === oi} onChange={() => setPick(oi)} className="size-4 accent-[var(--yay-color-primary)]" />
              <span className="flex-1 min-w-0 wrap-anywhere">{o}</span>
              {isAnswer ? <span className="text-sm font-bold text-success"><span aria-hidden="true">✓ </span>Right answer</span> : null}
              {isWrongPick ? <span className="text-sm font-bold text-danger"><span aria-hidden="true">✕ </span>Your answer</span> : null}
            </label>
          );
        })}
      </fieldset>
      <div role="status" className="empty:hidden">
        {checked ? (
          <p className={cn("m-0 rounded-[calc(12px*var(--yay-radius-scale,1))] p-3 text-sm", right ? "bg-success/15" : "bg-danger/10")}>
            <strong>{right ? "Correct!" : "Not quite."}</strong>{q.explain ? <>{" "}{q.explain}</> : null}
          </p>
        ) : null}
      </div>
      <div className="flex justify-end">
        {checked ? (
          <Button onClick={next}>{i + 1 >= questions.length ? "See my score" : "Next question"}</Button>
        ) : (
          <Button
            disabled={pick === null}
            onClick={() => {
              setChecked(true);
              if (pick === q.answer) setScore((s) => s + 1);
            }}
          >
            Check
          </Button>
        )}
      </div>
    </section>
  );
};

/* ==========================================================================
   ContactCard — a person's card with actions and a QR to save it
   ========================================================================== */

export interface ContactCardProps extends ComponentProps<"article"> {
  name: string;
  initials: string;
  tone?: AvatarTone;
  role?: string;
  company?: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
  /** Show a QR code that saves the contact to a phone. */
  showQr?: boolean;
}

/** A vCard 3.0 string phones can save. */
export const toVCard = (c: Pick<ContactCardProps, "name" | "role" | "company" | "phone" | "email" | "website" | "address">): string => {
  const esc = (s: string) => s.replace(/([,;\\])/g, "\\$1");
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${esc(c.name)}`,
    c.company ? `ORG:${esc(c.company)}` : "",
    c.role ? `TITLE:${esc(c.role)}` : "",
    c.phone ? `TEL;TYPE=CELL:${c.phone}` : "",
    c.email ? `EMAIL:${c.email}` : "",
    c.website ? `URL:${c.website}` : "",
    c.address ? `ADR:;;${esc(c.address)};;;;` : "",
    "END:VCARD",
  ].filter(Boolean).join("\n");
};

/**
 * ContactCard — name, role and the ways to reach someone as real links
 * (call, email, website, map), a "Save contact" download (.vcf) and an
 * optional QR code with the same card.
 */
export const ContactCard = ({ name, initials, tone, role, company, phone, email, website, address, showQr = false, className, ...props }: ContactCardProps) => {
  const card = toVCard({ name, role, company, phone, email, website, address });
  const [href, setHref] = useState<string | null>(null);
  useEffect(() => {
    if (typeof URL.createObjectURL !== "function") return;
    const url = URL.createObjectURL(new Blob([card], { type: "text/vcard" }));
    setHref(url);
    return () => URL.revokeObjectURL(url);
  }, [card]);
  const row = "flex items-center gap-3 rounded-[calc(12px*var(--yay-radius-scale,1))] px-2 py-1.5 text-sm no-underline outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus wrap-anywhere";
  return (
    <article aria-label={`${name}'s contact card`} data-slot="contact-card" className={cn("flex w-full max-w-sm flex-col gap-4 rounded-card border-2 border-line bg-surface p-5 text-fg", className)} {...props}>
      <div className="flex items-center gap-3">
        <Avatar size="lg" aria-hidden="true"><AvatarFallback tone={tone}>{initials}</AvatarFallback></Avatar>
        <div className="min-w-0">
          <h3 className="m-0 font-display text-xl font-extrabold">{name}</h3>
          {role || company ? <p className="m-0 text-sm text-fg-muted min-w-0 wrap-anywhere">{[role, company].filter(Boolean).join(" · ")}</p> : null}
        </div>
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {phone ? <li><a className={row} href={`tel:${phone.replace(/[^\d+]/g, "")}`}><span aria-hidden="true">📞</span><span><span className="sr-only">Call </span>{phone}</span></a></li> : null}
        {email ? <li><a className={row} href={`mailto:${email}`}><span aria-hidden="true">✉️</span><span><span className="sr-only">Email </span>{email}</span></a></li> : null}
        {website ? <li><a className={row} href={website} target="_blank" rel="noreferrer"><span aria-hidden="true">🌐</span><span><span className="sr-only">Website </span>{website.replace(/^https?:\/\//, "")}</span></a></li> : null}
        {address ? <li><a className={row} href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer"><span aria-hidden="true">📍</span><span><span className="sr-only">Map: </span>{address}</span></a></li> : null}
      </ul>
      {showQr ? <QrCode className="self-center" value={card} size={140} label={`QR code that saves ${name}'s contact`} caption="Scan to save" /> : null}
      <a
        href={href ?? undefined}
        download={`${name.replace(/[^\w]+/g, "-").toLowerCase()}.vcf`}
        aria-disabled={!href || undefined}
        className="inline-flex items-center justify-center gap-2 rounded-[min(var(--yay-radius-pill),1.375rem)] bg-primary px-4 py-2.5 font-semibold text-on-primary no-underline outline-none hover:bg-primary-hover focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus max-w-full wrap-anywhere"
      >
        <span aria-hidden="true">＋</span>Save contact
      </a>
    </article>
  );
};
