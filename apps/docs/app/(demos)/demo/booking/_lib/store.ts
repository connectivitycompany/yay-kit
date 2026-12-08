/**
 * Bookings and opening hours, saved in the browser so the booking page and
 * the owner page share them. Swap these four functions for your API.
 */
import type { WeeklyHours } from "@yaykit/ui";

export interface Booking {
  id: string;
  serviceId: string;
  start: Date;
  end: Date;
  name: string;
  email: string;
  notes?: string;
}

const BOOKINGS = "lemon-studio-bookings";
const HOURS = "lemon-studio-hours";

export const defaultHours: WeeklyHours = {
  1: [["09:00", "12:30"], ["14:00", "17:00"]],
  2: [["09:00", "12:30"], ["14:00", "17:00"]],
  3: [["10:00", "16:00"]],
  4: [["09:00", "12:30"], ["14:00", "17:00"]],
  5: [["09:00", "13:00"]],
};

const seed = (): Booking[] => {
  const t = new Date();
  const d = (days: number, h: number, m = 0) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + days, h, m);
  return [
    { id: "b1", serviceId: "consult", start: d(1, 10), end: d(1, 10, 30), name: "Sam Lee", email: "sam@example.com", notes: "Holographic cat stickers for a café." },
    { id: "b2", serviceId: "review", start: d(1, 14), end: d(1, 15), name: "Mia Chen", email: "mia@example.com" },
    { id: "b3", serviceId: "visit", start: d(2, 11), end: d(2, 11, 45), name: "Kenji Park", email: "kenji@example.com" },
    { id: "b4", serviceId: "consult", start: d(4, 9, 30), end: d(4, 10), name: "Nora Stone", email: "nora@example.com" },
  ];
};

export const loadBookings = (): Booking[] => {
  try {
    const raw = localStorage.getItem(BOOKINGS);
    if (!raw) return seed();
    return (JSON.parse(raw) as (Omit<Booking, "start" | "end"> & { start: string; end: string })[]).map((b) => ({ ...b, start: new Date(b.start), end: new Date(b.end) }));
  } catch {
    return seed();
  }
};
export const saveBookings = (b: Booking[]) => {
  try {
    localStorage.setItem(BOOKINGS, JSON.stringify(b));
  } catch {
    /* blocked — this visit only */
  }
};
export const loadHours = (): WeeklyHours => {
  try {
    const raw = localStorage.getItem(HOURS);
    return raw ? (JSON.parse(raw) as WeeklyHours) : defaultHours;
  } catch {
    return defaultHours;
  }
};
export const saveHours = (h: WeeklyHours) => {
  try {
    localStorage.setItem(HOURS, JSON.stringify(h));
  } catch {
    /* blocked — this visit only */
  }
};
