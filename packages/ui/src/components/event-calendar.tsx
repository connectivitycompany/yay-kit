"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "../lib/cn";
import { useScrolls } from "../lib/use-scrolls";
import { addDays, addMonths, isSameDay, monthGrid, startOfDay, startOfMonth, weekStartFor } from "../lib/dates";
import { useLocale } from "./i18n";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { SegmentedControl } from "./segmented-control";

/* ==========================================================================
   Types
   ========================================================================== */

export type CalendarView = "month" | "week" | "day" | "agenda";

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  /** Which calendar it belongs to (sets its colour). */
  calendarId?: string;
  location?: string;
  description?: string;
  people?: string[];
  /** Repeats until `until` (or forever). Moving one occurrence moves the series. */
  repeat?: { every: "day" | "week" | "month"; until?: Date };
}

export interface EventCalendarSource {
  id: string;
  name: string;
  /** Chart colour 1–5 (colour-blind safe, works in both themes). */
  color?: 1 | 2 | 3 | 4 | 5;
}

export interface EventCalendarLabels {
  today: string;
  previous: string;
  next: string;
  views: Record<CalendarView, string>;
  allDay: string;
  more: (n: number) => string;
  untitled: string;
  edit: string;
  delete: string;
  noEvents: string;
  moved: (title: string, when: string) => string;
  created: (when: string) => string;
}

const defaultLabels: EventCalendarLabels = {
  today: "Today",
  previous: "Previous",
  next: "Next",
  views: { month: "Month", week: "Week", day: "Day", agenda: "Agenda" },
  allDay: "All day",
  more: (n) => `+${n} more`,
  untitled: "(No title)",
  edit: "Edit",
  delete: "Delete",
  noEvents: "Nothing planned.",
  moved: (t, w) => `${t} moved to ${w}`,
  created: (w) => `New event ${w}`,
};

/* ==========================================================================
   Pure scheduling helpers (exported for tests and for custom views)
   ========================================================================== */

const MIN = 60_000;
export const addMinutes = (d: Date, m: number) => new Date(d.getTime() + m * MIN);
export const snap = (minutes: number, step: number) => Math.round(minutes / step) * step;
const minutesInto = (d: Date, day: Date) => (d.getTime() - startOfDay(day).getTime()) / MIN;

export interface CalendarOccurrence extends CalendarEvent {
  /** Unique per occurrence (repeating events share an id). */
  key: string;
}

/** Every occurrence that overlaps [from, to), with repeating events expanded. */
export const expandEvents = (events: CalendarEvent[], from: Date, to: Date): CalendarOccurrence[] => {
  const out: CalendarOccurrence[] = [];
  for (const ev of events) {
    if (!ev.repeat) {
      if (ev.start < to && ev.end > from) out.push({ ...ev, key: ev.id });
      continue;
    }
    const len = ev.end.getTime() - ev.start.getTime();
    const step = (d: Date, n: number) =>
      ev.repeat!.every === "day" ? addDays(d, n) : ev.repeat!.every === "week" ? addDays(d, 7 * n) : addMonths(d, n);
    for (let i = 0; i < 1000; i++) {
      const day = step(startOfDay(ev.start), i);
      const s = new Date(day.getFullYear(), day.getMonth(), day.getDate(), ev.start.getHours(), ev.start.getMinutes());
      if (s >= to || (ev.repeat.until && s > ev.repeat.until)) break;
      const e = new Date(s.getTime() + len);
      if (e > from) out.push({ ...ev, start: s, end: e, key: `${ev.id}@${s.getTime()}` });
    }
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime());
};

/** Side-by-side columns for overlapping timed events: { key → { col, cols } }. */
export const layoutOverlaps = (items: { key: string; start: number; end: number }[]) => {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.end - a.end);
  const out: Record<string, { col: number; cols: number }> = {};
  let cluster: string[] = [];
  let ends: number[] = [];
  let clusterEnd = -Infinity;
  const finish = () => {
    for (const k of cluster) out[k]!.cols = ends.length;
    cluster = [];
    ends = [];
  };
  for (const it of sorted) {
    if (cluster.length && it.start >= clusterEnd) finish();
    let col = ends.findIndex((e) => e <= it.start);
    if (col < 0) {
      col = ends.length;
      ends.push(it.end);
    } else ends[col] = it.end;
    out[it.key] = { col, cols: 1 };
    cluster.push(it.key);
    clusterEnd = Math.max(clusterEnd === -Infinity ? it.end : clusterEnd, it.end);
  }
  if (cluster.length) finish();
  return out;
};

const isAllDayish = (e: CalendarEvent) => e.allDay || e.end.getTime() - e.start.getTime() >= 24 * 60 * MIN;

/* ==========================================================================
   Component
   ========================================================================== */

export interface EventCalendarProps extends Omit<ComponentProps<"div">, "onChange"> {
  events: CalendarEvent[];
  /** Called with the whole list after a drag, resize or keyboard move. */
  onEventsChange?: (events: CalendarEvent[]) => void;
  calendars?: EventCalendarSource[];
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** The day the view is built around. */
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  /** Drag (or N) on empty time asks you to create an event. Without it, an untitled event is added. */
  onEventCreate?: (draft: { start: Date; end: Date; allDay: boolean }) => void;
  /** Shows "Edit" in the event card. */
  onEventOpen?: (event: CalendarEvent) => void;
  /** Shows "Delete" in the event card (and Delete key on a focused event). */
  onEventDelete?: (event: CalendarEvent) => void;
  views?: CalendarView[];
  weekStartsOn?: number;
  locale?: string;
  /** Minutes the drag snaps to. */
  slotMinutes?: number;
  /** Pixel height of one hour. */
  hourHeight?: number;
  /** Hour the week/day view scrolls to on open. */
  scrollToHour?: number;
  /** Names the calendar for screen readers. */
  label?: string;
  labels?: Partial<EventCalendarLabels>;
}

type Drag =
  | { kind: "create"; day: number; anchor: number; current: number; x: number; y: number; moved: boolean }
  | { kind: "move" | "resize"; key: string; id: string; origStart: Date; origEnd: Date; x: number; y: number; dMin: number; dDay: number; moved: boolean }
  | { kind: "month-move"; key: string; id: string; origStart: Date; origEnd: Date; x: number; y: number; target: Date | null; moved: boolean };

/**
 * EventCalendar — a full calendar: month, week, day and agenda views.
 * Drag on empty time to create, drag an event to move it, drag its bottom
 * edge to resize. Keyboard: focus an event, Alt + arrows move it (by a slot
 * or a day), Alt + Shift + ↑/↓ resizes, Delete removes; N creates an event.
 * Phones get a 3-day week; swipe the day header to move on.
 */
export const EventCalendar = ({
  events,
  onEventsChange,
  calendars = [],
  view: viewProp,
  defaultView = "week",
  onViewChange,
  date: dateProp,
  defaultDate,
  onDateChange,
  onEventCreate,
  onEventOpen,
  onEventDelete,
  views = ["month", "week", "day", "agenda"],
  weekStartsOn: weekStartProp,
  locale: localeProp,
  slotMinutes = 15,
  hourHeight = 48,
  scrollToHour = 8,
  label = "Calendar",
  labels: labelsProp,
  className,
  ...props
}: EventCalendarProps) => {
  const L = { ...defaultLabels, ...labelsProp, views: { ...defaultLabels.views, ...labelsProp?.views } };
  const locale = useLocale(localeProp);
  const weekStartsOn = weekStartProp ?? weekStartFor(locale);
  const [innerView, setInnerView] = useState<CalendarView>(defaultView);
  const view = viewProp ?? innerView;
  const [innerDate, setInnerDate] = useState<Date>(() => startOfDay(defaultDate ?? new Date()));
  const date = startOfDay(dateProp ?? innerDate);
  const setView = (v: CalendarView) => {
    if (viewProp === undefined) setInnerView(v);
    onViewChange?.(v);
  };
  const setDate = (d: Date) => {
    if (dateProp === undefined) setInnerDate(startOfDay(d));
    onDateChange?.(startOfDay(d));
  };

  // "now" only after mount, so server and browser render the same thing
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  // phones: a 3-day week
  const rootRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    // width 0 = not laid out yet (hidden, or a test) — not a phone
    const ro = new ResizeObserver(([e]) => {
      const w = e?.contentRect.width ?? 0;
      setCompact(w > 0 && w < 520);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [announce, setAnnounce] = useState("");
  const [openKey, setOpenKey] = useState<string | null>(null);

  const fmt = useMemo(
    () => ({
      time: new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }),
      hour: new Intl.DateTimeFormat(locale, { hour: "numeric" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      dayNum: new Intl.DateTimeFormat(locale, { day: "numeric" }),
      dayLong: new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }),
      dayShort: new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric" }),
      monthYear: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      range: new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }),
    }),
    [locale],
  );
  const whenText = (s: Date, e: Date, allDay?: boolean) =>
    allDay ? `${fmt.dayShort.format(s)}, ${L.allDay.toLowerCase()}` : `${fmt.dayShort.format(s)}, ${fmt.time.formatRange?.(s, e) ?? `${fmt.time.format(s)} – ${fmt.time.format(e)}`}`;

  // which days are on screen
  const days = useMemo(() => {
    if (view === "day") return [date];
    if (view === "week") {
      if (compact) return [0, 1, 2].map((i) => addDays(date, i));
      const first = addDays(date, -((date.getDay() - weekStartsOn + 7) % 7));
      return Array.from({ length: 7 }, (_, i) => addDays(first, i));
    }
    if (view === "agenda") return Array.from({ length: 14 }, (_, i) => addDays(date, i));
    return monthGrid(date, weekStartsOn).flat();
  }, [view, date.getTime(), compact, weekStartsOn]); // eslint-disable-line react-hooks/exhaustive-deps

  const rangeFrom = days[0]!;
  const rangeTo = addDays(days[days.length - 1]!, 1);
  const occ = useMemo(() => expandEvents(events, rangeFrom, rangeTo), [events, rangeFrom.getTime(), rangeTo.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps

  const colorOf = (e: CalendarEvent) => calendars.find((c) => c.id === e.calendarId)?.color ?? (Math.max(0, calendars.findIndex((c) => c.id === e.calendarId)) % 5) + 1;
  const calName = (e: CalendarEvent) => calendars.find((c) => c.id === e.calendarId)?.name;

  const step = (dir: -1 | 1) => {
    if (view === "month") setDate(addMonths(startOfMonth(date), dir));
    else if (view === "week") setDate(addDays(date, dir * (compact ? 3 : 7)));
    else if (view === "agenda") setDate(addDays(date, dir * 14));
    else setDate(addDays(date, dir));
  };

  const title =
    view === "month"
      ? fmt.monthYear.format(date)
      : view === "day"
        ? fmt.dayLong.format(date)
        : (fmt.range.formatRange?.(days[0]!, days[days.length - 1]!) ?? `${fmt.range.format(days[0]!)} – ${fmt.range.format(days[days.length - 1]!)}`);

  /* ---- changes ---------------------------------------------------------- */

  const shift = (id: string, startDelta: number, endDelta: number) => {
    const base = events.find((e) => e.id === id);
    if (!base) return null;
    const next = { ...base, start: addMinutes(base.start, startDelta), end: addMinutes(base.end, endDelta) };
    if (next.end <= next.start) return null;
    onEventsChange?.(events.map((e) => (e.id === id ? next : e)));
    return next;
  };
  const create = (start: Date, end: Date, allDay = false) => {
    if (onEventCreate) onEventCreate({ start, end, allDay });
    else onEventsChange?.([...events, { id: `evt-${start.getTime()}-${Math.round(end.getTime() / MIN) % 100000}`, title: L.untitled, start, end, allDay }]);
    setAnnounce(L.created(whenText(start, end, allDay)));
  };

  /* ---- pointer drags (week/day) ----------------------------------------- */

  const colsRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  dragRef.current = drag;

  const pointToSlot = (clientX: number, clientY: number) => {
    const r = colsRef.current?.getBoundingClientRect();
    const w = r && r.width > 0 ? r.width : 1;
    const day = Math.min(days.length - 1, Math.max(0, Math.floor(((clientX - (r?.left ?? 0)) / w) * days.length) || 0));
    const min = Math.min(24 * 60, Math.max(0, ((clientY - (r?.top ?? 0)) / hourHeight) * 60 || 0));
    return { day, min, colWidth: w / days.length };
  };

  useEffect(() => {
    if (!drag) return;
    const move = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const far = Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 4;
      if (d.kind === "create") {
        const { min } = pointToSlot(ev.clientX, ev.clientY);
        setDrag({ ...d, current: snap(min, slotMinutes), moved: d.moved || far });
      } else if (d.kind === "move" || d.kind === "resize") {
        const { colWidth } = pointToSlot(ev.clientX, ev.clientY);
        const dMin = snap(((ev.clientY - d.y) / hourHeight) * 60, slotMinutes);
        const dDay = d.kind === "move" ? Math.round((ev.clientX - d.x) / colWidth) : 0;
        setDrag({ ...d, dMin, dDay, moved: d.moved || far });
      } else if (d.kind === "month-move") {
        const hit = (document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-cal-day]");
        setDrag({ ...d, target: hit ? new Date(Number(hit.dataset.calDay)) : d.target, moved: d.moved || far });
      }
    };
    const up = () => {
      const d = dragRef.current;
      setDrag(null);
      if (!d) return;
      if (d.kind === "create") {
        const a = Math.min(d.anchor, d.current), b = Math.max(d.anchor, d.current);
        const day = days[d.day]!;
        const start = addMinutes(day, a);
        const end = addMinutes(day, d.moved && b > a ? b : a + 60);
        create(start, end);
      } else if (d.kind === "move" || d.kind === "resize") {
        if (!d.moved || (d.dMin === 0 && d.dDay === 0)) return;
        const delta = d.dMin + d.dDay * 24 * 60;
        const next = d.kind === "move" ? shift(d.id, delta, delta) : shift(d.id, 0, d.dMin);
        if (next) {
          const s = d.kind === "move" ? addMinutes(d.origStart, delta) : d.origStart;
          const e = addMinutes(d.origEnd, d.kind === "move" ? delta : d.dMin);
          setAnnounce(L.moved(next.title, whenText(s, e)));
        }
      } else if (d.kind === "month-move" && d.moved && d.target) {
        const delta = Math.round((startOfDay(d.target).getTime() - startOfDay(d.origStart).getTime()) / MIN);
        if (delta) {
          const next = shift(d.id, delta, delta);
          if (next) setAnnounce(L.moved(next.title, fmt.dayShort.format(d.target)));
        }
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up, { once: true });
    window.addEventListener("pointercancel", () => setDrag(null), { once: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [drag !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  // scroll the time grid to the working day
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrolls = useScrolls(scrollRef, view);
  useEffect(() => {
    if ((view === "week" || view === "day") && scrollRef.current) scrollRef.current.scrollTop = scrollToHour * hourHeight - 8;
  }, [view, scrollToHour, hourHeight]);

  /* ---- keyboard --------------------------------------------------------- */

  const eventKeys = (e: ReactKeyboardEvent, ev: CalendarOccurrence) => {
    if ((e.key === "Delete" || e.key === "Backspace") && onEventDelete) {
      e.preventDefault();
      onEventDelete(events.find((x) => x.id === ev.id) ?? ev);
      return;
    }
    if (!e.altKey || !onEventsChange) return;
    const dir = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }[e.key as "ArrowUp"];
    if (!dir) return;
    e.preventDefault();
    const vertical = e.key === "ArrowUp" || e.key === "ArrowDown";
    const amount = view === "month" || !vertical ? 24 * 60 * dir : slotMinutes * dir;
    const next = e.shiftKey && vertical && view !== "month" ? shift(ev.id, 0, amount) : shift(ev.id, amount, amount);
    if (next) {
      const delta = e.shiftKey && vertical ? 0 : amount;
      setAnnounce(L.moved(next.title, whenText(addMinutes(ev.start, delta), addMinutes(ev.end, amount), isAllDayish(ev))));
      // keep focus on the moved event after it re-renders
      requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>(`[data-event-id="${CSS.escape(ev.id)}"]`)?.focus());
    }
  };
  const rootKeys = (e: ReactKeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest("input, textarea, [contenteditable=true], [role=radiogroup]")) return;
    if ((e.key === "n" || e.key === "N") && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      const base = now && days.some((d) => isSameDay(d, now)) ? now : addMinutes(date, 9 * 60);
      const start = addMinutes(startOfDay(base), snap(minutesInto(base, base), 60));
      create(start, addMinutes(start, 60));
    }
  };

  /* ---- pieces ----------------------------------------------------------- */

  const tone = (e: CalendarEvent) => ({ ["--ev" as string]: `var(--yay-chart-${colorOf(e)})` });
  const evSurface =
    "bg-[color-mix(in_oklab,var(--ev)_16%,var(--yay-color-surface))] text-fg border-s-[3px] border-[var(--ev)] hover:bg-[color-mix(in_oklab,var(--ev)_24%,var(--yay-color-surface))]";

  const justDragged = useRef(false);
  const ctx: EventCtx = { openKey, setOpenKey, justDragged, eventKeys, whenText, L, calName, tone, onEventOpen, onEventDelete, events, isAllDayish };
  useEffect(() => {
    if (drag?.moved) justDragged.current = true;
  }, [drag?.moved]);

  /* ---- views ------------------------------------------------------------ */

  const isToday = (d: Date) => Boolean(now && isSameDay(d, now));
  const swipe = useRef<number | null>(null);
  const [focusDay, setFocusDay] = useState<Date>(date);
  const cellRefs = useRef(new Map<number, HTMLButtonElement>());
  const pendingFocus = useRef<number | null>(null);
  useEffect(() => {
    // after the grid re-renders (maybe a new month), focus the chosen day
    if (pendingFocus.current === null) return;
    cellRefs.current.get(pendingFocus.current)?.focus();
    pendingFocus.current = null;
  });

  const renderTimeGrid = () => {
    const timed = (day: Date) =>
      occ
        .filter((e) => !isAllDayish(e) && e.start < addDays(day, 1) && e.end > day)
        .map((e) => ({ e, start: Math.max(0, minutesInto(e.start, day)), end: Math.min(24 * 60, minutesInto(e.end, day)) }));
    const allDay = (day: Date) => occ.filter((e) => isAllDayish(e) && e.start < addDays(day, 1) && e.end > day);
    const cols = `3.5rem repeat(${days.length}, minmax(0, 1fr))`;

    return (
      <div className="flex min-h-0 flex-1 flex-col">
        {/* day headers (swipe on phones) */}
        <div
          className="grid border-b border-line"
          style={{ gridTemplateColumns: cols }}
          onPointerDown={(e) => {
            swipe.current = e.currentTarget.contains(e.target as Node) ? e.clientX : null;
          }}
          onPointerUp={(e) => {
            if (swipe.current === null) return;
            const dx = e.clientX - swipe.current;
            swipe.current = null;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          }}
        >
          <span />
          {days.map((d) => (
            <div key={d.getTime()} className="flex flex-col items-center gap-0.5 py-2">
              <span className={cn("text-xs font-semibold uppercase tracking-[0.06em] text-fg-muted min-w-0 wrap-anywhere", isToday(d) && "text-primary")}>{fmt.weekday.format(d)}</span>
              <button
                type="button"
                onClick={() => {
                  setDate(d);
                  setView("day");
                }}
                aria-label={fmt.dayLong.format(d)}
                aria-current={isToday(d) ? "date" : undefined}
                className={cn(
                  "grid size-9 place-items-center rounded-full font-display text-lg font-extrabold outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus",
                  isToday(d) && "bg-primary text-on-primary hover:bg-primary-hover",
                )}
              >
                {fmt.dayNum.format(d)}
              </button>
            </div>
          ))}
        </div>

        {/* all-day row */}
        {days.some((d) => allDay(d).length) ? (
          <div className="grid border-b border-line" style={{ gridTemplateColumns: cols }}>
            <span className="self-center pe-2 text-end text-[11px] text-fg-muted">{L.allDay}</span>
            {days.map((d) => (
              <div key={d.getTime()} className="flex min-w-0 flex-col gap-1 border-s border-line p-1">
                {allDay(d).map((e) => (
                  <EventButton ctx={ctx} key={e.key + d.getTime()} ev={e} className={cn("truncate rounded-[calc(6px*var(--yay-radius-scale,1))] px-2 py-0.5 text-start text-xs font-semibold", evSurface)}>
                    {e.title || L.untitled}
                  </EventButton>
                ))}
              </div>
            ))}
          </div>
        ) : null}

        {/* hours */}
        <div ref={scrollRef} tabIndex={scrolls ? 0 : undefined} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-dashed focus-visible:outline-focus" style={{ maxHeight: "min(70vh, 720px)" }}>
          <div className="grid" style={{ gridTemplateColumns: cols, height: 24 * hourHeight }}>
            <div className="relative" aria-hidden="true">
              {Array.from({ length: 23 }, (_, h) => (
                <span key={h} className="absolute end-2 -translate-y-1/2 text-[11px] tabular-nums text-fg-muted" style={{ top: (h + 1) * hourHeight }}>
                  {fmt.hour.format(new Date(2026, 0, 1, h + 1))}
                </span>
              ))}
            </div>
            <div
              ref={colsRef}
              className="relative col-span-full col-start-2 grid touch-pan-y"
              style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))`, backgroundImage: `repeating-linear-gradient(to bottom, var(--yay-color-line) 0 1px, transparent 1px ${hourHeight}px)` }}
              onPointerDown={(e) => {
                // ignore presses from portals (the event card) and on events themselves
                if (e.button !== 0 || !e.currentTarget.contains(e.target as Node) || (e.target as HTMLElement).closest("[data-event-id]")) return;
                const { day, min } = pointToSlot(e.clientX, e.clientY);
                const a = Math.floor(min / slotMinutes) * slotMinutes;
                setDrag({ kind: "create", day, anchor: a, current: a + slotMinutes, x: e.clientX, y: e.clientY, moved: false });
              }}
            >
              {days.map((d, di) => {
                const items = timed(d);
                const lay = layoutOverlaps(items.map((i) => ({ key: i.e.key, start: i.start, end: Math.max(i.end, i.start + 20) })));
                return (
                  <div key={d.getTime()} className={cn("relative border-s border-line", isToday(d) && "bg-[color-mix(in_oklab,var(--yay-color-primary)_4%,transparent)]")}>
                    {items.map(({ e, start, end }) => {
                      const dragging = drag && (drag.kind === "move" || drag.kind === "resize") && drag.key === e.key && drag.moved ? drag : null;
                      const s = start + (dragging?.kind === "move" ? dragging.dMin : 0);
                      const en = end + (dragging ? dragging.dMin : 0);
                      const l = lay[e.key]!;
                      const height = Math.max(18, ((en - s) / 60) * hourHeight - 2);
                      const short = height < 36;
                      return (
                        <EventButton ctx={ctx}
                          key={e.key + d.getTime()}
                          ev={e}
                          className={cn(
                            "absolute overflow-hidden rounded-[calc(8px*var(--yay-radius-scale,1))] px-1.5 py-0.5 text-start text-xs leading-tight",
                            evSurface,
                            height < 28 && "text-ellipsis whitespace-nowrap",
                            dragging ? "z-30 opacity-90 shadow-sticker-lift" : "z-10",
                            onEventsChange && "cursor-grab active:cursor-grabbing",
                          )}
                          style={{
                            top: (s / 60) * hourHeight + 1,
                            height,
                            left: `calc(${(l.col / l.cols) * 100}% + 2px)`,
                            width: `calc(${100 / l.cols}% - 4px)`,
                            transform: dragging?.kind === "move" && dragging.dDay ? `translateX(calc(${dragging.dDay * 100}% * ${l.cols}))` : undefined,
                          }}
                          onPointerDown={
                            onEventsChange
                              ? (pe) => {
                                  if (pe.button !== 0) return;
                                  pe.stopPropagation();
                                  justDragged.current = false;
                                  setDrag({ kind: "move", key: e.key, id: e.id, origStart: e.start, origEnd: e.end, x: pe.clientX, y: pe.clientY, dMin: 0, dDay: 0, moved: false });
                                }
                              : undefined
                          }
                        >
                          <span className={cn("block truncate font-semibold", short && "inline")}>{e.title || L.untitled}</span>
                          <span className={cn("tabular-nums text-fg-muted", short ? "ms-1 inline" : "block truncate")}>{fmt.time.format(e.start)}</span>
                          {!short && e.location ? <span className="block truncate text-fg-muted">{e.location}</span> : null}
                          {onEventsChange ? (
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize"
                              onPointerDown={(pe) => {
                                if (pe.button !== 0) return;
                                pe.stopPropagation();
                                justDragged.current = false;
                                setDrag({ kind: "resize", key: e.key, id: e.id, origStart: e.start, origEnd: e.end, x: pe.clientX, y: pe.clientY, dMin: 0, dDay: 0, moved: false });
                              }}
                            />
                          ) : null}
                        </EventButton>
                      );
                    })}
                    {drag?.kind === "create" && drag.day === di ? (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-1 z-20 rounded-[calc(8px*var(--yay-radius-scale,1))] border-2 border-dashed border-primary bg-[color-mix(in_oklab,var(--yay-color-primary)_14%,transparent)] px-1.5 py-0.5 text-xs font-semibold"
                        style={{
                          top: (Math.min(drag.anchor, drag.current) / 60) * hourHeight,
                          height: Math.max(slotMinutes, Math.abs(drag.current - drag.anchor)) / 60 * hourHeight,
                        }}
                      >
                        {fmt.time.format(addMinutes(d, Math.min(drag.anchor, drag.current)))}
                      </div>
                    ) : null}
                    {now && isSameDay(d, now) ? (
                      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-20 flex items-center" style={{ top: (minutesInto(now, d) / 60) * hourHeight }}>
                        <span className="-ms-1.5 size-3 rounded-full bg-primary" />
                        <span className="h-0.5 flex-1 bg-primary" />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderMonthGrid = () => {
    const weeks = monthGrid(date, weekStartsOn);
    const MAX = compact ? 2 : 3;
    const move = (d: Date) => {
      pendingFocus.current = startOfDay(d).getTime();
      setFocusDay(d);
      if (!isSameDayMonth(d, date)) setDate(d);
    };
    const isSameDayMonth = (a: Date, b: Date) => a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
    return (
      <div role="grid" aria-label={fmt.monthYear.format(date)} className="flex flex-col">
        <div role="row" className="grid grid-cols-7 border-b border-line">
          {weeks[0]!.map((d) => (
            <span role="columnheader" key={d.getDay()} className="py-2 text-center text-xs font-semibold uppercase tracking-[0.06em] text-fg-muted">
              {fmt.weekday.format(d)}
            </span>
          ))}
        </div>
        {weeks.map((week) => (
          <div role="row" key={week[0]!.getTime()} className="grid grid-cols-7">
            {week.map((d) => {
              const list = occ.filter((e) => e.start < addDays(d, 1) && e.end > d);
              const out = !isSameDayMonth(d, date);
              const target = drag?.kind === "month-move" && drag.moved && drag.target && isSameDay(drag.target, d);
              return (
                <div
                  role="gridcell"
                  key={d.getTime()}
                  data-cal-day={d.getTime()}
                  className={cn("flex min-h-24 min-w-0 flex-col gap-1 border-b border-s border-line p-1 sm:min-h-28", out && "bg-sunken/50", target && "bg-[color-mix(in_oklab,var(--yay-color-primary)_10%,transparent)]")}
                  onDoubleClick={(e) => {
                    if (!e.currentTarget.contains(e.target as Node) || (e.target as HTMLElement).closest("button")) return;
                    create(startOfDay(d), addDays(d, 1), true);
                  }}
                >
                  <button
                    type="button"
                    ref={(el) => {
                      if (el) cellRefs.current.set(d.getTime(), el);
                      else cellRefs.current.delete(d.getTime());
                    }}
                    tabIndex={isSameDay(d, focusDay) ? 0 : -1}
                    aria-label={`${fmt.dayLong.format(d)}${list.length ? `, ${list.length} events` : ""}`}
                    aria-current={isToday(d) ? "date" : undefined}
                    onClick={() => {
                      setDate(d);
                      setView("day");
                    }}
                    onKeyDown={(e) => {
                      const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key as "ArrowLeft"];
                      if (k) {
                        e.preventDefault();
                        move(addDays(d, k));
                      } else if (e.key === "Home") {
                        e.preventDefault();
                        move(addDays(d, -((d.getDay() - weekStartsOn + 7) % 7)));
                      } else if (e.key === "End") {
                        e.preventDefault();
                        move(addDays(d, 6 - ((d.getDay() - weekStartsOn + 7) % 7)));
                      }
                    }}
                    className={cn(
                      "grid size-7 place-items-center self-start rounded-full text-sm font-semibold outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus",
                      out && "text-fg-muted",
                      isToday(d) && "bg-primary text-on-primary hover:bg-primary-hover",
                    )}
                  >
                    {fmt.dayNum.format(d)}
                  </button>
                  {list.slice(0, MAX).map((e) => (
                    <EventButton ctx={ctx}
                      key={e.key + d.getTime()}
                      ev={e}
                      className={cn(
                        "flex w-full min-w-0 items-center gap-1.5 rounded-[calc(6px*var(--yay-radius-scale,1))] px-1.5 py-0.5 text-start text-xs",
                        isAllDayish(e) ? cn(evSurface, "font-semibold") : "hover:bg-sunken",
                        onEventsChange && "cursor-grab",
                        drag?.kind === "month-move" && drag.key === e.key && drag.moved && "opacity-40",
                      )}
                      onPointerDown={
                        onEventsChange
                          ? (pe) => {
                              if (pe.button !== 0) return;
                              justDragged.current = false;
                              setDrag({ kind: "month-move", key: e.key, id: e.id, origStart: e.start, origEnd: e.end, x: pe.clientX, y: pe.clientY, target: null, moved: false });
                            }
                          : undefined
                      }
                    >
                      {isAllDayish(e) ? null : <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[var(--ev)]" />}
                      {isAllDayish(e) ? null : <span className="shrink-0 tabular-nums text-fg-muted">{fmt.time.format(e.start)}</span>}
                      <span className="truncate font-semibold">{e.title || L.untitled}</span>
                    </EventButton>
                  ))}
                  {list.length > MAX ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDate(d);
                        setView("day");
                      }}
                      className="self-start rounded-[calc(6px*var(--yay-radius-scale,1))] px-1.5 text-xs font-semibold text-fg-muted outline-none hover:bg-sunken hover:text-fg focus-visible:outline-2 focus-visible:outline-focus max-w-full truncate"
                    >
                      {L.more(list.length - MAX)}
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  const renderAgenda = () => {
    const withEvents = days.map((d) => ({ d, list: occ.filter((e) => e.start < addDays(d, 1) && e.end > d) })).filter((x) => x.list.length);
    if (!withEvents.length) return <p className="m-0 p-8 text-center text-fg-muted">{L.noEvents}</p>;
    return (
      <ol className="m-0 flex list-none flex-col p-0">
        {withEvents.map(({ d, list }) => (
          <li key={d.getTime()} className="grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-1 border-b border-line px-3 py-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
            <h3 className={cn("m-0 font-display text-sm font-extrabold min-w-0 wrap-anywhere", isToday(d) && "text-primary")}>{fmt.dayShort.format(d)}</h3>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {list.map((e) => (
                <li key={e.key}>
                  <EventButton ctx={ctx} ev={e} className="flex w-full items-baseline gap-3 rounded-[calc(8px*var(--yay-radius-scale,1))] px-2 py-1.5 text-start hover:bg-sunken">
                    <span aria-hidden="true" className="size-2.5 shrink-0 translate-y-[-1px] rounded-full bg-[var(--ev)]" />
                    <span className="w-32 shrink-0 text-sm tabular-nums text-fg-muted">{isAllDayish(e) ? L.allDay : `${fmt.time.format(e.start)} – ${fmt.time.format(e.end)}`}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{e.title || L.untitled}</span>
                      {e.location ? <span className="block truncate text-sm text-fg-muted">{e.location}</span> : null}
                    </span>
                  </EventButton>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    );
  }

  /* ---- shell ------------------------------------------------------------ */

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={label}
      aria-roledescription="calendar"
      data-slot="event-calendar"
      data-view={view}
      data-dragging={drag?.moved ? "" : undefined}
      onKeyDown={rootKeys}
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-card border-[length:max(1px,calc(3px*var(--yay-edge,1)))] border-edge bg-surface text-fg shadow-sticker",
        "data-dragging:select-none",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2.5">
        <button type="button" className={smallBtn} onClick={() => setDate(new Date())}>
          {L.today}
        </button>
        <div className="flex">
          <button type="button" aria-label={L.previous} className={iconBtn} onClick={() => step(-1)}>
            <Chevron dir="left" />
          </button>
          <button type="button" aria-label={L.next} className={iconBtn} onClick={() => step(1)}>
            <Chevron dir="right" />
          </button>
        </div>
        <h2 aria-live="polite" className="m-0 min-w-0 flex-1 truncate font-display text-lg font-extrabold tracking-[-0.02em]">
          {title}
        </h2>
        {views.length > 1 ? (
          <SegmentedControl
            aria-label="View"
            size="sm"
            value={view}
            onValueChange={(v) => setView(v as CalendarView)}
            options={views.map((v) => ({ value: v, label: L.views[v] }))}
          />
        ) : null}
      </div>
      {view === "month" ? renderMonthGrid() : view === "agenda" ? renderAgenda() : renderTimeGrid()}
      <span role="status" className="sr-only">
        {announce}
      </span>
    </div>
  );
};


/* ---- event button + details card (top level so React keeps them stable) ---- */

interface EventCtx {
  openKey: string | null;
  setOpenKey: (k: string | null) => void;
  justDragged: RefObject<boolean>;
  eventKeys: (e: ReactKeyboardEvent, ev: CalendarOccurrence) => void;
  whenText: (s: Date, e: Date, allDay?: boolean) => string;
  L: EventCalendarLabels;
  calName: (e: CalendarEvent) => string | undefined;
  tone: (e: CalendarEvent) => CSSProperties;
  onEventOpen?: (e: CalendarEvent) => void;
  onEventDelete?: (e: CalendarEvent) => void;
  events: CalendarEvent[];
  isAllDayish: (e: CalendarEvent) => boolean | undefined;
}

const Details = ({ ev, ctx }: { ev: CalendarOccurrence; ctx: EventCtx }) => {
const { L, whenText, calName, tone, onEventOpen, onEventDelete, setOpenKey, events, isAllDayish } = ctx;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start gap-2.5">
        <span aria-hidden="true" className="mt-1.5 size-3 shrink-0 rounded-[calc(4px*var(--yay-radius-scale,1))] bg-[var(--ev)]" style={tone(ev)} />
        <div className="min-w-0">
          <p className="m-0 font-display text-lg font-extrabold leading-snug tracking-[-0.02em]">{ev.title || L.untitled}</p>
          <p className="m-0 text-sm text-fg-muted">{whenText(ev.start, ev.end, isAllDayish(ev))}</p>
        </div>
      </div>
      {ev.location ? <p className="m-0 text-sm">📍 {ev.location}</p> : null}
      {ev.people?.length ? <p className="m-0 text-sm text-fg-muted">{ev.people.join(", ")}</p> : null}
      {ev.description ? <p className="m-0 text-sm leading-relaxed">{ev.description}</p> : null}
      {calName(ev) || ev.repeat ? (
        <p className="m-0 text-xs text-fg-muted">
          {[calName(ev), ev.repeat ? `Repeats every ${ev.repeat.every}` : null].filter(Boolean).join(" · ")}
        </p>
      ) : null}
      {onEventOpen || onEventDelete ? (
        <div className="flex gap-2 pt-1">
          {onEventOpen ? (
            <button type="button" className={smallBtn} onClick={() => { setOpenKey(null); onEventOpen(events.find((x) => x.id === ev.id) ?? ev); }}>
              {L.edit}
            </button>
          ) : null}
          {onEventDelete ? (
            <button type="button" className={cn(smallBtn, "text-danger")} onClick={() => { setOpenKey(null); onEventDelete(events.find((x) => x.id === ev.id) ?? ev); }}>
              {L.delete}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};


/** An event that opens its card on click (but not after a drag). */
const EventButton = ({ ctx, ev, className, children, onPointerDown, style }: { ctx: EventCtx; ev: CalendarOccurrence; className?: string; children: ReactNode; onPointerDown?: (e: ReactPointerEvent) => void; style?: CSSProperties }) => {
const { openKey, setOpenKey, justDragged, eventKeys, whenText, L, calName, tone, isAllDayish } = ctx;
  return (
    <Popover open={openKey === ev.key} onOpenChange={(o) => setOpenKey(o ? ev.key : null)}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-event-id={ev.id}
          aria-label={`${ev.title || L.untitled}, ${whenText(ev.start, ev.end, isAllDayish(ev))}${calName(ev) ? `, ${calName(ev)}` : ""}`}
          onPointerDown={onPointerDown}
          onClick={(e) => {
            if (justDragged.current) {
              e.preventDefault();
              justDragged.current = false;
            }
          }}
          onKeyDown={(e) => eventKeys(e, ev)}
          className={cn(
            "outline-none focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
            className,
          )}
          style={{ ...tone(ev), ...style }}
        >
          {children}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="start" style={tone(ev)}>
        <Details ev={ev} ctx={ctx} />
      </PopoverContent>
    </Popover>
  );
};

const smallBtn =
  "inline-flex min-h-8 items-center rounded-[calc(8px*var(--yay-radius-scale,1))] border border-line bg-surface px-3 text-sm font-semibold text-fg outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus py-1 max-w-full wrap-anywhere";
const iconBtn =
  "grid size-8 place-items-center rounded-full text-fg outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus";

const Chevron = ({ dir }: { dir: "left" | "right" }) => (
  <svg viewBox="0 0 24 24" className="size-[18px] rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
  </svg>
);
