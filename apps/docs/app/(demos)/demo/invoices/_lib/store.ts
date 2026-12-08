/** Clients and invoices, kept in the browser. Swap for your billing API. */
import type { InvoiceLine, InvoiceStatus } from "@yaykit/ui";

export interface Client { id: string; name: string; email: string; lines: string[] }
export interface HistoryItem { at: string; text: string }
export interface Invoice {
  id: string;
  number: string;
  clientId: string;
  status: InvoiceStatus;
  issued: string;
  due: string;
  lines: InvoiceLine[];
  discountPercent: number;
  notes?: string;
  history: HistoryItem[];
  failReason?: string;
}

export const clients: Client[] = [
  { id: "lavash", name: "Café Lavash", email: "orders@lavash.example", lines: ["4 Pushkin St, Yerevan"] },
  { id: "kiwi", name: "Kiwi Kids Club", email: "hi@kiwikids.example", lines: ["Gyumri"] },
  { id: "north", name: "Northwind Studio", email: "billing@northwind.example", lines: ["Berlin, Germany"] },
  { id: "mia", name: "Mia Chen", email: "mia@example.com", lines: [] },
];

const KEY = "paperclip-invoices";
const day = (offset: number) => {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate() + offset).toISOString();
};

const seed = (): Invoice[] => {
  const L = (d: string, q: number, p: number, t = 20): InvoiceLine => ({ id: `${d}-${q}-${p}`, description: d, quantity: q, unitPrice: p, taxRate: t });
  return [
    { id: "i1", number: "INV-0041", clientId: "lavash", status: "paid", issued: day(-30), due: day(-16), lines: [L("Menu stickers (500)", 1, 180), L("Design", 2, 40)], discountPercent: 0, history: [{ at: day(-30), text: "Sent to orders@lavash.example" }, { at: day(-25), text: "Paid by card" }] },
    { id: "i2", number: "INV-0042", clientId: "kiwi", status: "overdue", issued: day(-21), due: day(-7), lines: [L("Name labels (200)", 1, 64), L("Delivery", 1, 6, 0)], discountPercent: 0, history: [{ at: day(-21), text: "Sent to hi@kiwikids.example" }, { at: day(-20), text: "Viewed" }, { at: day(-3), text: "Reminder sent" }] },
    { id: "i3", number: "INV-0043", clientId: "north", status: "failed", issued: day(-10), due: day(4), lines: [L("Holo print run", 2, 85.5, 0), L("Rush fee", 1, 15, 0)], discountPercent: 10, history: [{ at: day(-10), text: "Sent to billing@northwind.example" }, { at: day(-2), text: "Card payment failed: card expired" }], failReason: "The card on file has expired." },
    { id: "i4", number: "INV-0044", clientId: "mia", status: "viewed", issued: day(-4), due: day(10), lines: [L("Portfolio review", 1, 40)], discountPercent: 0, history: [{ at: day(-4), text: "Sent to mia@example.com" }, { at: day(-1), text: "Viewed" }] },
    { id: "i5", number: "INV-0045", clientId: "lavash", status: "draft", issued: day(0), due: day(14), lines: [L("Winter cup sleeves", 1, 120)], discountPercent: 0, history: [] },
    { id: "i6", number: "INV-0040", clientId: "north", status: "refunded", issued: day(-60), due: day(-46), lines: [L("Sample pack", 1, 25)], discountPercent: 0, history: [{ at: day(-55), text: "Paid" }, { at: day(-50), text: "Refunded: damaged in post" }] },
  ];
};

export const loadInvoices = (): Invoice[] => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Invoice[]) : seed();
  } catch {
    return seed();
  }
};
export const saveInvoices = (list: Invoice[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* blocked — this visit only */
  }
};
export const clientOf = (inv: Invoice) => clients.find((c) => c.id === inv.clientId)!;
export const nextNumber = (list: Invoice[]) => `INV-${String(Math.max(0, ...list.map((i) => Number(i.number.slice(4)))) + 1).padStart(4, "0")}`;
