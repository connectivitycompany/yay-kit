"use client";

import { useCallback, useSyncExternalStore } from "react";

const listen = (changed: () => void) => {
  window.addEventListener("scroll", changed, { passive: true });
  return () => window.removeEventListener("scroll", changed);
};

/** How far the page is scrolled, and a way to scroll it. It jumps instead of gliding for people who asked for less motion. */
export const useWindowScroll = () => {
  const x = useSyncExternalStore(listen, () => Math.round(window.scrollX), () => 0);
  const y = useSyncExternalStore(listen, () => Math.round(window.scrollY), () => 0);
  const scrollTo = useCallback((to: { x?: number; y?: number }) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ left: to.x, top: to.y, behavior: calm ? "auto" : "smooth" });
  }, []);
  return { x, y, scrollTo };
};
