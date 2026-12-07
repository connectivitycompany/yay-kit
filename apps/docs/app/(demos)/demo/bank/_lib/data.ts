import type { Transaction } from "@yaykit/ui";

/** Today's rows are "h hours m minutes ago", so they're never in the future. */
const d = (daysAgo: number, h: number, m = 0) => {
  if (daysAgo === 0) return new Date(Date.now() - (h * 60 + m) * 60_000);
  const x = new Date();
  x.setDate(x.getDate() - daysAgo);
  x.setHours(h, m, 0, 0);
  return x;
};

export const contacts = [
  { id: "c1", name: "Ani Martirosyan", handle: "@ani", initials: "AM" },
  { id: "c2", name: "Levon Avagyan", handle: "@levon", initials: "LA" },
  { id: "c3", name: "Sam Lee", handle: "@samlee", initials: "SL" },
  { id: "c4", name: "Mariam K.", handle: "@mariam", initials: "MK" },
];

export const seedTx: Transaction[] = [
  { id: "t1", at: d(0, 0, 40), merchant: "Lemon Café", amount: -4.2, category: "Eating out", icon: "☕" },
  { id: "t2", at: d(0, 1, 15), merchant: "City Taxi", amount: -6.8, category: "Transport", icon: "🚕", pending: true },
  { id: "t3", at: d(0, 2, 5), merchant: "Ani Martirosyan", amount: 18, category: "Transfer", icon: "↙" },
  { id: "t4", at: d(1, 19, 12), merchant: "Corner Market", amount: -42.65, category: "Groceries", icon: "🛒" },
  { id: "t5", at: d(1, 9, 0), merchant: "Salary — Lemon Studio", amount: 2400, category: "Income", icon: "💼" },
  { id: "t6", at: d(2, 21, 40), merchant: "StreamBox", amount: -9.99, category: "Subscriptions", icon: "🎬" },
  { id: "t7", at: d(2, 14, 2), merchant: "Online shop", amount: -129, category: "Shopping", icon: "🛍️", declined: true },
  { id: "t8", at: d(3, 12, 15), merchant: "Shawarma House", amount: -5.5, category: "Eating out", icon: "🌯" },
  { id: "t9", at: d(4, 8, 0), merchant: "Rent — Abovyan 12", amount: -650, category: "Home", icon: "🏠" },
  { id: "t10", at: d(5, 18, 20), merchant: "Gym", amount: -35, category: "Health", icon: "🏋️" },
  { id: "t11", at: d(6, 10, 45), merchant: "Corner Market", amount: -27.1, category: "Groceries", icon: "🛒" },
];

export const pots = [
  { id: "p1", name: "Trip to Georgia", emoji: "🏔️", saved: 420, goal: 800 },
  { id: "p2", name: "New laptop", emoji: "💻", saved: 1150, goal: 1400 },
  { id: "p3", name: "Rainy day", emoji: "☔", saved: 2000, goal: 3000 },
];
