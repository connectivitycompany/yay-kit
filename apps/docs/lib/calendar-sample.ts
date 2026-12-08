import type { CalendarEvent } from "@yaykit/ui";

/**
 * Sample events placed around `today` (a couple of days back, a few ahead), so
 * whichever day your week starts on, the current week is never empty.
 */
export const sampleEvents = (today = new Date()): CalendarEvent[] => {
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2);
  const at = (dayOffset: number, h: number, m = 0) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + dayOffset, h, m);
  return [
    { id: "standup", title: "Team stand-up", start: at(0, 9, 30), end: at(0, 9, 45), calendarId: "work", repeat: { every: "day", until: at(4, 23) }, location: "Video call" },
    { id: "review", title: "Design review", start: at(1, 11), end: at(1, 12), calendarId: "work", location: "Room 2", people: ["Gor M.", "Sam L.", "Mia C."], description: "Walk through the new checkout screens." },
    { id: "lunch", title: "Lunch with Gor", start: at(1, 11, 30), end: at(1, 12, 30), calendarId: "home", location: "Lavash bakery" },
    { id: "focus", title: "Focus time", start: at(2, 14), end: at(2, 16, 30), calendarId: "work" },
    { id: "dentist", title: "Dentist", start: at(3, 8), end: at(3, 8, 45), calendarId: "home", location: "Smile clinic" },
    { id: "launch", title: "Winter drop goes live", start: at(3, 15), end: at(3, 16), calendarId: "launch" },
    { id: "yoga", title: "Yoga", start: at(0, 18, 30), end: at(0, 19, 30), calendarId: "home", repeat: { every: "week" } },
    { id: "trip", title: "Gyumri trip", start: at(4, 0), end: at(6, 0), allDay: true, calendarId: "home" },
    { id: "retro", title: "Sprint retro", start: at(4, 16), end: at(4, 17), calendarId: "work" },
    { id: "payday", title: "Payday", start: at(9, 0), end: at(10, 0), allDay: true, calendarId: "home" },
  ];
};

export const sampleCalendars = [
  { id: "work", name: "Work", color: 2 as const },
  { id: "home", name: "Personal", color: 5 as const },
  { id: "launch", name: "Launches", color: 1 as const },
];
