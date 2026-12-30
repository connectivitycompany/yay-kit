"use client";

import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { useLocale } from "./i18n";

const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

/* ---- TimeSlotPicker ---------------------------------------------------------- */

export interface TimeSlot {
  /** "HH:mm" */
  time: string;
  available?: boolean;
  /** e.g. "2 spots left". */
  note?: string;
}

export interface TimeSlotPickerProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  slots: TimeSlot[];
  value?: string | null;
  onValueChange?: (time: string) => void;
  label: string;
  locale?: string;
}

/** TimeSlotPicker — pick an appointment time; times show in the reader's clock; full slots are crossed out. */
export const TimeSlotPicker = ({ slots, value, onValueChange, label, locale: localeProp, className, ...props }: TimeSlotPickerProps) => {
  const locale = useLocale(localeProp);
  const fmt = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  const show = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return fmt.format(new Date(2026, 0, 1, h, m));
  };
  return (
    <div data-slot="time-slot-picker" role="radiogroup" aria-label={label} className={cn("grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2", className)} {...props}>
      {slots.map((s) => {
        const on = value === s.time;
        const off = s.available === false;
        return (
          <button
            key={s.time}
            type="button"
            role="radio"
            aria-checked={on}
            aria-disabled={off || undefined}
            onClick={() => !off && onValueChange?.(s.time)}
            onKeyDown={(e) => {
              const list = Array.from(e.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('[role=radio]:not([aria-disabled=true])'));
              const i = list.indexOf(e.currentTarget);
              const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
              if (d) {
                e.preventDefault();
                const n = list[(i + d + list.length) % list.length]!;
                n.focus();
                n.click();
              }
            }}
            tabIndex={on || (!value && slots.find((x) => x.available !== false)?.time === s.time) ? 0 : -1}
            className={cn(
              "flex flex-col items-center rounded-[14px] border-2 px-2 py-2.5 font-display font-bold tabular-nums transition-[rotate,background-color,border-color,color]",
              off ? "cursor-not-allowed border-dashed border-line text-fg-muted/60 line-through" : "border-line bg-surface hover:border-edge",
              on && "-rotate-2 border-[3px] border-edge bg-primary text-on-primary shadow-sticker",
              focusRing,
            )}
          >
            {show(s.time)}
            {s.note ? <span className={cn("text-[11px] font-semibold min-w-0 wrap-anywhere", on ? "opacity-90" : "text-fg-muted")}>{s.note}</span> : null}
          </button>
        );
      })}
    </div>
  );
};

/* ---- WeekSchedule ------------------------------------------------------------ */

export interface ScheduleEvent {
  id: string;
  title: string;
  /** 0 = first day shown. */
  day: number;
  /** "HH:mm" */
  start: string;
  end: string;
  tone?: "tomato" | "sunny" | "mint" | "sky" | "berry";
  note?: string;
}

export interface WeekScheduleProps extends Omit<ComponentProps<"div">, "onSelect"> {
  /** First day shown. */
  start: Date;
  days?: number;
  events: ScheduleEvent[];
  /** Visible hours, e.g. [7, 21]. */
  hours?: [number, number];
  onSelect?: (event: ScheduleEvent) => void;
  locale?: string;
  label: string;
}

const evTone = { tomato: "bg-primary text-on-primary", sunny: "bg-accent text-on-accent", mint: "bg-success text-on-success", sky: "bg-sky text-ink", berry: "bg-berry text-ink" };
const mins = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h! * 60 + m!;
};

/**
 * WeekSchedule — days side by side with events placed by time, like a class
 * timetable. Each day is also a list, so it reads in order for screen readers.
 */
export const WeekSchedule = ({ start, days = 7, events, hours = [8, 20], onSelect, locale: localeProp, label, className, ...props }: WeekScheduleProps) => {
  const locale = useLocale(localeProp);
  const dayFmt = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric" });
  const longFmt = new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" });
  const timeFmt = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  const t = (s: string) => timeFmt.format(new Date(2026, 0, 1, ...(s.split(":").map(Number) as [number, number])));
  const span = (hours[1] - hours[0]) * 60;
  const H = 52; // px per hour
  const dates = Array.from({ length: days }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  return (
    <div data-slot="week-schedule" role="group" aria-label={label} className={cn("overflow-x-auto rounded-card border-2 border-line bg-surface", className)} {...props}>
      <div className="grid min-w-[44rem]" style={{ gridTemplateColumns: `3.5rem repeat(${days}, minmax(0, 1fr))` }}>
        <div className="border-b-2 border-line" />
        {dates.map((d, i) => (
          <div key={i} className="border-b-2 border-s-2 border-line px-2 py-2 text-center font-display text-sm font-extrabold">{dayFmt.format(d)}</div>
        ))}
        <div aria-hidden="true" className="relative" style={{ height: (span / 60) * H }}>
          {Array.from({ length: hours[1] - hours[0] }, (_, i) => (
            <span key={i} className="absolute end-2 -translate-y-1/2 text-[11px] tabular-nums text-fg-muted" style={{ top: i * H }}>
              {i ? t(`${hours[0] + i}:00`) : ""}
            </span>
          ))}
        </div>
        {dates.map((d, di) => (
          <section key={di} aria-label={longFmt.format(d)} className="relative border-s-2 border-line bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_51px,var(--yay-color-line)_51px,var(--yay-color-line)_52px)]" style={{ height: (span / 60) * H }}>
            <ul className="m-0 list-none p-0">
              {events
                .filter((e) => e.day === di)
                .sort((a, b) => mins(a.start) - mins(b.start))
                .map((e) => {
                  const top = ((mins(e.start) - hours[0] * 60) / 60) * H;
                  const h = ((mins(e.end) - mins(e.start)) / 60) * H;
                  return (
                    <li key={e.id} className="absolute inset-x-1" style={{ top, height: Math.max(26, h - 3) }}>
                      <button
                        type="button"
                        onClick={() => onSelect?.(e)}
                        className={cn("flex size-full flex-col overflow-hidden rounded-[10px] border-2 border-[#fff] px-2 py-1 text-start text-xs shadow-sticker transition-[box-shadow] hover:shadow-sticker-lift", evTone[e.tone ?? "sky"], focusRing)}
                      >
                        <span className="truncate font-bold">{e.title}</span>
                        <span className="truncate">{t(e.start)}–{t(e.end)}{e.note ? ` · ${e.note}` : ""}</span>
                      </button>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};
