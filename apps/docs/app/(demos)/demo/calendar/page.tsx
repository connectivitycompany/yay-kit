"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTrigger,
  Button,
  Calendar,
  Checkbox,
  ClientOnly,
  EventCalendar,
  Input,
  Skeleton,
  toast,
  type CalendarEvent,
  type CalendarView,
} from "@yaykit/ui";
import { appName, calendars } from "./_lib/config";
import { load, save, starterEvents } from "./_lib/data";
import { EventForm, type EventDraft } from "./_lib/event-form";

const CalendarApp = () => {
  const [events, setEvents] = useState<CalendarEvent[]>(() => load() ?? starterEvents());
  const [loaded, setLoaded] = useState(false);
  const [date, setDate] = useState(() => new Date());
  const [view, setView] = useState<CalendarView>("week");
  const [hidden, setHidden] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<EventDraft | null>(null);

  // save after the first render, so a fresh load never overwrites saved events
  useEffect(() => setLoaded(true), []);
  useEffect(() => {
    if (loaded) save(events);
  }, [events, loaded]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((e) => !hidden.includes(e.calendarId ?? "") && (!q || `${e.title} ${e.location ?? ""}`.toLowerCase().includes(q)));
  }, [events, hidden, query]);

  // the calendar edits the visible list; merge that back into everything
  const mergeVisible = (next: CalendarEvent[]) =>
    setEvents((all) => {
      const byId = new Map(next.map((e) => [e.id, e]));
      const kept = all.map((e) => byId.get(e.id) ?? e);
      const added = next.filter((e) => !all.some((a) => a.id === e.id));
      return [...kept, ...added];
    });

  const editing = draft?.id ? events.find((e) => e.id === draft.id) : undefined;
  const now = new Date();
  const upcoming = useMemo(
    () => visible.filter((e) => !e.repeat && e.end > now).sort((a, b) => a.start.getTime() - b.start.getTime()).slice(0, 4),
    [visible], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const fmtDay = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" });
  const fmtTime = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

  const startNew = () => {
    const s = new Date(date.getFullYear(), date.getMonth(), date.getDate(), Math.min(17, Math.max(8, now.getHours() + 1)));
    setDraft({ start: s, end: new Date(s.getTime() + 3_600_000), allDay: false });
  };

  const sidebar = (
    <div className="flex flex-col gap-6">
      <Button onClick={startNew} size="lg" className="w-full">
        + Create
      </Button>
      <Calendar
        value={date}
        onValueChange={(d) => d && setDate(d)}
        month={date}
        onMonthChange={setDate}
        className="w-full"
      />
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 font-display text-sm font-extrabold">My calendars</legend>
        {calendars.map((c) => (
          <label key={c.id} className="flex cursor-pointer items-center gap-3 rounded-[calc(8px*var(--yay-radius-scale,1))] px-1 py-1 hover:bg-sunken transition-colors">
            <Checkbox
              checked={!hidden.includes(c.id)}
              onCheckedChange={(v) => setHidden((h) => (v ? h.filter((x) => x !== c.id) : [...h, c.id]))}
              style={{ ["--yay-color-primary" as string]: `var(--yay-chart-${c.color})` }}
            />
            <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: `var(--yay-chart-${c.color})` }} />
            <span className="flex-1 font-semibold">{c.name}</span>
            <span className="text-xs tabular-nums text-fg-muted">{events.filter((e) => e.calendarId === c.id).length}</span>
          </label>
        ))}
      </fieldset>
      <section aria-labelledby="upcoming" className="flex flex-col gap-2">
        <h2 id="upcoming" className="m-0 font-display text-sm font-extrabold">Coming up</h2>
        {upcoming.length ? (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {upcoming.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => {
                    setDate(e.start);
                    setView("day");
                  }}
                  className="flex w-full items-start gap-2.5 rounded-[calc(8px*var(--yay-radius-scale,1))] px-1 py-1 text-start outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors"
                >
                  <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: `var(--yay-chart-${calendars.find((c) => c.id === e.calendarId)?.color ?? 2})` }} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{e.title}</span>
                    <span className="block text-xs text-fg-muted">{fmtDay.format(e.start)}{e.allDay ? "" : `, ${fmtTime.format(e.start)}`}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-sm text-fg-muted">Nothing else planned.</p>
        )}
      </section>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-fg">
      <header className="flex items-center gap-3 border-b-2 border-dashed border-line px-4 py-3 sm:px-6">
        <span aria-hidden="true" className="grid size-9 rotate-[calc(-6deg*var(--yay-tilt,1))] place-items-center rounded-[calc(11px*var(--yay-radius-scale,1))] border-[length:max(1px,calc(3px*var(--yay-edge,1)))] border-edge bg-accent font-display text-lg font-extrabold text-on-accent shadow-sticker">
          ☀
        </span>
        <h1 className="m-0 font-display text-xl font-extrabold tracking-[-0.02em]">{appName}</h1>
        <span className="flex-1" />
        <Input type="search" aria-label="Search events" placeholder="Search events" value={query} onChange={(e) => setQuery(e.target.value)} className="hidden h-10 w-56 sm:block" />
        <div className="lg:hidden">
          <BottomSheet>
            <BottomSheetTrigger asChild>
              <Button variant="paper" size="sm">Calendars</Button>
            </BottomSheetTrigger>
            <BottomSheetContent title="Calendars" snapPoints={[0.7, 0.95]}>
              {sidebar}
            </BottomSheetContent>
          </BottomSheet>
        </div>
      </header>

      <div className="grid flex-1 grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside aria-label="Calendars and mini month" className="hidden lg:block">
          {sidebar}
        </aside>
        <main className="flex min-w-0 flex-col gap-3">
          <Input type="search" aria-label="Search events" placeholder="Search events" value={query} onChange={(e) => setQuery(e.target.value)} className="sm:hidden" />
          <EventCalendar
            label={`${appName} calendar`}
            events={visible}
            onEventsChange={mergeVisible}
            calendars={calendars}
            date={date}
            onDateChange={setDate}
            view={view}
            onViewChange={setView}
            onEventCreate={(d) => setDraft({ start: d.start, end: d.end, allDay: d.allDay })}
            onEventOpen={(e) => setDraft({ id: e.id, start: e.start, end: e.end, allDay: Boolean(e.allDay) })}
            onEventDelete={(e) => {
              setEvents((all) => all.filter((x) => x.id !== e.id));
              toast(`Deleted “${e.title}”`);
            }}
          />
          <p className="m-0 text-xs text-fg-muted">Tip: drag on empty time to add an event, or press N. Focus an event and use Alt + arrows to move it.</p>
        </main>
      </div>

      <EventForm
        draft={draft}
        existing={editing}
        onClose={() => setDraft(null)}
        onDelete={(id) => {
          const e = events.find((x) => x.id === id);
          setEvents((all) => all.filter((x) => x.id !== id));
          setDraft(null);
          if (e) toast(`Deleted “${e.title}”`);
        }}
        onSave={(e) => {
          setEvents((all) => (all.some((x) => x.id === e.id) ? all.map((x) => (x.id === e.id ? e : x)) : [...all, e]));
          setDraft(null);
          toast.success(draft?.id ? "Event updated" : "Event added");
        }}
      />
    </div>
  );
};

/** Dates depend on the reader's clock and time zone, so the app renders in the browser. */
const CalendarPage = () => (
  <ClientOnly fallback={<div className="min-h-dvh bg-canvas p-6"><Skeleton className="h-[80dvh] w-full rounded-card" /></div>}>
    <CalendarApp />
  </ClientOnly>
);

export default CalendarPage;
