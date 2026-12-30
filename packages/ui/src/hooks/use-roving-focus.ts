"use client";

import { useRef, useState, type KeyboardEvent } from "react";

/** One Tab stop for a group of buttons, with the arrow keys inside it. Spread `itemProps(i)` on each. Follows right-to-left pages. */
export const useRovingFocus = (count: number, { orientation = "horizontal", loop = true }: { orientation?: "horizontal" | "vertical"; loop?: boolean } = {}) => {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLElement | null)[]>([]);
  const current = Math.min(active, Math.max(0, count - 1));
  const go = (to: number) => {
    const next = loop ? (to + count) % count : Math.min(count - 1, Math.max(0, to));
    setActive(next);
    items.current[next]?.focus();
  };
  const itemProps = (index: number) => ({
    ref: (el: HTMLElement | null) => {
      items.current[index] = el;
    },
    tabIndex: index === current ? 0 : -1,
    onFocus: () => setActive(index),
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      const [back, next] = orientation === "vertical" ? ["ArrowUp", "ArrowDown"] : rtl ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
      const to = { [back!]: index - 1, [next!]: index + 1, Home: 0, End: count - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      go(to);
    },
  });
  return { active: current, setActive, itemProps };
};
