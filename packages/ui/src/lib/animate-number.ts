/** Counts from one number to another and hands you each step. Returns a function that stops it. Jumps to the end for people who asked for less motion. */
export const animateNumber = (from: number, to: number, onStep: (value: number) => void, { duration = 800 } = {}) => {
  if (duration <= 0 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    onStep(to);
    return () => {};
  }
  let start: number | undefined;
  const step = (now: number) => {
    // the first frame's own time, so two clocks are never compared
    start ??= now;
    const part = Math.min(1, (now - start) / duration);
    onStep(part === 1 ? to : from + (to - from) * (1 - (1 - part) ** 3));
    if (part < 1) frame = requestAnimationFrame(step);
  };
  let frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
};
