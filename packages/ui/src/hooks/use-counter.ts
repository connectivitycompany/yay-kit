"use client";

import { useState } from "react";

/** A number with a smallest and a biggest value. */
export const useCounter = (initial = 0, { min = -Infinity, max = Infinity, step = 1 } = {}) => {
  const [count, setCount] = useState(initial);
  const change = (next: (was: number) => number) => setCount((was) => Math.min(max, Math.max(min, next(was))));
  return {
    count,
    up: () => change((was) => was + step),
    down: () => change((was) => was - step),
    set: (value: number) => change(() => value),
    reset: () => setCount(initial),
    atMin: count <= min,
    atMax: count >= max,
  };
};
