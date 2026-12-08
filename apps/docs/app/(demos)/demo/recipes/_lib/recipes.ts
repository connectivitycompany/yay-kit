/** Recipes. Swap for your CMS. Amounts are for `serves` people. */
import type { Comment, Ingredient } from "@yaykit/ui";

export interface Recipe {
  id: string;
  title: string;
  emoji: string;
  colors: [string, string];
  minutes: number;
  serves: number;
  level: "Easy" | "Medium";
  tags: string[];
  intro: string;
  ingredients: Ingredient[];
  steps: string[];
  comments: Comment[];
  /** How many reviews gave 5, 4, 3, 2 and 1 stars. */
  ratings: Partial<Record<1 | 2 | 3 | 4 | 5, number>>;
}

const gor = { name: "Gor M.", initials: "GM", tone: "tomato" as const };
const sam = { name: "Sam Lee", initials: "SL", tone: "sky" as const };
const chef = { name: "Nora (author)", initials: "NS", tone: "mint" as const };
const ago = (d: number) => new Date(Date.now() - d * 86_400_000);

export const recipes: Recipe[] = [
  {
    id: "lentil-soup",
    ratings: { 5: 184, 4: 41, 3: 9, 2: 2, 1: 3 },
    title: "Red lentil soup",
    emoji: "🥣",
    colors: ["#ffd6a5", "#ffadad"],
    minutes: 35,
    serves: 4,
    level: "Easy",
    tags: ["Vegan", "One pot"],
    intro: "Warm, cheap and ready in half an hour. A squeeze of lemon at the end makes it sing.",
    ingredients: [
      { id: "l", amount: 1, unit: "cup", name: "red lentils", note: "rinsed" },
      { id: "o", amount: 1, name: "onion", note: "chopped" },
      { id: "c", amount: 2, name: "carrots", note: "diced" },
      { id: "g", amount: 2, unit: "cloves", name: "garlic" },
      { id: "cu", amount: 1, unit: "tsp", name: "ground cumin" },
      { id: "s", amount: 1.5, unit: "litres", name: "vegetable stock" },
      { id: "le", amount: 0.5, name: "lemon", note: "juiced" },
      { id: "salt", name: "salt and pepper" },
    ],
    steps: [
      "Soften the onion and carrot in a little oil for 5 minutes.",
      "Add the garlic and cumin and stir for 1 minute.",
      "Add the lentils and stock. Simmer for 20 minutes until the lentils fall apart.",
      "Blend half of it, stir back in, then add lemon, salt and pepper.",
    ],
    comments: [
      { id: "c1", author: gor, at: ago(3), text: "Made this twice this week. I added a pinch of chilli flakes.", likes: 12, replies: [{ id: "c2", author: chef, badge: "Author", at: ago(2), text: "Love that! Smoked paprika works too." }] },
      { id: "c3", author: sam, at: ago(1), text: "Can I freeze it?", likes: 2 },
    ],
  },
  {
    id: "apricot-tart",
    ratings: { 5: 52, 4: 30, 3: 11, 2: 4, 1: 1 },
    title: "Apricot tart",
    emoji: "🥧",
    colors: ["#fdffb6", "#ffd6a5"],
    minutes: 60,
    serves: 8,
    level: "Medium",
    tags: ["Baking", "Summer"],
    intro: "Ripe apricots on a buttery base. Make it the day before — it gets better.",
    ingredients: [
      { id: "p", amount: 250, unit: "g", name: "shortcrust pastry" },
      { id: "a", amount: 10, name: "ripe apricots", note: "halved" },
      { id: "al", amount: 100, unit: "g", name: "ground almonds" },
      { id: "su", amount: 0.33, unit: "cup", name: "sugar" },
      { id: "e", amount: 2, name: "eggs" },
      { id: "b", amount: 80, unit: "g", name: "soft butter" },
    ],
    steps: [
      "Line a tart tin with the pastry and chill for 20 minutes.",
      "Beat butter, sugar, almonds and eggs into a soft paste. Spread it in the case.",
      "Press the apricots in, cut side up.",
      "Bake at 180°C for 35–40 minutes until golden.",
    ],
    comments: [],
  },
  {
    id: "herb-omelette",
    ratings: { 5: 23, 4: 6, 3: 1 },
    title: "Herb omelette",
    emoji: "🍳",
    colors: ["#caffbf", "#fdffb6"],
    minutes: 10,
    serves: 1,
    level: "Easy",
    tags: ["Breakfast", "Quick"],
    intro: "Three eggs, a fistful of herbs, five minutes.",
    ingredients: [
      { id: "e", amount: 3, name: "eggs" },
      { id: "h", amount: 0.25, unit: "cup", name: "soft herbs", note: "dill, parsley, chives" },
      { id: "b", amount: 1, unit: "tbsp", name: "butter" },
      { id: "c", amount: 30, unit: "g", name: "feta", note: "crumbled" },
    ],
    steps: ["Beat the eggs with a pinch of salt.", "Melt the butter until it foams, pour in the eggs and stir gently.", "When almost set, add herbs and feta, fold and slide onto a plate."],
    comments: [{ id: "c1", author: sam, at: ago(6), text: "Best lazy dinner.", likes: 5 }],
  },
];
