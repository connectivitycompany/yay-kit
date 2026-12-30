"use client";

import { useId, useState, type ComponentProps } from "react";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { DateInput } from "./date-input";
import { useLocale } from "./i18n";
import { Input } from "./input";
import { NativeSelect } from "./native-select";
import { RadioGroup, RadioGroupItem } from "./radio-group";

export type RepeatUnit = "day" | "week" | "month" | "year";

export interface RepeatValue {
  /** Every 2 weeks: `every: 2, unit: "week"`. */
  every: number;
  unit: RepeatUnit;
  /** For weeks: 0 is Sunday, 6 is Saturday. */
  days: number[];
  /** For months: the same date, or the same weekday, like the second Tuesday. */
  monthly: "date" | "weekday";
  /** Stops on this day (included), or after this many times. Leave both out for "never". */
  until?: Date;
  times?: number;
}

const codes = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const at = (y: number, m: number, d: number) => new Date(y, m, d, 12);
const plus = (d: Date, n: number) => at(d.getFullYear(), d.getMonth(), d.getDate() + n);
const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const whole = (n: number) => Math.max(1, Math.min(99, Math.round(n) || 1));

/** Which one it is in its month: 1–4, or -1 for the last. The fifth Tuesday counts as the last. */
const nth = (d: Date) => (d.getDate() > 28 ? -1 : Math.ceil(d.getDate() / 7));

const nthWeekday = (y: number, m: number, weekday: number, n: number) => {
  if (n < 0) {
    const last = daysIn(y, m);
    return at(y, m, last - ((new Date(y, m, last).getDay() - weekday + 7) % 7));
  }
  return at(y, m, 1 + ((weekday - new Date(y, m, 1).getDay() + 7) % 7) + (n - 1) * 7);
};

/** The first dates of a schedule, the start included. Months without a 31st are skipped, as calendars do. */
export const repeatDates = (value: RepeatValue, start: Date, count = 5): Date[] => {
  const first = at(start.getFullYear(), start.getMonth(), start.getDate());
  const every = whole(value.every), out: Date[] = [];
  const most = Math.min(count, value.times ?? Infinity);
  const end = value.until ? at(value.until.getFullYear(), value.until.getMonth(), value.until.getDate()) : null;
  const add = (d: Date) => {
    if (d < first) return true;
    if (end && d > end) return false;
    out.push(d);
    return out.length < most;
  };
  if (most < 1) return out;
  for (let i = 0; i < 2000; i++) {
    if (value.unit === "day") {
      if (!add(plus(first, i * every))) break;
    } else if (value.unit === "week") {
      const monday = plus(first, -((first.getDay() + 6) % 7) + i * every * 7);
      const days = (value.days.length ? value.days : [first.getDay()]).map((d) => (d + 6) % 7).sort((a, b) => a - b);
      if (!days.every((d) => add(plus(monday, d)))) break;
    } else if (value.unit === "month") {
      const m = first.getMonth() + i * every, y = first.getFullYear() + Math.floor(m / 12), mo = m % 12;
      if (value.monthly === "weekday") {
        if (!add(nthWeekday(y, mo, first.getDay(), nth(first)))) break;
      } else if (first.getDate() <= daysIn(y, mo) && !add(at(y, mo, first.getDate()))) break;
    } else {
      const y = first.getFullYear() + i * every;
      if (first.getDate() <= daysIn(y, first.getMonth()) && !add(at(y, first.getMonth(), first.getDate()))) break;
    }
  }
  return out;
};

/** The same schedule as a calendar rule (RFC 5545), for .ics files and calendar APIs. */
export const repeatRule = (value: RepeatValue, start: Date) => {
  const parts = [`FREQ=${{ day: "DAILY", week: "WEEKLY", month: "MONTHLY", year: "YEARLY" }[value.unit]}`];
  if (whole(value.every) > 1) parts.push(`INTERVAL=${whole(value.every)}`);
  if (value.unit === "week") parts.push(`BYDAY=${[...(value.days.length ? value.days : [start.getDay()])].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => codes[d]).join(",")}`);
  if (value.unit === "month") parts.push(value.monthly === "weekday" ? `BYDAY=${nth(start)}${codes[start.getDay()]}` : `BYMONTHDAY=${start.getDate()}`);
  if (value.times) parts.push(`COUNT=${value.times}`);
  else if (value.until) parts.push(`UNTIL=${value.until.getFullYear()}${String(value.until.getMonth() + 1).padStart(2, "0")}${String(value.until.getDate()).padStart(2, "0")}`);
  return parts.join(";");
};

export interface RepeatPickerLabels {
  every: string;
  number: string;
  unit: string;
  units: Record<RepeatUnit, [one: string, many: string]>;
  on: string;
  monthly: string;
  sameDate: (day: number) => string;
  sameWeekday: (nth: string, weekday: string) => string;
  nth: Record<number, string>;
  ends: string;
  never: string;
  onDate: string;
  afterTimes: string;
  times: string;
  next: string;
}

const english: RepeatPickerLabels = {
  every: "Repeat every",
  number: "How often",
  unit: "Days, weeks, months or years",
  units: { day: ["day", "days"], week: ["week", "weeks"], month: ["month", "months"], year: ["year", "years"] },
  on: "On these days",
  monthly: "Which day of the month",
  sameDate: (d) => `On day ${d}`,
  sameWeekday: (n, w) => `On the ${n} ${w}`,
  nth: { 1: "first", 2: "second", 3: "third", 4: "fourth", [-1]: "last" },
  ends: "Ends",
  never: "Never",
  onDate: "On a date",
  afterTimes: "After a number of times",
  times: "times",
  next: "The next dates",
};

export interface RepeatPickerProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** The first day. The other dates follow from it. */
  start: Date;
  value?: RepeatValue;
  defaultValue?: Partial<RepeatValue>;
  onValueChange?: (value: RepeatValue) => void;
  /** How many coming dates to show. 0 hides them. */
  preview?: number;
  /** 1 is Monday, 0 is Sunday. */
  weekStartsOn?: 0 | 1 | 6;
  labels?: Partial<RepeatPickerLabels>;
  locale?: string;
}

/** RepeatPicker — "every second Tuesday until June", with the coming dates written out so there's no guessing. */
export const RepeatPicker = ({ start, value, defaultValue, onValueChange, preview = 4, weekStartsOn = 1, labels, locale: localeProp, className, ...props }: RepeatPickerProps) => {
  const l = { ...english, ...labels };
  const locale = useLocale(localeProp);
  const id = useId();
  const [own, setOwn] = useState<RepeatValue>({ every: 1, unit: "week", days: [start.getDay()], monthly: "date", ...defaultValue });
  const v = value ?? own;
  const [typed, setTyped] = useState<string | null>(null);
  const set = (part: Partial<RepeatValue>) => {
    const next = { ...v, ...part };
    setOwn(next);
    onValueChange?.(next);
  };
  const weekday = (d: number, width: "long" | "short") => new Intl.DateTimeFormat(locale, { weekday: width }).format(at(2026, 1, 1 + d));
  const ends = v.times ? "times" : v.until ? "date" : "never";
  const dates = preview ? repeatDates(v, start, preview) : [];
  const many = new Intl.PluralRules(locale).select(whole(v.every)) === "one" ? 0 : 1;
  const legend = "font-display text-sm font-bold";
  const option = "flex min-h-11 min-w-0 items-center gap-3 wrap-anywhere";
  const listFormat = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" });

  return (
    <div data-slot="repeat-picker" className={cn("flex w-full max-w-md flex-col gap-6 text-fg", className)} {...props}>
      <div role="group" aria-labelledby={`${id}-e`} className="flex flex-col gap-2">
        <span id={`${id}-e`} className={legend}>{l.every}</span>
        <div className="flex gap-3">
          <Input
            type="number"
            min={1}
            max={99}
            inputMode="numeric"
            aria-label={l.number}
            className="w-20 tabular-nums"
            value={typed ?? v.every}
            onChange={(e) => { setTyped(e.target.value); if (Number(e.target.value) >= 1) set({ every: whole(Number(e.target.value)) }); }}
            onBlur={() => setTyped(null)}
          />
          <NativeSelect aria-label={l.unit} className="w-40" value={v.unit} onChange={(e) => set({ unit: e.target.value as RepeatUnit })}>
            {(Object.keys(l.units) as RepeatUnit[]).map((u) => <option key={u} value={u}>{l.units[u][many]}</option>)}
          </NativeSelect>
        </div>
      </div>

      {v.unit === "week" ? (
        <div className="flex flex-col gap-2">
          <span id={`${id}-d`} className={legend}>{l.on}</span>
          <ToggleGroupPrimitive.Root
            type="multiple"
            aria-labelledby={`${id}-d`}
            value={v.days.map(String)}
            // at least one day stays on, or nothing would repeat
            onValueChange={(days) => days.length && set({ days: days.map(Number).sort((a, b) => a - b) })}
            className="grid grid-cols-7 gap-1 sm:gap-1.5"
          >
            {Array.from({ length: 7 }, (_, i) => (i + weekStartsOn) % 7).map((d) => (
              <ToggleGroupPrimitive.Item key={d} value={String(d)} aria-label={weekday(d, "long")} className="min-h-11 min-w-0 rounded-[12px] border-2 border-line bg-surface font-display text-xs font-bold tracking-[-0.03em] outline-none sm:text-sm hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-on-primary py-1 wrap-anywhere">
                {weekday(d, "short").replace(".", "").slice(0, 3)}
              </ToggleGroupPrimitive.Item>
            ))}
          </ToggleGroupPrimitive.Root>
        </div>
      ) : null}

      {v.unit === "month" ? (
        <RadioGroup aria-label={l.monthly} value={v.monthly} onValueChange={(m) => set({ monthly: m as RepeatValue["monthly"] })} className="gap-0">
          <label className={option}><RadioGroupItem value="date" />{l.sameDate(start.getDate())}</label>
          <label className={option}><RadioGroupItem value="weekday" />{l.sameWeekday(l.nth[nth(start)] ?? "", weekday(start.getDay(), "long"))}</label>
        </RadioGroup>
      ) : null}

      <div className="flex flex-col gap-1">
        <span id={`${id}-n`} className={legend}>{l.ends}</span>
        <RadioGroup
          aria-labelledby={`${id}-n`}
          value={ends}
          onValueChange={(e) => set(e === "never" ? { until: undefined, times: undefined } : e === "date" ? { until: at(start.getFullYear(), start.getMonth() + 3, start.getDate()), times: undefined } : { until: undefined, times: 10 })}
          className="gap-0"
        >
          <label className={option}><RadioGroupItem value="never" />{l.never}</label>
          <label className={option}><RadioGroupItem value="date" />{l.onDate}</label>
          {ends === "date" ? <DateInput aria-label={l.onDate} locale={locale} className="mb-2 ms-9 w-52" value={v.until ?? null} onValueChange={(d) => d && set({ until: d })} /> : null}
          <label className={option}><RadioGroupItem value="times" />{l.afterTimes}</label>
          {ends === "times" ? (
            <span className="mb-2 ms-9 flex items-center gap-3">
              <Input type="number" min={1} max={999} inputMode="numeric" aria-label={l.afterTimes} className="w-24 tabular-nums" value={v.times ?? ""} onChange={(e) => Number(e.target.value) >= 1 && set({ times: Math.min(999, Math.round(Number(e.target.value))) })} />
              {l.times}
            </span>
          ) : null}
        </RadioGroup>
      </div>

      {preview ? (
        <div className="flex flex-col gap-2 rounded-[14px] bg-sunken p-4">
          <span className={legend}>{l.next}</span>
          <ol aria-live="polite" className="m-0 grid list-none gap-x-4 gap-y-1 p-0 tabular-nums sm:grid-cols-2 wrap-anywhere">
            {dates.map((d) => <li key={d.getTime()} suppressHydrationWarning>{listFormat.format(d)}</li>)}
          </ol>
        </div>
      ) : null}
    </div>
  );
};
