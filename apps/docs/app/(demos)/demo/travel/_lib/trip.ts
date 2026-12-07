/** One trip. Swap for your bookings API. */
export const trip = {
  name: "Tbilisi long weekend",
  traveller: "Ani Martirosyan",
  dates: "Fri 11 – Mon 14 Dec",
  budget: { planned: 640, spent: 412, currency: "EUR" },
};

export const passes = [
  { id: "out", kind: "flight" as const, carrier: "Lemon Air LA 214", from: { code: "EVN", name: "Yerevan", time: "07:40" }, to: { code: "TBS", name: "Tbilisi", time: "08:35" }, date: "Fri 11 Dec", details: [["Gate", "B7"], ["Seat", "14C"], ["Boards", "07:05"]] as [string, string][], code: "LA214-EVNTBS-14C", status: { label: "On time", tone: "ok" as const } },
  { id: "train", kind: "train" as const, carrier: "Rail 618", from: { code: "TBS", name: "Tbilisi", time: "10:05" }, to: { code: "BTM", name: "Batumi", time: "15:20" }, date: "Sat 12 Dec", details: [["Car", "4"], ["Seat", "31"], ["Class", "2nd"]] as [string, string][], code: "R618-04-31", status: { label: "Delayed 15 min", tone: "warn" as const } },
  { id: "back", kind: "flight" as const, carrier: "Lemon Air LA 215", from: { code: "TBS", name: "Tbilisi", time: "21:10" }, to: { code: "EVN", name: "Yerevan", time: "22:05" }, date: "Mon 14 Dec", details: [["Gate", "—"], ["Seat", "9A"], ["Boards", "20:35"]] as [string, string][], code: "LA215-TBSEVN-9A", status: { label: "Check-in opens Sun", tone: "ok" as const } },
];

export const days: { day: string; title: string; items: [string, string, string][] }[] = [
  { day: "Fri 11 Dec", title: "Old Town", items: [["08:35", "✈️", "Land in Tbilisi, taxi to the guesthouse"], ["11:00", "☕", "Coffee at Fabrika courtyard"], ["14:00", "🚡", "Cable car to Narikala fortress"], ["19:30", "🍷", "Dinner at a wine bar on Kote Abkhazi"]] },
  { day: "Sat 12 Dec", title: "To the sea", items: [["10:05", "🚆", "Train to Batumi"], ["16:00", "🌊", "Walk the boulevard at sunset"], ["20:00", "🐟", "Fish dinner by the port"]] },
  { day: "Sun 13 Dec", title: "Slow day", items: [["10:00", "🌿", "Botanical garden"], ["15:00", "🧖", "Sulphur baths back in Tbilisi"], ["20:00", "🎶", "Folk concert"]] },
];

export const packing = ["Passport", "Phone charger", "Warm jacket", "Swimsuit (baths)", "Euro & lari cash", "Travel insurance PDF"];
