/**
 * Tiny local-date helpers (no dependency). All dates are treated as calendar
 * days in the user's time zone — the time part is ignored.
 */

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export const addMonths = (d: Date, n: number) => {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), lastDay));
};

export const isSameDay = (a?: Date | null, b?: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export const isSameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

/** -1, 0 or 1 comparing calendar days only. */
export const compareDay = (a: Date, b: Date) => Math.sign(startOfDay(a).getTime() - startOfDay(b).getTime());

export const daysInMonth = (year: number, monthIndex: number) => new Date(year, monthIndex + 1, 0).getDate();

/** First day of the week for a locale (0 = Sunday … 6 = Saturday). */
export const weekStartFor = (locale?: string): number => {
  try {
    const loc = new Intl.Locale(locale ?? navigatorLocale()) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info) return info.firstDay % 7; // Intl uses 1 = Monday … 7 = Sunday
  } catch {
    /* unsupported → fall through */
  }
  return 1;
};

export const navigatorLocale = () => typeof navigator !== "undefined" ? navigator.language : "en-GB";

/** 6 rows × 7 days covering the month, starting on the locale's first weekday. */
export const monthGrid = (month: Date, weekStartsOn: number): Date[][] => {
  const first = startOfMonth(month);
  const offset = (first.getDay() - weekStartsOn + 7) % 7;
  const start = addDays(first, -offset);
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
};

export const clampDay = (d: Date, min?: Date | null, max?: Date | null) => {
  if (min && compareDay(d, min) < 0) return startOfDay(min);
  if (max && compareDay(d, max) > 0) return startOfDay(max);
  return d;
};
