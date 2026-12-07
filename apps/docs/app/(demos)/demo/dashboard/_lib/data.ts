/* Sample data. Swap these for calls to your API or database. */

export type OrderStatus = "New" | "Printing" | "Shipped" | "Refunded";
export type Order = { id: string; customer: string; email: string; pack: string; qty: number; total: number; status: OrderStatus; date: string };

const customers = [
  ["Ana Petrosyan", "ana@example.com"],
  ["Ben Okafor", "ben@example.com"],
  ["Cleo Martin", "cleo@example.com"],
  ["Dev Rao", "dev@example.com"],
  ["Eli Novak", "eli@example.com"],
  ["Fay Lindqvist", "fay@example.com"],
  ["Gus Moreno", "gus@example.com"],
  ["Hana Sato", "hana@example.com"],
] as const;
const packs = ["Holo cats", "Matte foxes", "Vinyl suns", "Glitter stars", "Puffy hearts"];
const statuses: OrderStatus[] = ["Shipped", "Printing", "New", "Shipped", "Shipped", "Printing", "Refunded", "Shipped"];

export const orders: Order[] = Array.from({ length: 28 }, (_, i) => {
  const [customer, email] = customers[i % customers.length]!;
  const qty = 5 + ((i * 7) % 40);
  return {
    id: `YAY-${1240 - i}`,
    customer,
    email,
    pack: packs[i % packs.length]!,
    qty,
    total: qty * 1.5,
    status: statuses[i % statuses.length]!,
    date: new Date(2026, 10, 27 - Math.floor(i / 2)).toISOString().slice(0, 10),
  };
});

export const weekly = [
  { week: "Oct 6", holo: 120, matte: 80 },
  { week: "Oct 13", holo: 150, matte: 95 },
  { week: "Oct 20", holo: 135, matte: 130 },
  { week: "Oct 27", holo: 190, matte: 125 },
  { week: "Nov 3", holo: 240, matte: 160 },
  { week: "Nov 10", holo: 210, matte: 180 },
  { week: "Nov 17", holo: 260, matte: 175 },
  { week: "Nov 24", holo: 300, matte: 210 },
];

export const customerList = customers.map(([name, email], i) => ({
  id: String(i),
  name,
  email,
  orders: orders.filter((o) => o.customer === name).length,
  spent: orders.filter((o) => o.customer === name).reduce((n, o) => n + o.total, 0),
  tone: (["tomato", "sunny", "mint", "sky", "berry"] as const)[i % 5],
}));

export const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const statusTone = { New: "paper", Printing: "sunny", Shipped: "mint", Refunded: "tomato" } as const;
