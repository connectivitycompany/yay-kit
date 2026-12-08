/**
 * Made-up models for the demo. Replace run() in page.tsx with real calls;
 * keep the same numbers (first word, total time, tokens, cost) for the panels.
 */
export interface Model { id: string; name: string; blurb: string; firstMs: number; wordsPerSec: number; priceIn: number; priceOut: number; style: "short" | "balanced" | "thorough"; context: number }

export const models: Model[] = [
  { id: "swift", name: "Swift S", blurb: "Fast and cheap", firstMs: 250, wordsPerSec: 60, priceIn: 0.15, priceOut: 0.6, style: "short", context: 8000 },
  { id: "balanced", name: "Balanced M", blurb: "Good all-rounder", firstMs: 600, wordsPerSec: 35, priceIn: 1, priceOut: 4, style: "balanced", context: 32000 },
  { id: "deep", name: "Deep L", blurb: "Slow, careful", firstMs: 1400, wordsPerSec: 18, priceIn: 5, priceOut: 20, style: "thorough", context: 128000 },
];

/** ~1.3 tokens a word, good enough for a meter. */
export const tokens = (s: string) => Math.ceil((s.match(/\S+/g)?.length ?? 0) * 1.3);

export const answer = (model: Model, prompt: string, vars: Record<string, string>, temperature: number): string => {
  const product = vars.product || "our new oat latte";
  const audience = vars.audience || "busy office workers";
  const flair = temperature > 1 ? " ✨" : "";
  if (/tagline|slogan/i.test(prompt)) {
    if (model.style === "short") return `“${cap(product)}: calm in a cup.”${flair}`;
    if (model.style === "balanced") return `Three options for ${audience}:\n1. “${cap(product)} — your 3 pm reset.”\n2. “Smooth, creamy, done in a minute.”\n3. “Less rush, more ${product.split(" ").pop()}.”${flair}`;
    return `Here are four directions, each with a reason:\n\n1. “${cap(product)} — your 3 pm reset.” Speaks to the slump ${audience} feel after lunch.\n2. “Made slow. Ready fast.” Contrasts care with convenience.\n3. “The quiet part of a loud day.” Emotional; works on posters.\n4. “Oat-ly delicious.” Playful, but test it — puns can feel cheap.\n\nI'd start with 1 for ads and 3 for in-store signs.${flair}`;
  }
  if (/email|announce/i.test(prompt)) {
    if (model.style === "short") return `Subject: Meet ${product}\n\nIt's here, it's creamy, and it's 10% off this week. See you at the counter!${flair}`;
    return `Subject: Something new for your afternoon\n\nHi there,\n\nWe've been working on ${product} for months, and it's finally on the menu. It's made for ${audience}: smooth, not too sweet, and ready in about a minute.\n\nThis week only, show this email for 10% off.\n\nSee you soon,\nThe Lemon Café team${flair}`;
  }
  if (model.style === "short") return `${cap(product)} is a good fit for ${audience}. Keep the message simple and lead with taste.${flair}`;
  if (model.style === "balanced") return `For ${audience}, lead with how ${product} fits their day: quick to grab, easy to like. Mention one detail (oat milk, less sugar) and one reason to try it now.${flair}`;
  return `Let's think about ${audience} first: short on time, tired of the same coffee, careful about price. So the message for ${product} should (1) promise something they feel — a calmer afternoon, (2) remove a worry — it's quick and fairly priced, and (3) give a nudge — a first-week discount.\n\nAvoid health claims you can't back up, and test two versions before printing anything.${flair}`;
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const presets = [
  { name: "Taglines", system: "You are a copywriter for a small café. Be warm and plain. No hype words.", prompt: "Write a tagline for {{product}} aimed at {{audience}}." },
  { name: "Launch email", system: "You write short, friendly emails. Under 120 words.", prompt: "Write an email to announce {{product}} to {{audience}}." },
  { name: "Positioning", system: "You are a marketing strategist. Explain your reasoning.", prompt: "How should we talk about {{product}} to {{audience}}?" },
];
