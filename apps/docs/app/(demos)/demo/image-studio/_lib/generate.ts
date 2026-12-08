/**
 * A stand-in "model": turns a prompt into four sticker designs, made of a
 * gradient, a shape and an emoji. Replace generate() with a call to your
 * image API (and return image URLs instead of Art objects).
 */

export type Art = { id: string; prompt: string; style: string; ratio: string; emoji: string; from: string; to: string; shape: "circle" | "squircle" | "badge"; tilt: number };

const words: [RegExp, string][] = [
  [/cat|kitty/, "🐱"], [/dog|pup/, "🐶"], [/lemon|citrus/, "🍋"], [/cherry/, "🍒"], [/star|space|cosmic/, "⭐"],
  [/flower|bloom|daisy/, "🌼"], [/mushroom/, "🍄"], [/dino/, "🦕"], [/coffee|latte/, "☕"], [/rain|cloud/, "🌧"],
  [/heart|love/, "💖"], [/fox/, "🦊"], [/frog/, "🐸"], [/pizza/, "🍕"], [/moon|night/, "🌙"], [/sun|summer/, "🌞"],
];
const palettes: Record<string, [string, string][]> = {
  pop: [["#ff6b4a", "#ffd23f"], ["#7bd389", "#3fa7ff"], ["#ff8fc7", "#ffd23f"], ["#3fa7ff", "#b38cff"]],
  pastel: [["#ffd6e0", "#c9f2e3"], ["#e5dcff", "#ffe8b8"], ["#cfe9ff", "#ffd6e0"], ["#d9f5c6", "#e5dcff"]],
  riso: [["#ff4f79", "#2b59c3"], ["#ffb000", "#ff4f79"], ["#00a676", "#ffb000"], ["#2b59c3", "#00a676"]],
  ink: [["#1d1a2b", "#4b4466"], ["#2e2a40", "#6d6489"], ["#1d1a2b", "#ff6b4a"], ["#3a3352", "#ffd23f"]],
};

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

let n = 0;
export const generate = (prompt: string, style: string, ratio: string): Art[] => {
  const p = prompt.toLowerCase();
  const found = words.filter(([re]) => re.test(p)).map(([, e]) => e);
  const pool = found.length ? found : ["✦", "🌈", "🍭", "🎈"];
  const pal = palettes[style] ?? palettes.pop!;
  const base = hash(prompt + style);
  return [0, 1, 2, 3].map((i) => {
    const h = hash(`${base}-${i}`);
    const [from, to] = pal[(h + i) % pal.length]!;
    return {
      id: `art-${++n}`,
      prompt,
      style,
      ratio,
      emoji: pool[(h >>> 3) % pool.length]!,
      from,
      to,
      shape: (["circle", "squircle", "badge"] as const)[(h >>> 5) % 3]!,
      tilt: ((h >>> 7) % 13) - 6,
    };
  });
};

export const starters = ["A sleepy cat on a lemon", "Cosmic mushroom, glowing", "Dino drinking coffee", "Frog in the rain"];
