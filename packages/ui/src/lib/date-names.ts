/**
 * Month and weekday names for the calendar. Uses Intl when the browser has the
 * locale's data; some builds (desktop Chrome, for one) leave out smaller
 * languages and quietly fall back to English, so those get names from here.
 * The strings match CLDR, so server and browser render the same text.
 */

interface Names {
  months: string[];
  monthsOf: string[];
  weekdays: string[];
  weekdaysNarrow: string[];
  monthYear: (month: string, year: number) => string;
  full: (weekday: string, day: number, monthOf: string, year: number) => string;
}

const FALLBACK: Record<string, Names> = {
  hy: {
    months: ["հունվար", "փետրվար", "մարտ", "ապրիլ", "մայիս", "հունիս", "հուլիս", "օգոստոս", "սեպտեմբեր", "հոկտեմբեր", "նոյեմբեր", "դեկտեմբեր"],
    monthsOf: ["հունվարի", "փետրվարի", "մարտի", "ապրիլի", "մայիսի", "հունիսի", "հուլիսի", "օգոստոսի", "սեպտեմբերի", "հոկտեմբերի", "նոյեմբերի", "դեկտեմբերի"],
    weekdays: ["կիրակի", "երկուշաբթի", "երեքշաբթի", "չորեքշաբթի", "հինգշաբթի", "ուրբաթ", "շաբաթ"],
    weekdaysNarrow: ["Կ", "Ե", "Ե", "Չ", "Հ", "Ո", "Շ"],
    monthYear: (month, year) => `${year} թ\u2024 ${month}`,
    full: (weekday, day, monthOf, year) => `${year} թ. ${monthOf} ${day}, ${weekday}`,
  },
};

export interface CalendarNames {
  monthYear: (date: Date) => string;
  weekdayNarrow: (date: Date) => string;
  weekdayLong: (date: Date) => string;
  full: (date: Date) => string;
}

const hasIntlData = (locale: string) => {
  try {
    return Intl.DateTimeFormat.supportedLocalesOf([locale]).length > 0;
  } catch {
    return false;
  }
};

export const calendarNames = (locale: string): CalendarNames => {
  const fallback = FALLBACK[locale.toLowerCase().split(/[-_]/)[0]!];
  if (fallback && !hasIntlData(locale)) {
    return {
      monthYear: (d) => fallback.monthYear(fallback.months[d.getMonth()]!, d.getFullYear()),
      weekdayNarrow: (d) => fallback.weekdaysNarrow[d.getDay()]!,
      weekdayLong: (d) => fallback.weekdays[d.getDay()]!,
      full: (d) => fallback.full(fallback.weekdays[d.getDay()]!, d.getDate(), fallback.monthsOf[d.getMonth()]!, d.getFullYear()),
    };
  }
  const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options);
  const monthYear = fmt({ month: "long", year: "numeric" });
  const narrow = fmt({ weekday: "narrow" });
  const long = fmt({ weekday: "long" });
  const full = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return {
    monthYear: (d) => monthYear.format(d),
    weekdayNarrow: (d) => narrow.format(d),
    weekdayLong: (d) => long.format(d),
    full: (d) => full.format(d),
  };
};
