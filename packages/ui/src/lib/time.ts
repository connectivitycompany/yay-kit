const DAY = 86_400_000;

/** What's left until a moment, split up for a countdown. All zero, and `past` is true, once it's gone. */
export const timeUntil = (when: Date, now = new Date()) => {
  const left = Math.max(0, when.getTime() - now.getTime());
  return { days: Math.floor(left / DAY), hours: Math.floor(left / 3_600_000) % 24, minutes: Math.floor(left / 60_000) % 60, seconds: Math.floor(left / 1000) % 60, past: left === 0 };
};

/** "morning", "afternoon", "evening" or "night", for a friendly hello. */
export const partOfDay = (now = new Date()) => {
  const hour = now.getHours();
  return hour < 5 || hour >= 22 ? "night" : hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
};

const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Working days after `from`, up to and including `to`. Holidays are written like "2027-01-01"; 0 is Sunday. */
export const businessDaysBetween = (from: Date, to: Date, { workdays = [1, 2, 3, 4, 5], holidays = [] }: { workdays?: number[]; holidays?: string[] } = {}) => {
  let count = 0;
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  for (let day = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1); day <= end; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1))
    if (workdays.includes(day.getDay()) && !holidays.includes(dayKey(day))) count += 1;
  return count;
};

/** A time zone as people say it: "Central European Standard Time", or "GMT+1" when it's short. */
export const timeZoneName = (zone: string, { locale = "en", style = "long", at = new Date() }: { locale?: string; style?: "long" | "short" | "longGeneric" | "shortOffset"; at?: Date } = {}) =>
  new Intl.DateTimeFormat(locale, { timeZone: zone, timeZoneName: style }).formatToParts(at).find(({ type }) => type === "timeZoneName")?.value ?? zone;
