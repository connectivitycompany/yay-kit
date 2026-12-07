/**
 * Where this app lives. On the YaYKit site it's /demo/calendar;
 * in your project change it to "" (site root) or e.g. "/calendar".
 */
export const BASE = "/demo/calendar";
export const appName = "Lemon Days";
/** Saved in the browser under this key; swap for your API. */
export const STORAGE_KEY = "lemon-days-events";

export const calendars = [
  { id: "work", name: "Work", color: 2 as const },
  { id: "home", name: "Personal", color: 5 as const },
  { id: "launch", name: "Launches", color: 1 as const },
  { id: "holidays", name: "Holidays", color: 3 as const },
];
