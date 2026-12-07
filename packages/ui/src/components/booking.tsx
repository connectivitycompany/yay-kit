"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { addDays, startOfDay } from "../lib/dates";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { RadioCard, RadioCardGroup } from "./choice-cards";
import { Field } from "./field";
import { useLocale } from "./i18n";
import { Input, Textarea } from "./input";
import { TimeSlotPicker } from "./scheduling";

/* ==========================================================================
   Types + the free-time maths (pure, exported, tested)
   ========================================================================== */

export interface BookingService {
  id: string;
  name: string;
  /** Length in minutes. */
  minutes: number;
  price?: string;
  description?: string;
}

/** Opening hours per weekday (0 = Sunday … 6 = Saturday), as "HH:mm" ranges. */
export type WeeklyHours = Partial<Record<0 | 1 | 2 | 3 | 4 | 5 | 6, [string, string][]>>;

export interface BusyTime {
  start: Date;
  end: Date;
}

export interface BookingResult {
  service: BookingService;
  start: Date;
  end: Date;
  name: string;
  email: string;
  notes?: string;
}

const at = (day: Date, hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h ?? 0, m ?? 0);
};

export interface FreeSlotOptions {
  day: Date;
  hours: WeeklyHours;
  busy?: BusyTime[];
  /** Length of the appointment. */
  minutes: number;
  /** Start times every N minutes. */
  step?: number;
  /** Gap kept free before and after other bookings. */
  buffer?: number;
  /** Earliest bookable moment = now + this many minutes. */
  minNotice?: number;
  now?: Date;
}

/** Start times on `day` that fit inside opening hours and don't touch busy time. */
export function freeSlots({ day, hours, busy = [], minutes, step = 30, buffer = 0, minNotice = 0, now = new Date() }: FreeSlotOptions): Date[] {
  const ranges = hours[day.getDay() as 0] ?? [];
  const earliest = now.getTime() + minNotice * 60_000;
  const out: Date[] = [];
  for (const [from, to] of ranges) {
    const open = at(day, from).getTime();
    const close = at(day, to).getTime();
    for (let s = open; s + minutes * 60_000 <= close; s += step * 60_000) {
      const e = s + minutes * 60_000;
      if (s < earliest) continue;
      const clash = busy.some((b) => s < b.end.getTime() + buffer * 60_000 && e > b.start.getTime() - buffer * 60_000);
      if (!clash) out.push(new Date(s));
    }
  }
  return out;
}

/** An .ics file so people can add the booking to their own calendar. */
export function bookingIcs(b: BookingResult, title = b.service.name) {
  const z = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (t: string) => t.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//YaYKit//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${z(b.start)}-${Math.random().toString(36).slice(2)}@yaykit`,
    `DTSTAMP:${z(new Date())}`,
    `DTSTART:${z(b.start)}`,
    `DTEND:${z(b.end)}`,
    `SUMMARY:${esc(title)}`,
    b.notes ? `DESCRIPTION:${esc(b.notes)}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
}

/* ==========================================================================
   Component
   ========================================================================== */

export interface BookingPickerProps extends Omit<React.ComponentProps<"div">, "onSubmit"> {
  services: BookingService[];
  hours: WeeklyHours;
  /** Already-booked time (your calendar). */
  busy?: BusyTime[];
  step?: number;
  buffer?: number;
  minNotice?: number;
  /** How far ahead people can book. */
  daysAhead?: number;
  /** Called when someone confirms. Return a promise to show "Booking…". */
  onBook: (booking: BookingResult) => void | Promise<void>;
  /** Shown in the confirmation and the calendar file ("Design consult with Lemon Stickers"). */
  bookingTitle?: (b: BookingResult) => string;
  locale?: string;
  /** Names the widget. */
  label?: string;
}

type Step = "service" | "time" | "details" | "done";
const STEPS: Step[] = ["service", "time", "details", "done"];

/**
 * BookingPicker — book an appointment in four short steps: what, when,
 * who, done. Only times that are really free are offered. Each step's
 * heading gets focus, so screen-reader and keyboard users always know
 * where they are.
 */
export function BookingPicker({
  services,
  hours,
  busy = [],
  step = 30,
  buffer = 0,
  minNotice = 60,
  daysAhead = 30,
  onBook,
  bookingTitle,
  locale: localeProp,
  label = "Book an appointment",
  className,
  ...props
}: BookingPickerProps) {
  const locale = useLocale(localeProp);
  const [stage, setStage] = React.useState<Step>("service");
  const [serviceId, setServiceId] = React.useState<string>(services[0]?.id ?? "");
  const [day, setDay] = React.useState<Date | null>(null);
  const [time, setTime] = React.useState<string | null>(null);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [busyState, setBusyState] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<BookingResult | null>(null);
  const [now, setNow] = React.useState<Date | null>(null);
  React.useEffect(() => setNow(new Date()), []);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [stage]);

  const service = services.find((s) => s.id === serviceId) ?? services[0]!;
  const today = startOfDay(now ?? new Date());
  const lastDay = addDays(today, daysAhead);
  const slotsFor = React.useCallback(
    (d: Date) => (now ? freeSlots({ day: d, hours, busy, minutes: service.minutes, step, buffer, minNotice, now }) : []),
    [now, hours, busy, service.minutes, step, buffer, minNotice],
  );
  // first day with free time, so the calendar opens somewhere useful
  React.useEffect(() => {
    if (!now || day) return;
    for (let i = 0; i <= daysAhead; i++) {
      const d = addDays(today, i);
      if (slotsFor(d).length) {
        setDay(d);
        break;
      }
    }
  }, [now, slotsFor]); // eslint-disable-line react-hooks/exhaustive-deps

  const pad = (n: number) => String(n).padStart(2, "0");
  const slots = day ? slotsFor(day) : [];
  const start = day && time ? at(day, time) : null;
  const end = start ? new Date(start.getTime() + service.minutes * 60_000) : null;
  const fmtWhen = new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  const fmtTime = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  const zone = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return "";
    }
  })();
  const index = STEPS.indexOf(stage);
  const titles: Record<Step, string> = { service: "What would you like?", time: "Pick a time", details: "Your details", done: "You're booked" };

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (!start || !end) return;
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Add your name and a working email so we can confirm.");
      return;
    }
    setError(null);
    const booking: BookingResult = { service, start, end, name: name.trim(), email: email.trim(), notes: notes.trim() || undefined };
    try {
      setBusyState(true);
      await onBook(booking);
      setResult(booking);
      setStage("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "That didn't work. Please try again.");
    } finally {
      setBusyState(false);
    }
  }

  return (
    <section
      aria-label={label}
      data-slot="booking-picker"
      className={cn("flex flex-col gap-5 rounded-card border-[length:max(1px,calc(3px*var(--yay-edge,1)))] border-edge bg-surface p-5 text-fg shadow-sticker sm:p-7", className)}
      {...props}
    >
      <div className="flex flex-col gap-3">
        <ol aria-label="Steps" className="m-0 flex list-none gap-1.5 p-0">
          {STEPS.slice(0, 3).map((s, i) => (
            <li key={s} aria-current={i === index ? "step" : undefined} className="flex-1">
              <span className={cn("block h-1.5 rounded-pill", i <= index ? "bg-primary" : "bg-sunken")} />
              <span className="sr-only">{`Step ${i + 1}: ${titles[s]}${i < index ? " (done)" : ""}`}</span>
            </li>
          ))}
        </ol>
        <div className="flex items-center gap-3">
          {index > 0 && stage !== "done" ? (
            <button
              type="button"
              aria-label="Back"
              onClick={() => setStage(STEPS[index - 1]!)}
              className="grid size-8 shrink-0 place-items-center rounded-full outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus"
            >
              <svg viewBox="0 0 24 24" className="size-[18px] rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
          ) : null}
          <h3 ref={headingRef} tabIndex={-1} className="m-0 font-display text-xl font-extrabold tracking-[-0.02em] outline-none">
            {titles[stage]}
          </h3>
        </div>
      </div>

      {stage === "service" ? (
        <div className="flex flex-col gap-5">
          <RadioCardGroup aria-label="Service" value={serviceId} onValueChange={(v) => { setServiceId(v); setTime(null); }} className="sm:grid-cols-1">
            {services.map((s) => (
              <RadioCard key={s.id} value={s.id} title={s.name} description={s.description} meta={`${s.minutes} min${s.price ? ` · ${s.price}` : ""}`} />
            ))}
          </RadioCardGroup>
          <Button className="self-end" onClick={() => setStage("time")}>Choose a time</Button>
        </div>
      ) : null}

      {stage === "time" ? (
        <div className="flex flex-col gap-5">
          <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
            <Calendar
              value={day}
              onValueChange={(d) => {
                setDay(d);
                setTime(null);
              }}
              min={today}
              max={lastDay}
              isDateDisabled={(d) => !slotsFor(d).length}
              locale={locale}
            />
            <div className="flex min-w-0 flex-col gap-3">
              {day ? (
                <>
                  <p className="m-0 font-semibold">{new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }).format(day)}</p>
                  {slots.length ? (
                    <TimeSlotPicker
                      label="Free times"
                      locale={locale}
                      value={time}
                      onValueChange={setTime}
                      slots={slots.map((s) => ({ time: `${pad(s.getHours())}:${pad(s.getMinutes())}` }))}
                    />
                  ) : (
                    <p className="m-0 text-fg-muted">No free times this day. Try another.</p>
                  )}
                  {zone ? <p className="m-0 text-xs text-fg-muted">Times are in your time zone ({zone.replace(/_/g, " ")}).</p> : null}
                </>
              ) : (
                <p className="m-0 text-fg-muted">Pick a day to see free times.</p>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="m-0 text-sm text-fg-muted" aria-live="polite">
              {start && end ? `${service.name}: ${fmtWhen.format(start)} – ${fmtTime.format(end)}` : `${service.name} · ${service.minutes} min`}
            </p>
            <Button disabled={!start} onClick={() => setStage("details")}>Next</Button>
          </div>
        </div>
      ) : null}

      {stage === "details" && start && end ? (
        <form onSubmit={confirm} className="flex flex-col gap-4" noValidate>
          <div className="rounded-[calc(14px*var(--yay-radius-scale,1))] bg-sunken p-4">
            <p className="m-0 font-semibold">{service.name}</p>
            <p className="m-0 text-sm text-fg-muted">{fmtWhen.format(start)} – {fmtTime.format(end)}{service.price ? ` · ${service.price}` : ""}</p>
          </div>
          <Field label="Your name" required>
            <Input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Email" required hint="We'll send the confirmation here.">
            <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Anything we should know?">
            <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
          {error ? <p role="alert" className="m-0 text-sm font-semibold text-danger">{error}</p> : null}
          <Button type="submit" className="self-end" disabled={busyState}>{busyState ? "Booking…" : "Confirm booking"}</Button>
        </form>
      ) : null}

      {stage === "done" && result ? (
        <div className="flex flex-col gap-4">
          <p className="m-0">
            <strong>{bookingTitle?.(result) ?? result.service.name}</strong>, {fmtWhen.format(result.start)} – {fmtTime.format(result.end)}. A confirmation is on its way to {result.email}.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="paper">
              <a href={`data:text/calendar;charset=utf-8,${encodeURIComponent(bookingIcs(result, bookingTitle?.(result)))}`} download="booking.ics">
                Add to my calendar
              </a>
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setTime(null);
                setNotes("");
                setResult(null);
                setStage("service");
              }}
            >
              Book another
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
