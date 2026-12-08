/** Sample status data built around "today". Swap for your monitoring API. */
import type { Incident, UptimeDay } from "@yaykit/ui";

export const company = "Lemonpay";

type Bad = Record<number, { status: "down" | "degraded"; minutesDown: number; note: string }>;

const history = (bad: Bad, days = 90): UptimeDay[] => {
  const t = new Date();
  return Array.from({ length: days }, (_, i) => {
    const ago = days - 1 - i;
    const date = new Date(t.getFullYear(), t.getMonth(), t.getDate() - ago);
    const b = bad[ago];
    return b ? { date, ...b } : { date, status: "up" as const };
  });
};

export const services = [
  { id: "web", name: "Website", days: history({ 41: { status: "degraded", minutesDown: 50, note: "Slow pages in Europe" } }) },
  { id: "api", name: "Payments API", days: history({ 2: { status: "degraded", minutesDown: 38, note: "Slow card checks" }, 63: { status: "down", minutesDown: 22, note: "Database restart" } }) },
  { id: "dash", name: "Dashboard", days: history({ 2: { status: "degraded", minutesDown: 38, note: "Slow card checks" } }) },
  { id: "hooks", name: "Webhooks", days: history({ 17: { status: "down", minutesDown: 74, note: "Queue stuck" } }) },
  { id: "mail", name: "Email receipts", days: history({}) },
];

const at = (daysAgo: number, h: number, m = 0) => {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate() - daysAgo, h, m);
};

export const incidents: Incident[] = [
  {
    id: "i3",
    title: "Slow card checks",
    impact: "minor",
    updates: [
      { at: at(2, 14, 5), stage: "investigating", text: "Some card payments take up to 20 seconds. We're looking into it." },
      { at: at(2, 14, 22), stage: "identified", text: "A card network partner is slow. We moved traffic to a backup route." },
      { at: at(2, 14, 43), stage: "resolved", text: "Payments are back to normal speed. No payments were lost." },
    ],
  },
  {
    id: "i2",
    title: "Webhooks were delayed",
    impact: "major",
    updates: [
      { at: at(17, 9, 10), stage: "investigating", text: "Webhooks aren't being sent. Payments still work." },
      { at: at(17, 9, 48), stage: "monitoring", text: "We restarted the queue. Delayed webhooks are being sent now." },
      { at: at(17, 10, 24), stage: "resolved", text: "All delayed webhooks were delivered." },
    ],
  },
];

export const maintenance = { title: "Database upgrade", when: at(-4, 2), minutes: 30, text: "Payments keep working. The dashboard may be read-only for up to 30 minutes." };
