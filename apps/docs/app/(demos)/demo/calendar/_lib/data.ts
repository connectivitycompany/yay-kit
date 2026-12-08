/** Sample events around today, and saving to the browser. Swap for your API. */
import type { CalendarEvent } from "@yaykit/ui";
import { STORAGE_KEY } from "./config";

export const starterEvents = (today = new Date()): CalendarEvent[] => {
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2);
  const at = (d: number, h: number, m = 0) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + d, h, m);
  return [
    { id: "standup", title: "Team stand-up", start: at(0, 9, 30), end: at(0, 9, 45), calendarId: "work", repeat: { every: "day", until: at(6, 23) }, location: "Video call" },
    { id: "review", title: "Design review", start: at(1, 11), end: at(1, 12), calendarId: "work", location: "Room 2", people: ["Gor M.", "Sam L.", "Mia C."], description: "Walk through the new checkout screens." },
    { id: "lunch", title: "Lunch with Gor", start: at(1, 12, 30), end: at(1, 13, 30), calendarId: "home", location: "Lavash bakery" },
    { id: "focus", title: "Focus time", start: at(2, 14), end: at(2, 16, 30), calendarId: "work" },
    { id: "print", title: "Print run: winter packs", start: at(2, 14, 30), end: at(2, 15, 30), calendarId: "launch", location: "Studio" },
    { id: "dentist", title: "Dentist", start: at(3, 8), end: at(3, 8, 45), calendarId: "home", location: "Smile clinic" },
    { id: "launch", title: "Winter drop goes live", start: at(3, 15), end: at(3, 16), calendarId: "launch", description: "Shop page, newsletter and socials at 15:00." },
    { id: "yoga", title: "Yoga", start: at(0, 18, 30), end: at(0, 19, 30), calendarId: "home", repeat: { every: "week" } },
    { id: "trip", title: "Gyumri trip", start: at(4, 0), end: at(6, 0), allDay: true, calendarId: "home" },
    { id: "retro", title: "Sprint retro", start: at(4, 16), end: at(4, 17), calendarId: "work" },
    { id: "holiday", title: "Public holiday", start: at(9, 0), end: at(10, 0), allDay: true, calendarId: "holidays" },
  ];
};

type Stored = Omit<CalendarEvent, "start" | "end" | "repeat"> & { start: string; end: string; repeat?: { every: "day" | "week" | "month"; until?: string } };

export const load = (): CalendarEvent[] | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return (JSON.parse(raw) as Stored[]).map((e) => ({
      ...e,
      start: new Date(e.start),
      end: new Date(e.end),
      repeat: e.repeat ? { every: e.repeat.every, until: e.repeat.until ? new Date(e.repeat.until) : undefined } : undefined,
    }));
  } catch {
    return null;
  }
};

export const save = (events: CalendarEvent[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  } catch {
    /* storage full or blocked — changes last for this visit only */
  }
};
