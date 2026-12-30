"use client";

import { useEffect, useState, type RefObject } from "react";

/** "up" or "down", for headers that hide on the way down. Moves shorter than `threshold` pixels don't count. */
export const useScrollDirection = ({ threshold = 8, ref }: { threshold?: number; ref?: RefObject<HTMLElement | null> } = {}) => {
  const [direction, setDirection] = useState<"up" | "down" | null>(null);
  useEffect(() => {
    const box = ref?.current;
    const top = () => Math.max(0, box ? box.scrollTop : window.scrollY);
    let last = top();
    const check = () => {
      const now = top();
      if (Math.abs(now - last) < threshold) return;
      setDirection(now > last ? "down" : "up");
      last = now;
    };
    const target = box ?? window;
    target.addEventListener("scroll", check, { passive: true });
    return () => target.removeEventListener("scroll", check);
  }, [threshold, ref]);
  return direction;
};
