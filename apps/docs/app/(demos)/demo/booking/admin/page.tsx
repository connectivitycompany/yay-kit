"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  ClientOnly,
  ClipboardInput,
  EventCalendar,
  Skeleton,
  Switch,
  TimePicker,
  toast,
  type CalendarEvent,
  type WeeklyHours,
} from "@yaykit/ui";
import { BASE, business, serviceColor, services } from "../_lib/config";
import { defaultHours, loadBookings, loadHours, saveBookings, saveHours, type Booking } from "../_lib/store";

const DAYS: [number, string][] = [[1, "Monday"], [2, "Tuesday"], [3, "Wednesday"], [4, "Thursday"], [5, "Friday"], [6, "Saturday"], [0, "Sunday"]];

function HoursEditor({ hours, onChange }: { hours: WeeklyHours; onChange: (h: WeeklyHours) => void }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {DAYS.map(([d, name]) => {
        const ranges = hours[d as 0] ?? [];
        const open = ranges.length > 0;
        const first = ranges[0] ?? ["09:00", "17:00"];
        const set = (r: [string, string][]) => onChange({ ...hours, [d]: r });
        return (
          <li key={d} className="flex flex-wrap items-center gap-3">
            <label className="flex w-36 items-center gap-3 font-semibold">
              <Switch checked={open} onCheckedChange={(v) => set(v ? [["09:00", "17:00"]] : [])} />
              {name}
            </label>
            {open ? (
              <span className="flex flex-wrap items-center gap-2 text-sm">
                <TimePicker aria-label={`${name} opens`} value={first[0]} minuteStep={15} onValueChange={(v) => v && set([[v, first[1]], ...ranges.slice(1)])} />
                <span aria-hidden="true">–</span>
                <TimePicker aria-label={`${name} closes`} value={first[1]} minuteStep={15} onValueChange={(v) => v && set([[first[0], v], ...ranges.slice(1)])} />
                {ranges.length > 1 ? <span className="text-fg-muted">+ {ranges.length - 1} more</span> : null}
              </span>
            ) : (
              <span className="text-sm text-fg-muted">Closed</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Admin() {
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings());
  const [hours, setHours] = useState<WeeklyHours>(() => loadHours());
  useEffect(() => saveBookings(bookings), [bookings]);
  useEffect(() => saveHours(hours), [hours]);

  const events: CalendarEvent[] = useMemo(
    () =>
      bookings.map((b) => ({
        id: b.id,
        title: `${services.find((s) => s.id === b.serviceId)?.name ?? "Booking"} · ${b.name}`,
        start: b.start,
        end: b.end,
        calendarId: b.serviceId,
        people: [`${b.name} <${b.email}>`],
        description: b.notes,
      })),
    [bookings],
  );
  const upcoming = bookings.filter((b) => b.end > new Date()).sort((a, b) => a.start.getTime() - b.start.getTime());
  const fmt = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const link = typeof window !== "undefined" ? `${window.location.origin}${BASE}` : BASE;

  const cancel = (id: string) => {
    const b = bookings.find((x) => x.id === id);
    setBookings((all) => all.filter((x) => x.id !== id));
    if (b) toast(`Cancelled ${b.name}'s booking`, { description: "In a real app this would email them." });
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="m-0 text-sm font-semibold text-fg-muted">{business.name}</p>
          <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Bookings</h1>
        </div>
        <Link href={BASE} className="text-sm font-semibold underline decoration-primary decoration-2 underline-offset-4">← Booking page</Link>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <EventCalendar
          label="Bookings calendar"
          events={events}
          calendars={services.map((s) => ({ id: s.id, name: s.name, color: serviceColor[s.id] }))}
          onEventsChange={(next) =>
            setBookings((all) => all.map((b) => {
              const e = next.find((x) => x.id === b.id);
              return e ? { ...b, start: e.start, end: e.end } : b;
            }))
          }
          onEventDelete={(e) => cancel(e.id)}
          scrollToHour={9}
        />
        <div className="flex flex-col gap-6">
          <Card className="p-5">
            <CardHeader>
              <CardTitle>Share your booking page</CardTitle>
              <CardDescription>Send this link, or put it on your site.</CardDescription>
            </CardHeader>
            <ClipboardInput value={link} label="Booking page link" />
          </Card>
          <Card className="p-5">
            <CardHeader>
              <CardTitle>Coming up</CardTitle>
              <CardDescription>{upcoming.length} booked</CardDescription>
            </CardHeader>
            <ul className="m-0 flex list-none flex-col p-0">
              {upcoming.slice(0, 6).map((b) => (
                <li key={b.id} className="flex items-center gap-3 border-b-2 border-dashed border-line py-2.5 last:border-0">
                  <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ background: `var(--yay-chart-${serviceColor[b.serviceId] ?? 2})` }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{b.name}</span>
                    <span className="block text-xs text-fg-muted">{services.find((s) => s.id === b.serviceId)?.name} · {fmt.format(b.start)}</span>
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => cancel(b.id)} aria-label={`Cancel ${b.name}'s booking`}>Cancel</Button>
                </li>
              ))}
              {!upcoming.length ? <li className="py-3 text-sm text-fg-muted">No bookings yet. Share your link!</li> : null}
            </ul>
          </Card>
        </div>
      </div>

      <Card className="p-5">
        <CardHeader>
          <CardTitle>Opening hours</CardTitle>
          <CardDescription>The booking page only offers times inside these hours, never over a booking.</CardDescription>
        </CardHeader>
        <HoursEditor hours={hours} onChange={setHours} />
        <Button variant="ghost" size="sm" className="mt-4 self-start" onClick={() => setHours(defaultHours)}>Reset to default hours</Button>
      </Card>
    </main>
  );
}

export default function AdminPage() {
  return (
    <ClientOnly fallback={<div className="mx-auto max-w-6xl p-8"><Skeleton className="h-[640px] w-full rounded-card" /></div>}>
      <Admin />
    </ClientOnly>
  );
}
