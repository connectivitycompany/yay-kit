const letters = (text: string) => (typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)].map(({ segment }) => segment) : [...text]);

/** "Nora Lindqvist" becomes "NL". Uses the first and the last word. */
export const initials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return [words[0], words.length > 1 ? words.at(-1) : undefined].map((word) => (word ? letters(word)[0]! : "")).join("").toLocaleUpperCase();
};

/** Shortens the middle and keeps the end, where file names and wallet addresses differ. */
export const truncateMiddle = (text: string, max = 24) => {
  const all = letters(text);
  if (all.length <= max) return text;
  const end = Math.floor((max - 1) / 2), start = max - 1 - end;
  return `${all.slice(0, start).join("")}…${end ? all.slice(-end).join("") : ""}`;
};

/** Whole minutes to read something, never less than one. Counts words in any language, Chinese and Thai too. */
export const readingTime = (text: string, wordsPerMinute = 220) => {
  const words = typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter(undefined, { granularity: "word" }).segment(text)].filter(({ isWordLike }) => isWordLike).length : text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
};

/** Splits text around what someone searched for, so you can wrap the matches in `<mark>`. */
export const highlightParts = (text: string, query: string): { text: string; match: boolean }[] => {
  const words = query.trim().split(/\s+/).filter(Boolean).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return [{ text, match: false }];
  // the longest first, so "note" doesn't win from "notebook"
  const parts = text.split(new RegExp(`(${words.sort((a, b) => b.length - a.length).join("|")})`, "giu"));
  return parts.map((part, i) => ({ text: part, match: i % 2 === 1 })).filter((part) => part.text);
};
