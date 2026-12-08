import { afterEach, describe, expect, it, vi } from "vitest";
import { calendarNames } from "./date-names";

describe("calendarNames", () => {
  afterEach(() => vi.restoreAllMocks());
  const d = new Date(2026, 10, 27);

  it("built-in Armenian names match Intl's own output", () => {
    const intl = calendarNames("hy-AM");
    vi.spyOn(Intl.DateTimeFormat, "supportedLocalesOf").mockReturnValue([]);
    const fallback = calendarNames("hy-AM");
    for (let i = 0; i < 7; i++) {
      const day = new Date(2026, 10, 22 + i);
      expect(fallback.weekdayNarrow(day)).toBe(intl.weekdayNarrow(day));
      expect(fallback.weekdayLong(day)).toBe(intl.weekdayLong(day));
    }
    for (let m = 0; m < 12; m++) {
      const day = new Date(2026, m, 3);
      expect(fallback.monthYear(day)).toBe(intl.monthYear(day));
      expect(fallback.full(day)).toBe(intl.full(day));
    }
    expect(fallback.monthYear(d)).toBe("2026 թ․ նոյեմբեր");
  });

  it("uses Intl for everything else", () => {
    expect(calendarNames("en-GB").monthYear(d)).toBe("November 2026");
  });
});
