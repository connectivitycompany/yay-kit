"use client";

import { useCallback, useRef } from "react";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

/** A function that never changes, but always runs your newest code. Call it from events and timers, not while rendering. */
export const useEventCallback = <A extends unknown[], R>(run: (...args: A) => R) => {
  const latest = useRef(run);
  useIsomorphicLayoutEffect(() => {
    latest.current = run;
  });
  return useCallback((...args: A) => latest.current(...args), []);
};
