/** Journal entries in localStorage. Swap for your own API. */
export interface Entry { date: string; mood: number; text: string; voice?: boolean }

export const KEY = "lemon-journal";
export const MOODS = ["Awful", "Meh", "Okay", "Good", "Amazing"];
export const PROMPTS = [
  "What made you smile today?",
  "One thing you'd do differently",
  "Who helped you today?",
  "What are you looking forward to?",
  "Something small you're proud of",
];

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** About 4 months of sample entries with a few gaps, ending yesterday. */
export const seed = (): Entry[] => {
  const t = new Date();
  const texts = [
    "Long walk by the river. Felt lighter after.",
    "Busy day, but I finished the hard email.",
    "Cooked soup for the neighbours.",
    "Tired. Went to bed early and that was the right call.",
    "Finally fixed the bike. Rode to work!",
    "Coffee with Sam. We laughed a lot.",
  ];
  const out: Entry[] = [];
  for (let ago = 120; ago >= 1; ago--) {
    if ((ago * 7) % 5 === 0 || (ago > 60 && ago % 3 === 0)) continue;
    const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - ago);
    out.push({ date: iso(d), mood: (ago * 3) % 5, text: texts[ago % texts.length]!, voice: ago === 2 });
  }
  return out;
};

export const streak = (entries: Entry[], today: string): number => {
  const have = new Set(entries.map((e) => e.date));
  const d = new Date();
  if (!have.has(today)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (have.has(iso(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
};
