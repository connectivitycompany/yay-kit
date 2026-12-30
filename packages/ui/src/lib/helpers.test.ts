import { describe, expect, it, vi } from "vitest";
import * as kit from "../index";
import {
  animateNumber, businessDaysBetween, colorFromText, contrastRatio, discountPercent, focusFirstError, formatPrice, highlightParts, initials, isExpiryValid, isIban, isUsername,
  mixColors, parseMoney, partOfDay, formatPriceRange, readingTime, splitTip, timeUntil, timeZoneName, truncateMiddle,
} from "../index";

const at = (y: number, m: number, d: number, h = 0, min = 0) => new Date(y, m - 1, d, h, min);

describe("time", () => {
  it("splits up what's left", () => {
    expect(timeUntil(at(2027, 1, 3, 5, 7), at(2027, 1, 1, 3, 2))).toEqual({ days: 2, hours: 2, minutes: 5, seconds: 0, past: false });
    expect(timeUntil(at(2026, 1, 1), at(2027, 1, 1))).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, past: true });
  });
  it("names the part of the day", () => {
    expect([4, 5, 11, 12, 17, 18, 21, 22].map((h) => partOfDay(at(2027, 1, 1, h)))).toEqual(["night", "morning", "morning", "afternoon", "afternoon", "evening", "evening", "night"]);
  });
  it("counts working days", () => {
    // Friday to the next Friday
    expect(businessDaysBetween(at(2027, 1, 1), at(2027, 1, 8))).toBe(5);
    expect(businessDaysBetween(at(2027, 1, 1), at(2027, 1, 8), { holidays: ["2027-01-06"] })).toBe(4);
    expect(businessDaysBetween(at(2027, 1, 8), at(2027, 1, 1))).toBe(0);
  });
  it("names a time zone", () => {
    expect(timeZoneName("Europe/Paris", { at: at(2027, 1, 1) })).toBe("Central European Standard Time");
    expect(timeZoneName("Asia/Tokyo", { style: "shortOffset" })).toBe("GMT+9");
  });
});

describe("forms", () => {
  it("checks an IBAN", () => {
    expect(isIban("GB82 WEST 1234 5698 7654 32")).toBe(true);
    expect(isIban("de89370400440532013000")).toBe(true);
    expect(isIban("GB82 WEST 1234 5698 7654 33")).toBe(false);
    expect(isIban("hello")).toBe(false);
  });
  it("checks a card's date", () => {
    const now = at(2027, 3, 15);
    expect(["03/27", "3/27", "0427", "12 / 2028"].map((t) => isExpiryValid(t, now))).toEqual([true, true, true, true]);
    expect(["02/27", "13/27", "00/28", "03/99", "", "ab"].map((t) => isExpiryValid(t, now))).toEqual(Array(6).fill(false));
  });
  it("checks a username", () => {
    expect(["nora", "nora.l", "n0-ra_1"].map((t) => isUsername(t))).toEqual([true, true, true]);
    expect(["no", ".nora", "nora.", "no..ra", "no ra", "a".repeat(21)].map((t) => isUsername(t))).toEqual(Array(6).fill(false));
  });
  it("goes to the first mistake", () => {
    document.body.innerHTML = `<form><input id="a" value="ok"><input id="b" aria-invalid="true"><input id="c" aria-invalid="true"></form>`;
    expect(focusFirstError(document.querySelector("form")!)?.id).toBe("b");
    expect(document.activeElement?.id).toBe("b");
    document.body.innerHTML = `<form><input value="ok"></form>`;
    expect(focusFirstError(document.querySelector("form")!)).toBeNull();
  });
});

describe("money", () => {
  it("writes prices", () => {
    expect(formatPrice(12, "USD", { locale: "en-US" })).toBe("$12.00");
    expect(formatPrice(12, "USD", { locale: "en-US", short: true })).toBe("$12");
    expect(formatPrice(12.5, "USD", { locale: "en-US", short: true })).toBe("$12.50");
    expect(formatPriceRange([30, 12, 18], "USD", { locale: "en-US", short: true })).toBe("$12 – $30");
    expect(formatPriceRange([12, 12], "USD", { locale: "en-US" })).toBe("$12.00");
    expect(formatPriceRange([])).toBe("");
  });
  it("reads prices", () => {
    expect(parseMoney("$1,234.50", "en-US")).toBe(1234.5);
    expect(parseMoney("1.234,50 €", "de-DE")).toBe(1234.5);
    expect(parseMoney("-5", "en-US")).toBe(-5);
    expect(parseMoney("1.2.3", "en-US")).toBeNull();
    expect(parseMoney("free", "en-US")).toBeNull();
  });
  it("never promises too big a discount", () => {
    expect(discountPercent(100, 80)).toBe(20);
    expect(discountPercent(29.99, 20)).toBe(33);
    expect(discountPercent(80, 100)).toBe(0);
    expect(discountPercent(0, 0)).toBe(0);
  });
  it("splits a bill to the cent", () => {
    const { tip, total, shares } = splitTip(100, { tip: 0, people: 3 });
    expect([tip, total, shares]).toEqual([0, 100, [33.34, 33.33, 33.33]]);
    const tipped = splitTip(64.35, { tip: 0.18, people: 4 });
    expect(tipped.total).toBe(75.93);
    expect(Math.round(tipped.shares.reduce((a, b) => a + b, 0) * 100)).toBe(7593);
  });
});

describe("colour", () => {
  it("mixes", () => {
    expect(mixColors("#ff0000", "#0000ff", 0)).toBe("#ff0000");
    expect(mixColors("#ff0000", "#0000ff", 1)).toBe("#0000ff");
    expect(mixColors("#000000", "#ffffff")).toMatch(/^#(\w\w)\1\1$/);
  });
  it("gives a text its own readable colour", () => {
    const names = ["Nora", "Tomas", "Aiko", "Priya", "", "a".repeat(50)];
    expect(colorFromText("Nora")).toBe(colorFromText("Nora"));
    expect(new Set(names.map(colorFromText)).size).toBe(names.length);
    for (let i = 0; i < 400; i++) expect(contrastRatio(colorFromText(`person ${i}`), "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });
});

describe("text", () => {
  it("takes initials", () => {
    expect(["Nora Lindqvist", "Aiko", "ana maria de souza", "  ", "émile zola"].map(initials)).toEqual(["NL", "A", "AS", "", "ÉZ"]);
  });
  it("shortens the middle", () => {
    expect(truncateMiddle("holiday-photos-lisbon-2027.zip", 16)).toBe("holiday-…027.zip");
    expect([...truncateMiddle("x".repeat(99), 16)]).toHaveLength(16);
    expect(truncateMiddle("short.zip", 16)).toBe("short.zip");
    expect(truncateMiddle("abcdef", 2)).toBe("a…");
  });
  it("counts reading time", () => {
    expect(readingTime("")).toBe(1);
    expect(readingTime("word ".repeat(660))).toBe(3);
    expect(readingTime("word ".repeat(661))).toBe(4);
  });
  it("finds the parts to mark", () => {
    expect(highlightParts("Date Picker", "pick")).toEqual([{ text: "Date ", match: false }, { text: "Pick", match: true }, { text: "er", match: false }]);
    expect(highlightParts("a+b (c)", "+ (")).toEqual([{ text: "a", match: false }, { text: "+", match: true }, { text: "b ", match: false }, { text: "(", match: true }, { text: "c)", match: false }]);
    expect(highlightParts("same", " ")).toEqual([{ text: "same", match: false }]);
    expect(highlightParts("notebook", "note notebook")).toEqual([{ text: "notebook", match: true }]);
  });
});

describe("animateNumber", () => {
  it("ends on the exact number", async () => {
    const seen: number[] = [];
    animateNumber(0, 10, (n) => seen.push(n), { duration: 40 });
    await vi.waitFor(() => expect(seen.at(-1)).toBe(10));
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
  });
  it("can be stopped, and skips to the end without a duration", async () => {
    const step = vi.fn();
    animateNumber(0, 10, step, { duration: 40 })();
    await new Promise((done) => setTimeout(done, 80));
    expect(step).not.toHaveBeenCalled();
    animateNumber(0, 10, step, { duration: 0 });
    expect(step.mock.calls).toEqual([[10]]);
  });
});

it("exports what the Helpers page promises from inside the kit", () => {
  for (const name of ["useCalm", "useInView", "useScrollProgress", "useSave", "useReturnFocus", "isEmail", "parseTime", "isTouchDevice", "lastInputWasPointer", "withViewTransition", "addDays", "monthGrid", "calendarNames", "readableOn", "describeColor"])
    expect(kit[name as keyof typeof kit], name).toBeTypeOf("function");
});

it("picks the text color that stands out more, on every grey and some mid-tones", () => {
  for (const hex of [...Array.from({ length: 16 }, (_, i) => `#${i.toString(16).repeat(6)}`), "#819b3e", "#0f6e4f", "#f5b83d"]) {
    const better = kit.contrastRatio(hex, "#000000") >= kit.contrastRatio(hex, "#ffffff") ? "dark" : "light";
    expect(kit.readableOn(hex), hex).toBe(better);
  }
});
