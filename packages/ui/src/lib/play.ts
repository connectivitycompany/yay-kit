export const calm = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
export const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus";

/** A fair whole number from 0 up to (not including) n. */
export const chance = (n: number) => {
  const c = globalThis.crypto;
  if (!c?.getRandomValues) return Math.floor(Math.random() * n);
  const box = new Uint32Array(1), top = Math.floor(4294967296 / n) * n;
  do c.getRandomValues(box); while (box[0]! >= top);
  return box[0]! % n;
};
