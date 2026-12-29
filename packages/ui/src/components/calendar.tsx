"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { cn } from "../lib/cn";
import { calendarNames } from "../lib/date-names";
import { useLocale } from "./i18n";
import {
  addDays,
  addMonths,
  clampDay,
  compareDay,
  isSameDay,
  isSameMonth,
  monthGrid,
  startOfDay,
  startOfMonth,
  weekStartFor,
} from "../lib/dates";
import { ChevronRightIcon } from "../lib/icons";

/**
 * Calendar — a month grid on a paper sticker. Picked days are slapped on as
 * tomato stickers; a range gets a highlighter stroke between its ends; today
 * wears the dashed cut line.
 *
 * Fully locale-aware via Intl (month names, weekday names, first day of week).
 * Keyboard (grid pattern): arrows move a day / week, PageUp/PageDown a month
 * (+Shift: a year), Home/End the start/end of the week, Enter/Space picks.
 */

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

interface BaseProps extends Omit<ComponentProps<"div">, "defaultValue" | "onChange"> {
  locale?: string;
  /** Override the locale's first weekday (0 = Sunday). */
  weekStartsOn?: number;
  min?: Date;
  max?: Date;
  isDateDisabled?: (date: Date) => boolean;
  /** Month shown first (uncontrolled). */
  defaultMonth?: Date;
  month?: Date;
  onMonthChange?: (month: Date) => void;
  /** Focus the grid on mount (used by DatePicker). */
  autoFocus?: boolean;
  labels?: { previousMonth?: string; nextMonth?: string };
}

export interface CalendarSingleProps extends BaseProps {
  mode?: "single";
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
}

export interface CalendarRangeProps extends BaseProps {
  mode: "range";
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps;

export const Calendar = (props: CalendarProps) => {
  const {
    locale: localeProp,
    weekStartsOn: weekStartProp,
    min,
    max,
    isDateDisabled,
    defaultMonth,
    month: monthProp,
    onMonthChange,
    autoFocus,
    labels,
    className,
    mode = "single",
    value: valueProp,
    defaultValue,
    onValueChange,
    ...rest
  } = props as BaseProps & {
    mode?: "single" | "range";
    value?: Date | null | DateRange;
    defaultValue?: Date | null | DateRange;
    onValueChange?: (v: never) => void;
  };

  const locale = useLocale(localeProp);
  const weekStartsOn = weekStartProp ?? weekStartFor(locale);

  const [innerValue, setInnerValue] = useState(defaultValue ?? (mode === "range" ? { from: null, to: null } : null));
  const value = valueProp !== undefined ? valueProp : innerValue;
  const single = mode === "single" ? (value as Date | null) : null;
  const range = mode === "range" ? ((value as DateRange) ?? { from: null, to: null }) : null;

  const anchor = single ?? range?.from ?? null;
  const [innerMonth, setInnerMonth] = useState(() => startOfMonth(monthProp ?? defaultMonth ?? anchor ?? new Date()));
  const month = monthProp ? startOfMonth(monthProp) : innerMonth;
  const [focused, setFocused] = useState<Date>(() => clampDay(anchor ?? (isSameMonth(new Date(), month) ? new Date() : month), min, max));
  const [hovered, setHovered] = useState<Date | null>(null);
  const gridRef = useRef<HTMLTableElement>(null);
  const shouldFocus = useRef(Boolean(autoFocus));
  const today = startOfDay(new Date());
  const headingId = useId();

  const setMonth = (m: Date) => {
    const s = startOfMonth(m);
    if (!monthProp) setInnerMonth(s);
    onMonthChange?.(s);
  };

  const disabled = useCallback(
    (d: Date) => (min ? compareDay(d, min) < 0 : false) || (max ? compareDay(d, max) > 0 : false) || !!isDateDisabled?.(d),
    [min, max, isDateDisabled],
  );

  const moveFocus = (next: Date) => {
    const d = clampDay(next, min, max);
    setFocused(d);
    if (!isSameMonth(d, month)) setMonth(d);
    shouldFocus.current = true;
  };

  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
  });

  const pick = (d: Date) => {
    if (disabled(d)) return;
    setFocused(d);
    if (mode === "single") {
      const next = isSameDay(single, d) ? null : d;
      if (valueProp === undefined) setInnerValue(next);
      (onValueChange as ((v: Date | null) => void) | undefined)?.(next);
    } else {
      const r = range!;
      let next: DateRange;
      if (!r.from || (r.from && r.to)) next = { from: d, to: null };
      else if (compareDay(d, r.from) < 0) next = { from: d, to: r.from };
      else next = { from: r.from, to: d };
      if (valueProp === undefined) setInnerValue(next);
      (onValueChange as ((v: DateRange) => void) | undefined)?.(next);
    }
  };

  const handleKeyDown = (e: ReactKeyboardEvent) => {
    const dow = (focused.getDay() - weekStartsOn + 7) % 7;
    const map: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, e.currentTarget.closest("[dir=rtl]") ? 1 : -1),
      ArrowRight: () => addDays(focused, e.currentTarget.closest("[dir=rtl]") ? -1 : 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      PageUp: () => addMonths(focused, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, e.shiftKey ? 12 : 1),
      Home: () => addDays(focused, -dow),
      End: () => addDays(focused, 6 - dow),
    };
    const fn = map[e.key];
    if (fn) {
      e.preventDefault();
      moveFocus(fn());
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(focused);
    }
  };

  const weeks = monthGrid(month, weekStartsOn);
  const names = calendarNames(locale);
  // day numbers in the locale's own digits (e.g. Arabic-Indic ٢٧)
  const fmtDayNumber = new Intl.NumberFormat(locale, { useGrouping: false });

  // range preview while choosing the second end
  const rangeEnd = range?.from && !range.to ? hovered ?? null : range?.to ?? null;
  const [rStart, rEnd] =
    range?.from && rangeEnd ? (compareDay(range.from, rangeEnd) <= 0 ? [range.from, rangeEnd] : [rangeEnd, range.from]) : [range?.from ?? null, null];

  const prevDisabled = min ? compareDay(addDays(month, -1), min) < 0 : false;
  const nextDisabled = max ? compareDay(addMonths(month, 1), max) > 0 : false;

  const navBtn = cn(
    "grid size-9 place-items-center rounded-full border-2 border-edge bg-surface shadow-sticker",
    "transition-[scale,background-color] duration-(--yay-duration-base) ease-pop hover:bg-sunken active:scale-90",
    "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
    "disabled:pointer-events-none disabled:opacity-35 motion-reduce:active:scale-100",
  );

  return (
    <div
      data-slot="calendar"
      className={cn(
        "inline-flex w-fit flex-col gap-3 rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-4 text-fg shadow-sticker",
        className,
      )}
      {...rest}
    >
      <div className="flex items-center justify-between gap-2">
        <button type="button" className={navBtn} onClick={() => setMonth(addMonths(month, -1))} disabled={prevDisabled} aria-label={labels?.previousMonth ?? "Previous month"}>
          <ChevronRightIcon className="size-4 rotate-180 rtl:rotate-0" />
        </button>
        <h2 id={headingId} aria-live="polite" className="font-display text-base font-extrabold capitalize tracking-[-0.01em]">
          {names.monthYear(month)}
        </h2>
        <button type="button" className={navBtn} onClick={() => setMonth(addMonths(month, 1))} disabled={nextDisabled} aria-label={labels?.nextMonth ?? "Next month"}>
          <ChevronRightIcon className="size-4 rtl:rotate-180" />
        </button>
      </div>

      <table ref={gridRef} role="grid" aria-labelledby={headingId} className="border-collapse" onKeyDown={handleKeyDown}>
        <thead>
          <tr>
            {weeks[0]!.map((d) => (
              <th key={d.getDay()} scope="col" abbr={names.weekdayLong(d)} className="size-10 p-0 text-center font-display text-xs font-bold uppercase text-fg-muted">
                {names.weekdayNarrow(d)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody onPointerLeave={() => setHovered(null)}>
          {weeks.map((week, wi) => (
            <tr key={wi}>
              {week.map((d) => {
                const outside = !isSameMonth(d, month);
                const isDisabled = disabled(d);
                const isToday = isSameDay(d, today);
                const isStart = rStart && isSameDay(d, rStart);
                const isEnd = rEnd && isSameDay(d, rEnd);
                const inRange = rStart && rEnd && compareDay(d, rStart) > 0 && compareDay(d, rEnd) < 0;
                const selected = mode === "single" ? isSameDay(d, single) : Boolean(isStart || isEnd);
                const isFocusTarget = isSameDay(d, focused);
                const dow = (d.getDay() - weekStartsOn + 7) % 7;
                return (
                  <td
                    key={d.toISOString()}
                    role="gridcell"
                    aria-selected={selected || Boolean(inRange) || undefined}
                    className={cn(
                      "relative p-0 text-center",
                      inRange && "bg-accent/45",
                      inRange && dow === 0 && "rounded-s-[10px]",
                      inRange && dow === 6 && "rounded-e-[10px]",
                      isStart && rEnd && "bg-[linear-gradient(to_right,transparent_50%,color-mix(in_oklab,var(--yay-color-accent)_45%,transparent)_50%)] rtl:bg-[linear-gradient(to_left,transparent_50%,color-mix(in_oklab,var(--yay-color-accent)_45%,transparent)_50%)]",
                      isEnd && rStart && !isSameDay(rStart, rEnd) && "bg-[linear-gradient(to_left,transparent_50%,color-mix(in_oklab,var(--yay-color-accent)_45%,transparent)_50%)] rtl:bg-[linear-gradient(to_right,transparent_50%,color-mix(in_oklab,var(--yay-color-accent)_45%,transparent)_50%)]",
                    )}
                  >
                    <button
                      type="button"
                      tabIndex={isFocusTarget ? 0 : -1}
                      aria-label={names.full(d)}
                      aria-pressed={selected}
                      aria-current={isToday ? "date" : undefined}
                      aria-disabled={isDisabled || undefined}
                      data-outside={outside ? "" : undefined}
                      data-today={isToday ? "" : undefined}
                      onClick={() => pick(d)}
                      onPointerEnter={() => setHovered(d)}
                      onFocus={() => setFocused(d)}
                      className={cn(
                        "relative mx-auto grid size-10 place-items-center rounded-[11px] text-sm font-semibold tabular-nums",
                        "transition-[background-color,rotate,scale,box-shadow] duration-(--yay-duration-base) ease-pop",
                        "hover:bg-fg/8",
                        outside && "text-fg-muted",
                        isToday && !selected && "outline-2 outline-dashed -outline-offset-4 outline-fg-muted/70",
                        selected &&
                          "z-10 border-[3px] border-edge bg-primary font-extrabold text-on-primary shadow-sticker hover:bg-primary",
                        selected && (d.getDate() % 2 ? "-rotate-3" : "rotate-3"),
                        "motion-reduce:rotate-0",
                        isDisabled && "cursor-not-allowed text-fg-muted/40 line-through decoration-2 hover:bg-transparent",
                        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
                      )}
                    >
                      {fmtDayNumber.format(d.getDate())}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
