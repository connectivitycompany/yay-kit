/* Sample catalogue. Replace with your CMS / commerce API. Pictures are generated SVGs. */

export type Category = "Animals" | "Nature" | "Food" | "Space";
export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  rating: number;
  reviews: number;
  colors: [string, string];
  emoji: string;
  blurb: string;
  isNew?: boolean;
}

export const products: Product[] = [
  { id: "holo-cats", name: "Holo cats", category: "Animals", price: 6, rating: 4.8, reviews: 212, colors: ["#d7381b", "#fff"], emoji: "🐱", blurb: "Six sleepy cats in rainbow holo. They shimmer when you tilt your laptop.", isNew: true },
  { id: "matte-foxes", name: "Matte foxes", category: "Animals", price: 5, rating: 4.6, reviews: 98, colors: ["#ffc531", "#1d1a2b"], emoji: "🦊", blurb: "Soft matte foxes with a paper-like finish. Easy to write on." },
  { id: "vinyl-suns", name: "Vinyl suns", category: "Nature", price: 7, rating: 4.9, reviews: 341, colors: ["#ffc531", "#d7381b"], emoji: "☀️", blurb: "Thick outdoor vinyl. Survives rain, sun and the dishwasher." },
  { id: "fern-pack", name: "Fern pack", category: "Nature", price: 5, rating: 4.5, reviews: 64, colors: ["#3fc1a0", "#1d1a2b"], emoji: "🌿", blurb: "Twelve little leaves for plant people." },
  { id: "tiny-tomatoes", name: "Tiny tomatoes", category: "Food", price: 4, rating: 4.7, reviews: 120, colors: ["#fff6e9", "#d7381b"], emoji: "🍅", blurb: "Juicy, round and very small. Perfect for planners.", isNew: true },
  { id: "donut-day", name: "Donut day", category: "Food", price: 6, rating: 4.4, reviews: 77, colors: ["#e2569c", "#fff"], emoji: "🍩", blurb: "Sprinkles included. Calories not." },
  { id: "night-stars", name: "Night stars", category: "Space", price: 8, rating: 4.9, reviews: 189, colors: ["#1d1a2b", "#ffc531"], emoji: "⭐", blurb: "Glow-in-the-dark stars on deep ink vinyl." },
  { id: "planet-set", name: "Planet set", category: "Space", price: 9, rating: 4.6, reviews: 52, colors: ["#5aa9ff", "#1d1a2b"], emoji: "🪐", blurb: "All eight planets (and Pluto, we miss you)." },
];

/** Finishes and what they add to a pack's price. */
export const finishes = [
  { value: "holo", title: "Holo", description: "Rainbow shimmer", extra: 1 },
  { value: "matte", title: "Matte", description: "Soft, no glare", extra: 0 },
  { value: "vinyl", title: "Vinyl", description: "Outdoor-proof", extra: 2 },
];
export const unitPrice = (p: Product, finish: string) => p.price + (finishes.find((f) => f.value === finish)?.extra ?? 0);

export const categories: Category[] = ["Animals", "Nature", "Food", "Space"];
export const findProduct = (id: string) => products.find((p) => p.id === id);

/** A simple generated product picture; `variant` shifts the pattern for gallery shots. */
export const artFor = (p: Product, variant = 0) => {
  const [bg, fg] = p.colors;
  const dots = Array.from({ length: 10 }, (_, i) => `<circle cx="${(i * 89 + variant * 40) % 600}" cy="${(i * 61 + variant * 25) % 600}" r="${20 + (i % 3) * 14}" fill="${fg}" opacity=".14"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="${bg}"/>${dots}<g transform="rotate(${variant * 8 - 6} 300 300)"><rect x="150" y="150" width="300" height="300" rx="70" fill="#fff"/><text x="300" y="320" font-size="170" text-anchor="middle" dominant-baseline="middle">${p.emoji}</text></g></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
