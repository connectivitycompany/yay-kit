/** Menu and the order hand-off between the till and the kitchen screen. Swap the hand-off for your realtime backend. */
import type { TicketItem } from "@yaykit/ui";

export const KITCHEN_KEY = "pos-kitchen-orders";
export const TAX = 0.2;

export interface Product { id: string; name: string; price: number; emoji: string; cat: string; mods?: string[] }
export const products: Product[] = [
  { id: "fw", name: "Flat white", price: 3.4, emoji: "☕", cat: "Coffee", mods: ["Oat milk", "Extra shot", "Decaf"] },
  { id: "la", name: "Latte", price: 3.6, emoji: "🥛", cat: "Coffee", mods: ["Oat milk", "Vanilla"] },
  { id: "es", name: "Espresso", price: 2.2, emoji: "☕", cat: "Coffee" },
  { id: "ma", name: "Matcha latte", price: 4.1, emoji: "🍵", cat: "Coffee", mods: ["Oat milk", "Iced"] },
  { id: "le", name: "Lemonade", price: 3.0, emoji: "🍋", cat: "Cold", mods: ["No ice", "Mint"] },
  { id: "ij", name: "Iced tea", price: 2.8, emoji: "🧊", cat: "Cold" },
  { id: "cr", name: "Croissant", price: 2.6, emoji: "🥐", cat: "Food", mods: ["Warm"] },
  { id: "ba", name: "Banana bread", price: 3.2, emoji: "🍌", cat: "Food", mods: ["Butter"] },
  { id: "to", name: "Avocado toast", price: 7.5, emoji: "🥑", cat: "Food", mods: ["Egg", "No chilli"] },
  { id: "sa", name: "Lavash wrap", price: 6.9, emoji: "🌯", cat: "Food", mods: ["Vegan"] },
];

export interface KitchenOrder { id: string; number: string; where: string; placed: string; items: TicketItem[]; note?: string }

export const readOrders = (): KitchenOrder[] => {
  try {
    const raw = localStorage.getItem(KITCHEN_KEY);
    if (raw) return JSON.parse(raw) as KitchenOrder[];
  } catch {}
  const ago = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
  return [
    { id: "s1", number: "38", where: "Dine in · Table 4", placed: ago(17), items: [{ qty: 2, name: "Avocado toast", mods: ["No chilli"] }, { qty: 2, name: "Flat white", done: true }] },
    { id: "s2", number: "39", where: "Takeaway", placed: ago(9), items: [{ qty: 1, name: "Matcha latte", mods: ["Iced", "Oat milk"] }, { qty: 1, name: "Banana bread" }] },
    { id: "s3", number: "40", where: "Dine in · Table 9", placed: ago(3), items: [{ qty: 3, name: "Lemonade", mods: ["Mint"] }, { qty: 1, name: "Lavash wrap", mods: ["Vegan"] }], note: "Nut allergy at this table" },
  ];
};

export const writeOrders = (o: KitchenOrder[]) => {
  try {
    localStorage.setItem(KITCHEN_KEY, JSON.stringify(o));
  } catch {}
};
