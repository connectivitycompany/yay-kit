/** Sample money data — swap for your bank feed or API. Amounts in dollars; negative = money out. */

export const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
export const money = (n: number) => new Intl.NumberFormat("en-US", { ...usd, signDisplay: "exceptZero" }).format(n);

export const kpis = [
  { label: "Balance", value: 8420, trend: [6100, 6400, 6250, 7000, 7300, 7900, 8420], help: "across 3 accounts" },
  { label: "Money in", value: 5500, trend: [4800, 5200, 5100, 5300, 5400, 5450, 5500], help: "this month" },
  { label: "Money out", value: 4180, trend: [4600, 4400, 4700, 4300, 4250, 4100, 4180], help: "this month" },
  { label: "Saved", value: 1320, trend: [200, 800, 400, 1000, 1150, 1350, 1320], help: "24% of income" },
];

export const cashflow = [
  { source: "Salary", target: "Budget", value: 4200 },
  { source: "Sticker shop", target: "Budget", value: 1300 },
  { source: "Budget", target: "Rent", value: 1600 },
  { source: "Budget", target: "Savings", value: 1320 },
  { source: "Budget", target: "Food", value: 700 },
  { source: "Budget", target: "Fun", value: 600 },
  { source: "Budget", target: "Bills", value: 500 },
  { source: "Budget", target: "Supplies", value: 480 },
  { source: "Budget", target: "Transport", value: 300 },
];

export const envelopes = [
  { label: "Food", value: 540, max: 700 },
  { label: "Fun", value: 380, max: 600 },
  { label: "Transport", value: 210, max: 300 },
];

export const budgetUsed = 76; // % of this month's budget spent

export type Txn = { id: string; date: string; merchant: string; category: string; account: string; amount: number };

export const transactions: Txn[] = [
  { id: "t1", date: "Nov 27", merchant: "Sticker shop payout", category: "income", account: "checking", amount: 640 },
  { id: "t2", date: "Nov 27", merchant: "Green Grocer", category: "food", account: "card", amount: -42.5 },
  { id: "t3", date: "Nov 26", merchant: "Metro card", category: "transport", account: "card", amount: -30 },
  { id: "t4", date: "Nov 26", merchant: "Paper & Vinyl Co.", category: "supplies", account: "card", amount: -186 },
  { id: "t5", date: "Nov 25", merchant: "Cinema Moskva", category: "fun", account: "card", amount: -24 },
  { id: "t6", date: "Nov 25", merchant: "Salary", category: "income", account: "checking", amount: 4200 },
  { id: "t7", date: "Nov 24", merchant: "Rent", category: "rent", account: "checking", amount: -1600 },
  { id: "t8", date: "Nov 24", merchant: "To savings", category: "savings", account: "checking", amount: -1320 },
  { id: "t9", date: "Nov 23", merchant: "Electric & water", category: "bills", account: "checking", amount: -118 },
  { id: "t10", date: "Nov 22", merchant: "Bakery Lavash", category: "food", account: "card", amount: -9.8 },
  { id: "t11", date: "Nov 21", merchant: "Board game café", category: "fun", account: "card", amount: -36 },
  { id: "t12", date: "Nov 20", merchant: "Sticker shop payout", category: "income", account: "checking", amount: 660 },
  { id: "t13", date: "Nov 19", merchant: "Internet", category: "bills", account: "checking", amount: -35 },
  { id: "t14", date: "Nov 18", merchant: "Taxi", category: "transport", account: "card", amount: -12 },
];

export const categories = ["income", "food", "transport", "supplies", "fun", "rent", "savings", "bills"];
export const accounts = ["checking", "card"];
