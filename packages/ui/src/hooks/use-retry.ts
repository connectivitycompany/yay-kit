"use client";

import { useEffect, useState } from "react";
import { useEventCallback } from "./use-event-callback";

/** Tries something until it works. `grow: 2` waits twice as long after each miss. It's a miss when it returns false or throws. */
export const useRetry = (attempt: () => boolean | Promise<boolean>, { every = 1000, max = 10, grow = 1, on = true } = {}) => {
  const [state, setState] = useState({ tries: 0, done: false });
  const latest = useEventCallback(attempt);
  useEffect(() => {
    if (!on) return;
    let stopped = false, timer: ReturnType<typeof setTimeout>;
    setState({ tries: 0, done: false });
    const go = async (tries: number, wait: number) => {
      let done = false;
      try {
        done = await latest();
      } catch {
        /* a miss */
      }
      if (stopped) return;
      setState({ tries, done });
      if (!done && tries < max) timer = setTimeout(() => void go(tries + 1, wait * grow), wait);
    };
    void go(1, every);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [on, every, max, grow, latest]);
  return { ...state, gaveUp: !state.done && state.tries >= max };
};
