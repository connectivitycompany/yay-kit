/** The menu. Swap for your POS or CMS. Prices in dollars. */
import type { OptionGroup } from "@yaykit/ui";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  tint: string;
  tags?: ("vegan" | "spicy" | "new" | "gluten-free")[];
  groups?: OptionGroup[];
  defaults?: Record<string, string[]>;
  soldOut?: boolean;
}

const milk: OptionGroup = { id: "milk", label: "Milk", type: "one", choices: [{ id: "whole", label: "Whole" }, { id: "oat", label: "Oat", price: 0.6 }, { id: "almond", label: "Almond", price: 0.6 }] };
const size: OptionGroup = { id: "size", label: "Size", type: "one", required: true, choices: [{ id: "s", label: "Small" }, { id: "m", label: "Medium", price: 0.5 }, { id: "l", label: "Large", price: 1 }] };

export const categories: { id: string; name: string; items: MenuItem[] }[] = [
  {
    id: "coffee",
    name: "Coffee",
    items: [
      { id: "flat", name: "Flat white", description: "Double ristretto, silky milk.", price: 3.2, emoji: "☕", tint: "from-amber-200 to-orange-300", groups: [size, milk], defaults: { size: ["m"], milk: ["whole"] } },
      { id: "latte", name: "Lemon honey latte", description: "Our house special: espresso, honey, a twist of lemon.", price: 3.8, emoji: "🍋", tint: "from-yellow-200 to-lime-300", tags: ["new"], groups: [size, milk], defaults: { size: ["m"], milk: ["whole"] } },
      { id: "cold", name: "Cold brew", description: "Steeped 18 hours. Smooth, not bitter.", price: 3.5, emoji: "🧊", tint: "from-sky-200 to-indigo-300", groups: [size, { id: "extra", label: "Extras", type: "many", max: 2, choices: [{ id: "tonic", label: "Tonic", price: 0.8 }, { id: "orange", label: "Orange slice", price: 0.3 }, { id: "syrup", label: "Vanilla syrup", price: 0.5 }] }], defaults: { size: ["m"] } },
    ],
  },
  {
    id: "breakfast",
    name: "Breakfast",
    items: [
      { id: "toast", name: "Avocado toast", description: "Sourdough, lime, chilli flakes, seeds.", price: 7.5, emoji: "🥑", tint: "from-lime-200 to-emerald-300", tags: ["vegan"], groups: [{ id: "add", label: "Add", type: "many", choices: [{ id: "egg", label: "Poached egg", price: 1.5 }, { id: "feta", label: "Feta", price: 1.2 }, { id: "salmon", label: "Smoked salmon", price: 3 }] }] },
      { id: "shak", name: "Shakshuka", description: "Eggs in spiced tomato, with bread.", price: 8.9, emoji: "🍳", tint: "from-orange-200 to-red-300", tags: ["spicy"], groups: [{ id: "heat", label: "Heat", type: "one", required: true, choices: [{ id: "mild", label: "Mild" }, { id: "med", label: "Medium" }, { id: "hot", label: "Hot" }] }] },
      { id: "pancakes", name: "Ricotta pancakes", description: "Berries, maple, whipped butter.", price: 8.2, emoji: "🥞", tint: "from-rose-200 to-amber-200", soldOut: true },
    ],
  },
  {
    id: "sweet",
    name: "Sweet",
    items: [
      { id: "gata", name: "Gata", description: "Armenian sweet bread with butter filling.", price: 2.8, emoji: "🥐", tint: "from-amber-100 to-yellow-300" },
      { id: "cake", name: "Lemon drizzle", description: "A slice of our lemon cake.", price: 3.4, emoji: "🍰", tint: "from-yellow-100 to-pink-200", tags: ["gluten-free"] },
    ],
  },
];

export const allItems = categories.flatMap((c) => c.items);
