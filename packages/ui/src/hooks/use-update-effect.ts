"use client";

import { useEffect, useRef, type DependencyList, type EffectCallback } from "react";

/** An effect that skips the first render and only runs on changes. */
export const useUpdateEffect = (effect: EffectCallback, deps?: DependencyList) => {
  const mounted = useRef(false);
  // Strict Mode mounts twice in development, and both count as the first time
  useEffect(() => () => void (mounted.current = false), []);
  useEffect(() => {
    if (mounted.current) return effect();
    mounted.current = true;
  }, deps);
};
