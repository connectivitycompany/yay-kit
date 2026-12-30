import { hexToOklch, oklchToHex } from "./color-system";

/** A colour between two others. `amount` goes from 0 (all of the first) to 1. The middle stays lively instead of turning grey. */
export const mixColors = (from: string, to: string, amount = 0.5) => {
  if (amount <= 0) return from;
  if (amount >= 1) return to;
  const [l1, c1, h1] = hexToOklch(from), [l2, c2, h2] = hexToOklch(to);
  // greys have no real hue, so they borrow the other one's
  const start = c1 < 0.01 ? h2 : h1, end = c2 < 0.01 ? h1 : h2;
  const turn = ((end - start + 540) % 360) - 180;
  return oklchToHex(l1 + (l2 - l1) * amount, c1 + (c2 - c1) * amount, (start + turn * amount + 360) % 360);
};

/** The same colour for the same text, every time: people without a photo, tags, projects. White text reads well on it. */
export const colorFromText = (text: string) => {
  let hash = 2166136261;
  for (const letter of text) hash = Math.imul(hash ^ letter.codePointAt(0)!, 16777619);
  return oklchToHex(0.5, 0.12, (hash >>> 0) % 360);
};
