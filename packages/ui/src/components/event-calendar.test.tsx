import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { EventCalendar, expandEvents, layoutOverlaps, snap, type CalendarEvent } from "./event-calendar";

const mon = new Date(2026, 10, 23); // Monday 23 Nov 2026
const at = (day: number, h: number, m = 0) => new Date(2026, 10, day, h, m);

const sample: CalendarEvent[] = [
  { id: "standup", title: "Stand-up", start: at(23, 9), end: at(23, 9, 30), calendarId: "work", repeat: { every: "day", until: at(27, 23) } },
  { id: "review", title: "Design review", start: at(24, 10), end: at(24, 11), calendarId: "work", location: "Room 2" },
  { id: "lunch", title: "Lunch with Amy", start: at(24, 10, 30), end: at(24, 11, 30), calendarId: "home" },
  { id: "trip", title: "Gyumri trip", start: at(26, 0), end: at(28, 0), allDay: true, calendarId: "home" },
];
const calendars = [
  { id: "work", name: "Work", color: 1 as const },
  { id: "home", name: "Personal", color: 2 as const },
];

const Harness = (props: Partial<ComponentProps<typeof EventCalendar>>) => {
  const [events, setEvents] = useState(sample);
  return <EventCalendar events={events} onEventsChange={setEvents} calendars={calendars} defaultDate={mon} weekStartsOn={1} locale="en-US" {...props} />;
};

afterEach(() => vi.restoreAllMocks());

describe("scheduling helpers", () => {
  it("lays overlapping events side by side", () => {
    const l = layoutOverlaps([
      { key: "a", start: 0, end: 60 },
      { key: "b", start: 30, end: 90 },
      { key: "c", start: 60, end: 120 },
      { key: "d", start: 200, end: 260 },
    ]);
    expect(l).toEqual({ a: { col: 0, cols: 2 }, b: { col: 1, cols: 2 }, c: { col: 0, cols: 2 }, d: { col: 0, cols: 1 } });
  });
  it("expands repeating events inside the range, with unique keys", () => {
    const occ = expandEvents([{ id: "x", title: "Gym", start: at(2, 18), end: at(2, 19), repeat: { every: "week", until: at(20, 0) } }], at(1, 0), at(30, 0));
    expect(occ.map((o) => o.start.getDate())).toEqual([2, 9, 16]);
    expect(new Set(occ.map((o) => o.key)).size).toBe(3);
  });
  it("snaps to the slot", () => {
    expect(snap(37, 15)).toBe(30);
    expect(snap(38, 15)).toBe(45);
  });
});

describe("EventCalendar", () => {
  it("week view: named region, 7 days, events named with their time", async () => {
    const { container } = render(<Harness />);
    expect(screen.getByRole("region", { name: "Calendar" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Nov 23 – 29, 2026");
    expect(screen.getAllByRole("button", { name: /^[A-Z][a-z]+day, November \d+$/ })).toHaveLength(7);
    expect(screen.getByRole("button", { name: /Design review, Tue, Nov 24, 10:00\s?–\s?11:00\s?AM, Work/ })).toBeInTheDocument();
    // the daily stand-up repeats Mon–Fri
    expect(screen.getAllByRole("button", { name: /^Stand-up/ })).toHaveLength(5);
    // all-day trip sits in the all-day row on both days
    expect(screen.getAllByRole("button", { name: /Gyumri trip/ })).toHaveLength(2);
    await expectNoA11yViolations(container);
  });

  it("opens an event card with details and actions", async () => {
    const user = userEvent.setup();
    const onEventOpen = vi.fn();
    render(<Harness onEventOpen={onEventOpen} onEventDelete={() => {}} />);
    await user.click(screen.getByRole("button", { name: /Design review/ }));
    const card = await screen.findByRole("dialog");
    expect(within(card).getByText("📍 Room 2")).toBeInTheDocument();
    await user.click(within(card).getByRole("button", { name: "Edit" }));
    expect(onEventOpen).toHaveBeenCalledWith(expect.objectContaining({ id: "review" }));
    // pressing inside the card must not start "create an event" on the grid behind it
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("moves and resizes with the keyboard, and says what happened", async () => {
    const user = userEvent.setup();
    const changes: CalendarEvent[][] = [];
    const Spy = () => {
      const [events, setEvents] = useState(sample);
      return <EventCalendar events={events} onEventsChange={(e) => { changes.push(e); setEvents(e); }} calendars={calendars} defaultDate={mon} weekStartsOn={1} locale="en-US" slotMinutes={15} />;
    };
    render(<Spy />);
    screen.getByRole("button", { name: /Design review/ }).focus();
    await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
    const moved = changes.at(-1)!.find((e) => e.id === "review")!;
    expect(moved.start).toEqual(at(24, 10, 15));
    expect(moved.end).toEqual(at(24, 11, 15));
    expect(screen.getByRole("status")).toHaveTextContent(/Design review moved to Tue, Nov 24, 10:15/);
    await user.keyboard("{Alt>}{Shift>}{ArrowDown}{/Shift}{/Alt}");
    expect(changes.at(-1)!.find((e) => e.id === "review")!.end).toEqual(at(24, 11, 30));
    await user.keyboard("{Alt>}{ArrowRight}{/Alt}");
    expect(changes.at(-1)!.find((e) => e.id === "review")!.start).toEqual(at(25, 10, 15));
  });

  it("drags an event to a new time, and drags on empty time to create one", () => {
    // jsdom has no layout: give the time grid a size (7 columns × 100px, 48px per hour)
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 700, height: 1152, right: 700, bottom: 1152, x: 0, y: 0, toJSON() {} } as DOMRect);
    const changes: CalendarEvent[][] = [];
    const onEventCreate = vi.fn();
    const Spy = () => {
      const [events, setEvents] = useState(sample);
      return <EventCalendar events={events} onEventsChange={(e) => { changes.push(e); setEvents(e); }} onEventCreate={onEventCreate} calendars={calendars} defaultDate={mon} weekStartsOn={1} locale="en-US" />;
    };
    render(<Spy />);
    const ev = screen.getByRole("button", { name: /Design review/ });
    const fire = (el: EventTarget, type: string, x: number, y: number) => act(() => void el.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0 })));
    fire(ev, "pointerdown", 150, 480);
    fire(window, "pointermove", 150, 528); // +48px = +1 hour
    fire(window, "pointerup", 150, 528);
    const moved = changes.at(-1)!.find((e) => e.id === "review")!;
    expect(moved.start).toEqual(at(24, 11));

    // empty Wednesday column, 14:00 → 15:30
    const grid = document.querySelector<HTMLElement>("[data-slot=event-calendar] .touch-pan-y")!;
    fire(grid, "pointerdown", 250, 14 * 48 + 2);
    fire(window, "pointermove", 250, 15.5 * 48);
    fire(window, "pointerup", 250, 15.5 * 48);
    expect(onEventCreate).toHaveBeenCalledWith({ start: at(25, 14), end: at(25, 15, 30), allDay: false });
  });

  it("month view: a grid you walk with arrows, with +N more", async () => {
    const user = userEvent.setup();
    const busy: CalendarEvent[] = [0, 1, 2, 3, 4].map((i) => ({ id: `b${i}`, title: `Call ${i}`, start: at(10, 9 + i), end: at(10, 10 + i) }));
    const { container } = render(<EventCalendar events={busy} defaultView="month" defaultDate={mon} weekStartsOn={1} locale="en-US" />);
    expect(screen.getByRole("grid", { name: "November 2026" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "+2 more" })).toBeInTheDocument();
    const d23 = screen.getByRole("button", { name: "Monday, November 23" });
    d23.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Tuesday, November 24" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "Tuesday, December 1" })).toHaveFocus();
    await expectNoA11yViolations(container);
  });

  it("agenda lists only days with events; switching views works", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("radio", { name: "Agenda" }));
    expect(screen.getByRole("heading", { level: 3, name: "Tue, Nov 24" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 3, name: "Sun, Nov 29" })).toBeNull();
    await user.click(screen.getByRole("radio", { name: "Day" }));
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Monday, November 23");
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Tuesday, November 24");
  });
});
