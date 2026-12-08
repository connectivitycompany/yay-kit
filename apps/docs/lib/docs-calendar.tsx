"use client";

import { useState } from "react";
import { ClientOnly, EventCalendar, Skeleton, type CalendarEvent, type CalendarView } from "@yaykit/ui";
import { sampleCalendars, sampleEvents } from "./calendar-sample";
import type { ComponentDoc } from "./doc-types";

/** Calendars are built in the browser so "today" is the reader's today. */
export const EditableCalendar = ({ view = "week", views }: { view?: CalendarView; views?: CalendarView[] }) => {
  const [events, setEvents] = useState<CalendarEvent[]>(() => sampleEvents());
  return (
    <EventCalendar
      className="w-full"
      events={events}
      onEventsChange={setEvents}
      onEventDelete={(e) => setEvents((xs) => xs.filter((x) => x.id !== e.id))}
      calendars={sampleCalendars}
      defaultView={view}
      views={views}
    />
  );
};

const loading = <Skeleton className="h-[560px] w-full rounded-card" />;

export const calendarDocs: Record<string, ComponentDoc> = {
  "event-calendar": {
    importLine: `import { EventCalendar, type CalendarEvent } from "@yaykit/ui";`,
    sections: [
      {
        id: "week",
        title: "Your week",
        description: "Drag on empty time to add an event, drag one to move it, drag its bottom edge to make it longer. Click an event for details.",
        code: `const [events, setEvents] = useState<CalendarEvent[]>(myEvents);

<EventCalendar
  events={events}
  onEventsChange={setEvents}
  onEventDelete={(e) => setEvents((xs) => xs.filter((x) => x.id !== e.id))}
  calendars={[{ id: "work", name: "Work", color: 2 }, { id: "home", name: "Personal", color: 5 }]}
/>`,
        render: () => <ClientOnly fallback={loading}><EditableCalendar /></ClientOnly>,
        align: "start",
      },
      {
        id: "month",
        title: "Month",
        description: "Busy days show “+N more”. Drag an event to another day. Arrow keys walk the days; Enter opens a day.",
        code: `<EventCalendar defaultView="month" events={events} onEventsChange={setEvents} />`,
        render: () => <ClientOnly fallback={loading}><EditableCalendar view="month" /></ClientOnly>,
        align: "start",
      },
      {
        id: "agenda",
        title: "Agenda only",
        description: "Pick which views people can switch between.",
        code: `<EventCalendar defaultView="agenda" views={["agenda", "day"]} events={events} />`,
        render: () => <ClientOnly fallback={loading}><EditableCalendar view="agenda" views={["agenda", "day"]} /></ClientOnly>,
        align: "start",
      },
    ],
    a11y: [
      "A named region; the title (“Nov 23 – 29, 2026”) is announced when you move between weeks.",
      "Every event is a button named with its title, day, time and calendar; Enter opens its card.",
      "Dragging is never needed: focus an event and press Alt + arrows to move it (↑↓ by a slot, ←→ by a day), Alt + Shift + ↑↓ to change its length, Delete to remove it. Each change is announced.",
      "Press N anywhere in the calendar to add an event. The month view is a grid you walk with the arrow keys.",
      "Colours come from the colour-blind-safe chart palette, and every event also shows its calendar's name.",
      "Phones get a 3-day week; swipe the day header to move on.",
    ],
    props: [
      { name: "events / onEventsChange", type: "CalendarEvent[]", description: "Your events; called with the whole list after a drag or keyboard move." },
      { name: "calendars", type: "{ id; name; color? 1–5 }[]", description: "Groups events and sets their colour." },
      { name: "view / defaultView / onViewChange", type: `"month" | "week" | "day" | "agenda"`, default: `"week"`, description: "Which view shows." },
      { name: "date / defaultDate / onDateChange", type: "Date", description: "The day the view is built around." },
      { name: "onEventCreate", type: "({ start, end, allDay }) => void", description: "Open your own form; without it an untitled event is added." },
      { name: "onEventOpen / onEventDelete", type: "(event) => void", description: "Adds Edit / Delete to the event card." },
      { name: "views", type: "CalendarView[]", description: "Which views the switcher offers." },
      { name: "slotMinutes / hourHeight / scrollToHour", type: "number", default: "15 / 48 / 8", description: "Snapping, zoom and starting scroll." },
      { name: "weekStartsOn / locale", type: "number / string", description: "Default to the reader's language." },
      { name: "labels", type: "Partial<EventCalendarLabels>", description: "Translate every word." },
    ],
  },
};
