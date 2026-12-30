"use client";

import {
  addDays, addMonths, averageRating, bestMeetingHour, businessDaysBetween, calendarNames, cardBrand, cartTotals, colorSystemCss, contrastRatio, createColorSystem, describeColor, diffWords, discountPercent, durationText, findMatches, findVariant, formatAmount, formatBytes, formatDuration, formatNational, formatPrice, formatPriceRange, formatRelative, freeSlots, hexToOklch, hexToRgb, hourComfort, initials, invoiceTotals, isCardNumber, isEmail, isExpiryValid, isIban, isOpenAt, isSameDay, isUsername, markdownHeadings, midnightIn, monthGrid, nextDelivery, normalizeHex, oklchToHex, optionsTotal, parseDuration, parseMoney, parsePages, parseTime, partOfDay, passwordScore, readableOn, readableShade, readingTime, repeatDates, repeatRule, settleUp, slugify, splitBalances, splitTip, startOfMonth, timeUntil, timeZoneName, truncateMiddle, weekStartFor,
  type OptionGroup, type RepeatValue, type WeeklyHours,
} from "@yaykit/ui";

export interface HelperCalls {
  /** Lines that come before the calls. */
  setup?: string;
  /** What's written, and what it gives. The page runs it, so the answers are always true. */
  calls: [code: string, run: () => unknown][];
  tryIt?: { label: string; start: string; run: (text: string) => unknown };
}

export const helperCalls: Record<string, HelperCalls> = {
  "add-days": {
    calls: [
      ["addDays(new Date(2027, 0, 30), 3)", () => addDays(new Date(2027, 0, 30), 3)],
      ["addDays(new Date(2027, 0, 1), -1)", () => addDays(new Date(2027, 0, 1), -1)],
    ],
  },
  "add-months": {
    calls: [
      ["addMonths(new Date(2027, 0, 31), 1)", () => addMonths(new Date(2027, 0, 31), 1)],
      ["addMonths(new Date(2027, 11, 15), 1)", () => addMonths(new Date(2027, 11, 15), 1)],
    ],
  },
  "start-of-month": {
    calls: [
      ["startOfMonth(new Date(2027, 4, 17))", () => startOfMonth(new Date(2027, 4, 17))],
    ],
  },
  "is-same-day": {
    calls: [
      ["isSameDay(new Date(2027, 0, 1, 9), new Date(2027, 0, 1, 23))", () => isSameDay(new Date(2027, 0, 1, 9), new Date(2027, 0, 1, 23))],
      ["isSameDay(new Date(2027, 0, 1), new Date(2027, 0, 2))", () => isSameDay(new Date(2027, 0, 1), new Date(2027, 0, 2))],
    ],
  },
  "month-grid": {
    calls: [
      ["monthGrid(new Date(2027, 1, 1), 1).length", () => monthGrid(new Date(2027, 1, 1), 1).length],
      ["monthGrid(new Date(2027, 1, 1), 1)[0]?.map((day) => day.getDate())", () => monthGrid(new Date(2027, 1, 1), 1)[0]?.map((day) => day.getDate())],
      ["monthGrid(new Date(2027, 1, 1), 0)[0]?.map((day) => day.getDate())", () => monthGrid(new Date(2027, 1, 1), 0)[0]?.map((day) => day.getDate())],
    ],
  },
  "week-start-for": {
    calls: [
      ["weekStartFor(\"en-US\")", () => weekStartFor("en-US")],
      ["weekStartFor(\"de-DE\")", () => weekStartFor("de-DE")],
      ["weekStartFor(\"ar-EG\")", () => weekStartFor("ar-EG")],
    ],
  },
  "calendar-names": {
    calls: [
      ["calendarNames(\"pt-PT\").monthYear(new Date(2027, 2, 9))", () => calendarNames("pt-PT").monthYear(new Date(2027, 2, 9))],
      ["calendarNames(\"ja-JP\").weekdayLong(new Date(2027, 2, 9))", () => calendarNames("ja-JP").weekdayLong(new Date(2027, 2, 9))],
      ["calendarNames(\"en-GB\").full(new Date(2027, 2, 9))", () => calendarNames("en-GB").full(new Date(2027, 2, 9))],
    ],
  },
  "repeat-dates": (() => {
    const everyOtherWeek: RepeatValue = { every: 2, unit: "week", days: [1], monthly: "date" };
    const monthly: RepeatValue = { every: 1, unit: "month", days: [], monthly: "date" };
    return {
      setup: "const everyOtherWeek: RepeatValue = { every: 2, unit: \"week\", days: [1], monthly: \"date\" };\nconst monthly: RepeatValue = { every: 1, unit: \"month\", days: [], monthly: \"date\" };",
      calls: [
        ["repeatDates(everyOtherWeek, new Date(2027, 0, 4), 3)", () => repeatDates(everyOtherWeek, new Date(2027, 0, 4), 3)],
        ["repeatDates(monthly, new Date(2027, 0, 31), 3)", () => repeatDates(monthly, new Date(2027, 0, 31), 3)],
      ],
    };
  })(),
  "repeat-rule": (() => {
    const everyOtherWeek: RepeatValue = { every: 2, unit: "week", days: [1, 3], monthly: "date" };
    return {
      setup: "const everyOtherWeek: RepeatValue = { every: 2, unit: \"week\", days: [1, 3], monthly: \"date\" };",
      calls: [
        ["repeatRule(everyOtherWeek, new Date(2027, 0, 4))", () => repeatRule(everyOtherWeek, new Date(2027, 0, 4))],
      ],
    };
  })(),
  "free-slots": (() => {
    const hours = { 1: [["09:00", "12:00"]] } satisfies WeeklyHours;
    const day = new Date(2027, 0, 4);
    const busy = [{ start: new Date(2027, 0, 4, 10), end: new Date(2027, 0, 4, 11) }];
    const now = new Date(2027, 0, 1);
    return {
      setup: "const hours = { 1: [[\"09:00\", \"12:00\"]] } satisfies WeeklyHours;\nconst day = new Date(2027, 0, 4);\nconst busy = [{ start: new Date(2027, 0, 4, 10), end: new Date(2027, 0, 4, 11) }];\nconst now = new Date(2027, 0, 1);",
      calls: [
        ["freeSlots({ day, hours, busy, minutes: 60, now })", () => freeSlots({ day, hours, busy, minutes: 60, now })],
      ],
    };
  })(),
  "is-open-at": (() => {
    const hours = { 5: [{ from: "18:00", to: "02:00" }] };
    return {
      setup: "const hours = { 5: [{ from: \"18:00\", to: \"02:00\" }] };",
      calls: [
        ["isOpenAt(hours, new Date(2027, 0, 1, 20))", () => isOpenAt(hours, new Date(2027, 0, 1, 20))],
        ["isOpenAt(hours, new Date(2027, 0, 2, 1))", () => isOpenAt(hours, new Date(2027, 0, 2, 1))],
        ["isOpenAt(hours, new Date(2027, 0, 2, 20))", () => isOpenAt(hours, new Date(2027, 0, 2, 20))],
      ],
    };
  })(),
  "next-delivery": (() => {
    const rules = { cutoff: "15:00", days: 2 };
    return {
      setup: "const rules = { cutoff: \"15:00\", days: 2 };",
      calls: [
        ["nextDelivery(new Date(2027, 0, 5, 14), rules)", () => nextDelivery(new Date(2027, 0, 5, 14), rules)],
        ["nextDelivery(new Date(2027, 0, 8, 16), rules)", () => nextDelivery(new Date(2027, 0, 8, 16), rules)],
      ],
    };
  })(),
  "parse-time": {
    calls: [
      ["parseTime(\"9.30 pm\")", () => parseTime("9.30 pm")],
      ["parseTime(\"930\")", () => parseTime("930")],
      ["parseTime(\"25:00\")", () => parseTime("25:00")],
    ],
    tryIt: { label: "A time", start: "9:30 pm", run: (text) => parseTime(text) },
  },
  "parse-duration": {
    calls: [
      ["parseDuration(\"1h 30m\")", () => parseDuration("1h 30m")],
      ["parseDuration(\"90\")", () => parseDuration("90")],
      ["parseDuration(\"soon\")", () => parseDuration("soon")],
    ],
    tryIt: { label: "A length of time", start: "2h 15m", run: (text) => parseDuration(text) },
  },
  "duration-text": {
    calls: [
      ["durationText(90)", () => durationText(90)],
      ["durationText(1500)", () => durationText(1500)],
    ],
  },
  "format-duration": {
    calls: [
      ["formatDuration(185)", () => formatDuration(185)],
      ["formatDuration(3725)", () => formatDuration(3725)],
    ],
  },
  "format-relative": (() => {
    const now = new Date(2027, 0, 10, 12);
    return {
      setup: "const now = new Date(2027, 0, 10, 12);",
      calls: [
        ["formatRelative(new Date(2027, 0, 7, 12), now, \"en\")", () => formatRelative(new Date(2027, 0, 7, 12), now, "en")],
        ["formatRelative(new Date(2027, 0, 11, 12), now, \"es\")", () => formatRelative(new Date(2027, 0, 11, 12), now, "es")],
        ["formatRelative(new Date(2027, 0, 10, 11, 55), now, \"de\")", () => formatRelative(new Date(2027, 0, 10, 11, 55), now, "de")],
      ],
    };
  })(),
  "time-until": {
    calls: [
      ["timeUntil(new Date(2027, 0, 3, 5), new Date(2027, 0, 1))", () => timeUntil(new Date(2027, 0, 3, 5), new Date(2027, 0, 1))],
      ["timeUntil(new Date(2026, 0, 1), new Date(2027, 0, 1))", () => timeUntil(new Date(2026, 0, 1), new Date(2027, 0, 1))],
    ],
  },
  "part-of-day": {
    calls: [
      ["partOfDay(new Date(2027, 0, 1, 8))", () => partOfDay(new Date(2027, 0, 1, 8))],
      ["partOfDay(new Date(2027, 0, 1, 19))", () => partOfDay(new Date(2027, 0, 1, 19))],
    ],
  },
  "business-days-between": {
    calls: [
      ["businessDaysBetween(new Date(2027, 0, 1), new Date(2027, 0, 8))", () => businessDaysBetween(new Date(2027, 0, 1), new Date(2027, 0, 8))],
      ["businessDaysBetween(new Date(2027, 0, 1), new Date(2027, 0, 8), { holidays: [\"2027-01-06\"] })", () => businessDaysBetween(new Date(2027, 0, 1), new Date(2027, 0, 8), { holidays: ["2027-01-06"] })],
    ],
  },
  "time-zone-name": (() => {
    const at = new Date(2027, 0, 15);
    return {
      setup: "const at = new Date(2027, 0, 15);",
      calls: [
        ["timeZoneName(\"Europe/Paris\", { at })", () => timeZoneName("Europe/Paris", { at })],
        ["timeZoneName(\"Asia/Tokyo\", { at, style: \"shortOffset\" })", () => timeZoneName("Asia/Tokyo", { at, style: "shortOffset" })],
      ],
    };
  })(),
  "midnight-in": {
    calls: [
      ["midnightIn(\"2027-01-01\", \"Asia/Tokyo\").toISOString()", () => midnightIn("2027-01-01", "Asia/Tokyo").toISOString()],
      ["midnightIn(\"2027-01-01\", \"America/New_York\").toISOString()", () => midnightIn("2027-01-01", "America/New_York").toISOString()],
    ],
  },
  "hour-comfort": (() => {
    const noonInLondon = new Date("2027-01-04T12:00:00Z");
    return {
      setup: "const noonInLondon = new Date(\"2027-01-04T12:00:00Z\");",
      calls: [
        ["hourComfort(noonInLondon, \"Europe/London\")", () => hourComfort(noonInLondon, "Europe/London")],
        ["hourComfort(noonInLondon, \"America/New_York\")", () => hourComfort(noonInLondon, "America/New_York")],
        ["hourComfort(noonInLondon, \"Australia/Sydney\")", () => hourComfort(noonInLondon, "Australia/Sydney")],
      ],
    };
  })(),
  "best-meeting-hour": (() => {
    const people = [{ id: "a", name: "Nora", zone: "Europe/Oslo" }, { id: "b", name: "Aiko", zone: "Asia/Tokyo" }];
    return {
      setup: "const people = [{ id: \"a\", name: \"Nora\", zone: \"Europe/Oslo\" }, { id: \"b\", name: \"Aiko\", zone: \"Asia/Tokyo\" }];",
      calls: [
        ["bestMeetingHour(\"2027-01-04\", people).toISOString()", () => bestMeetingHour("2027-01-04", people).toISOString()],
      ],
    };
  })(),
  "is-email": {
    calls: [
      ["isEmail(\"nora@example.com\")", () => isEmail("nora@example.com")],
      ["isEmail(\"nora@example\")", () => isEmail("nora@example")],
    ],
    tryIt: { label: "An email address", start: "nora@example.com", run: (text) => isEmail(text) },
  },
  "is-card-number": {
    calls: [
      ["isCardNumber(\"4242 4242 4242 4242\")", () => isCardNumber("4242 4242 4242 4242")],
      ["isCardNumber(\"4242 4242 4242 4241\")", () => isCardNumber("4242 4242 4242 4241")],
    ],
  },
  "card-brand": {
    calls: [
      ["cardBrand(\"4242\")", () => cardBrand("4242")],
      ["cardBrand(\"5555\")", () => cardBrand("5555")],
      ["cardBrand(\"3782\")", () => cardBrand("3782")],
    ],
  },
  "is-expiry-valid": (() => {
    const now = new Date(2027, 2, 15);
    return {
      setup: "const now = new Date(2027, 2, 15);",
      calls: [
        ["isExpiryValid(\"03/27\", now)", () => isExpiryValid("03/27", now)],
        ["isExpiryValid(\"02/27\", now)", () => isExpiryValid("02/27", now)],
        ["isExpiryValid(\"13/28\", now)", () => isExpiryValid("13/28", now)],
      ],
    };
  })(),
  "is-iban": {
    calls: [
      ["isIban(\"GB82 WEST 1234 5698 7654 32\")", () => isIban("GB82 WEST 1234 5698 7654 32")],
      ["isIban(\"GB82 WEST 1234 5698 7654 33\")", () => isIban("GB82 WEST 1234 5698 7654 33")],
    ],
  },
  "is-username": {
    calls: [
      ["isUsername(\"nora.l\")", () => isUsername("nora.l")],
      ["isUsername(\"nora..l\")", () => isUsername("nora..l")],
      ["isUsername(\"no\")", () => isUsername("no")],
    ],
    tryIt: { label: "A username", start: "nora_l", run: (text) => isUsername(text) },
  },
  "password-score": {
    calls: [
      ["passwordScore(\"password\").label", () => passwordScore("password").label],
      ["passwordScore(\"tall-green-kettle-42\").label", () => passwordScore("tall-green-kettle-42").label],
      ["passwordScore(\"noralindqvist1\", [\"Nora Lindqvist\"]).score", () => passwordScore("noralindqvist1", ["Nora Lindqvist"]).score],
    ],
  },
  "format-national": {
    calls: [
      ["formatNational(\"4155550123\", \"1\")", () => formatNational("4155550123", "1")],
      ["formatNational(\"201234567\", \"358\")", () => formatNational("201234567", "358")],
    ],
  },
  "parse-pages": {
    calls: [
      ["parsePages(\"1-3, 5\", 10)", () => parsePages("1-3, 5", 10)],
      ["parsePages(\"8-\", 10)", () => parsePages("8-", 10)],
      ["parsePages(\"0, 99\", 10)", () => parsePages("0, 99", 10)],
    ],
  },
  slugify: {
    calls: [
      ["slugify(\"Café & Bar!\")", () => slugify("Café & Bar!")],
      ["slugify(\"  Ten Ways to Say Hello  \")", () => slugify("  Ten Ways to Say Hello  ")],
    ],
    tryIt: { label: "A title", start: "My first post!", run: (text) => slugify(text) },
  },
  "format-price": {
    calls: [
      ["formatPrice(1234.5, \"USD\", { locale: \"en-US\" })", () => formatPrice(1234.5, "USD", { locale: "en-US" })],
      ["formatPrice(1234.5, \"EUR\", { locale: \"de-DE\" })", () => formatPrice(1234.5, "EUR", { locale: "de-DE" })],
      ["formatPrice(12, \"USD\", { locale: \"en-US\", short: true })", () => formatPrice(12, "USD", { locale: "en-US", short: true })],
    ],
  },
  "parse-money": {
    calls: [
      ["parseMoney(\"$1,234.50\", \"en-US\")", () => parseMoney("$1,234.50", "en-US")],
      ["parseMoney(\"1.234,50 €\", \"de-DE\")", () => parseMoney("1.234,50 €", "de-DE")],
      ["parseMoney(\"free\", \"en-US\")", () => parseMoney("free", "en-US")],
    ],
  },
  "format-price-range": {
    calls: [
      ["formatPriceRange([30, 12, 18], \"USD\", { locale: \"en-US\", short: true })", () => formatPriceRange([30, 12, 18], "USD", { locale: "en-US", short: true })],
      ["formatPriceRange([12, 12], \"USD\", { locale: \"en-US\" })", () => formatPriceRange([12, 12], "USD", { locale: "en-US" })],
    ],
  },
  "discount-percent": {
    calls: [
      ["discountPercent(100, 80)", () => discountPercent(100, 80)],
      ["discountPercent(29.99, 20)", () => discountPercent(29.99, 20)],
    ],
  },
  "cart-totals": (() => {
    const lines = [{ id: "a", name: "Mug", price: 12, qty: 2 }, { id: "b", name: "Tea", price: 6.5, qty: 1 }];
    return {
      setup: "const lines = [{ id: \"a\", name: \"Mug\", price: 12, qty: 2 }, { id: \"b\", name: \"Tea\", price: 6.5, qty: 1 }];",
      calls: [
        ["cartTotals(lines, { shipping: 4, freeShippingAt: 50 })", () => cartTotals(lines, { shipping: 4, freeShippingAt: 50 })],
      ],
    };
  })(),
  "invoice-totals": (() => {
    const lines = [{ id: "a", description: "Design", quantity: 3, unitPrice: 40, taxRate: 20 }, { id: "b", description: "Print", quantity: 1, unitPrice: 85.5, taxRate: 10 }];
    return {
      setup: "const lines = [{ id: \"a\", description: \"Design\", quantity: 3, unitPrice: 40, taxRate: 20 }, { id: \"b\", description: \"Print\", quantity: 1, unitPrice: 85.5, taxRate: 10 }];",
      calls: [
        ["invoiceTotals(lines)", () => invoiceTotals(lines)],
      ],
    };
  })(),
  "split-tip": {
    calls: [
      ["splitTip(100, { people: 3 })", () => splitTip(100, { people: 3 })],
      ["splitTip(64.35, { tip: 0.18, people: 4 })", () => splitTip(64.35, { tip: 0.18, people: 4 })],
    ],
  },
  "split-balances": (() => {
    const people = [{ id: "nora", name: "Nora", initials: "N" }, { id: "aiko", name: "Aiko", initials: "A" }, { id: "tomas", name: "Tomas", initials: "T" }];
    const expenses = [{ id: "1", what: "Boat", amount: 90, paidBy: "nora" }, { id: "2", what: "Lunch", amount: 30, paidBy: "aiko" }];
    return {
      setup: "const people = [{ id: \"nora\", name: \"Nora\", initials: \"N\" }, { id: \"aiko\", name: \"Aiko\", initials: \"A\" }, { id: \"tomas\", name: \"Tomas\", initials: \"T\" }];\nconst expenses = [{ id: \"1\", what: \"Boat\", amount: 90, paidBy: \"nora\" }, { id: \"2\", what: \"Lunch\", amount: 30, paidBy: \"aiko\" }];",
      calls: [
        ["splitBalances(people, expenses)", () => splitBalances(people, expenses)],
      ],
    };
  })(),
  "settle-up": {
    calls: [
      ["settleUp({ nora: 50, aiko: -10, tomas: -40 })", () => settleUp({ nora: 50, aiko: -10, tomas: -40 })],
    ],
  },
  "find-variant": (() => {
    const shirts = [{ id: "red-m", options: { color: "red", size: "m" } }, { id: "red-l", options: { color: "red", size: "l" } }];
    return {
      setup: "const shirts = [{ id: \"red-m\", options: { color: \"red\", size: \"m\" } }, { id: \"red-l\", options: { color: \"red\", size: \"l\" } }];",
      calls: [
        ["findVariant(shirts, { color: \"red\", size: \"l\" })?.id", () => findVariant(shirts, { color: "red", size: "l" })?.id],
        ["findVariant(shirts, { color: \"blue\", size: \"l\" })", () => findVariant(shirts, { color: "blue", size: "l" })],
      ],
    };
  })(),
  "options-total": (() => {
    const groups: OptionGroup[] = [{ id: "extra", label: "Extras", type: "many", choices: [{ id: "oat", label: "Oat milk", price: 0.6 }] }];
    return {
      setup: "const groups: OptionGroup[] = [{ id: \"extra\", label: \"Extras\", type: \"many\", choices: [{ id: \"oat\", label: \"Oat milk\", price: 0.6 }] }];",
      calls: [
        ["optionsTotal(3, groups, { extra: [\"oat\"] }, 2)", () => optionsTotal(3, groups, { extra: ["oat"] }, 2)],
      ],
    };
  })(),
  "average-rating": {
    calls: [
      ["averageRating({ 5: 80, 4: 12, 3: 5, 2: 1, 1: 2 })", () => averageRating({ 5: 80, 4: 12, 3: 5, 2: 1, 1: 2 })],
    ],
  },
  "format-amount": {
    calls: [
      ["formatAmount(0.5, \"en\")", () => formatAmount(0.5, "en")],
      ["formatAmount(1.25, \"en\")", () => formatAmount(1.25, "en")],
      ["formatAmount(0.75, \"en\")", () => formatAmount(0.75, "en")],
    ],
  },
  "contrast-ratio": {
    calls: [
      ["contrastRatio(\"#000000\", \"#ffffff\")", () => contrastRatio("#000000", "#ffffff")],
      ["contrastRatio(\"#777777\", \"#ffffff\")", () => contrastRatio("#777777", "#ffffff")],
    ],
  },
  "readable-on": {
    calls: [
      ["readableOn(\"#f5b83d\")", () => readableOn("#f5b83d")],
      ["readableOn(\"#0f3d2e\")", () => readableOn("#0f3d2e")],
    ],
  },
  "readable-shade": {
    calls: [
      ["readableShade(\"#e08a00\", \"#ffffff\")", () => readableShade("#e08a00", "#ffffff")],
      ["readableShade(\"#111111\", \"#ffffff\")", () => readableShade("#111111", "#ffffff")],
    ],
  },
  "describe-color": {
    calls: [
      ["describeColor(\"#0f6e4f\")", () => describeColor("#0f6e4f")],
      ["describeColor(\"#ffd9e0\")", () => describeColor("#ffd9e0")],
    ],
  },
  "normalize-hex": {
    calls: [
      ["normalizeHex(\"0AF\")", () => normalizeHex("0AF")],
      ["normalizeHex(\" #00AAFF \")", () => normalizeHex(" #00AAFF ")],
      ["normalizeHex(\"blue\")", () => normalizeHex("blue")],
    ],
  },
  "hex-to-rgb": {
    calls: [
      ["hexToRgb(\"#0f6e4f\")", () => hexToRgb("#0f6e4f")],
    ],
  },
  "hex-to-oklch": {
    calls: [
      ["hexToOklch(\"#0f6e4f\").map((part) => Number(part.toFixed(3)))", () => hexToOklch("#0f6e4f").map((part) => Number(part.toFixed(3)))],
    ],
  },
  "oklch-to-hex": {
    calls: [
      ["oklchToHex(0.7, 0.15, 150)", () => oklchToHex(0.7, 0.15, 150)],
      ["oklchToHex(0.7, 0.15, 30)", () => oklchToHex(0.7, 0.15, 30)],
    ],
  },
  "color-system-css": {
    calls: [
      ["colorSystemCss(createColorSystem(\"#0f6e4f\"), \"brand\").split(\"\\n\").slice(0, 4)", () => colorSystemCss(createColorSystem("#0f6e4f"), "brand").split("\n").slice(0, 4)],
    ],
  },
  initials: {
    calls: [
      ["initials(\"Nora Lindqvist\")", () => initials("Nora Lindqvist")],
      ["initials(\"Aiko\")", () => initials("Aiko")],
      ["initials(\"Ana Maria de Souza\")", () => initials("Ana Maria de Souza")],
    ],
    tryIt: { label: "A name", start: "Tomas Berg", run: (text) => initials(text) },
  },
  "truncate-middle": {
    calls: [
      ["truncateMiddle(\"holiday-photos-lisbon-2027.zip\", 20)", () => truncateMiddle("holiday-photos-lisbon-2027.zip", 20)],
      ["truncateMiddle(\"0x71C7656EC7ab88b098defB751B7401B5f6d8976F\", 11)", () => truncateMiddle("0x71C7656EC7ab88b098defB751B7401B5f6d8976F", 11)],
    ],
  },
  "reading-time": {
    calls: [
      ["readingTime(\"word \".repeat(900))", () => readingTime("word ".repeat(900))],
    ],
  },
  "find-matches": {
    calls: [
      ["findMatches(\"Tea for two, tea for me\", \"tea\")", () => findMatches("Tea for two, tea for me", "tea")],
      ["findMatches(\"Tea for two, tea for me\", \"tea\", { matchCase: true })", () => findMatches("Tea for two, tea for me", "tea", { matchCase: true })],
    ],
  },
  "diff-words": {
    calls: [
      ["diffWords(\"Meet at noon\", \"Meet at three\")", () => diffWords("Meet at noon", "Meet at three")],
    ],
  },
  "markdown-headings": {
    calls: [
      ["markdownHeadings(\"# Hello\\n\\nText\\n\\n## First part\")", () => markdownHeadings("# Hello\n\nText\n\n## First part")],
    ],
  },
  "format-bytes": {
    calls: [
      ["formatBytes(2048, \"en\")", () => formatBytes(2048, "en")],
      ["formatBytes(3_400_000, \"en\")", () => formatBytes(3_400_000, "en")],
    ],
  },
};
