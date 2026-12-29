import { useEffect, useState, type RefObject } from "react";

/**
 * True while the box has more to show than fits. Give it `tabIndex={scrolls ? 0 : undefined}` so
 * keyboard users can scroll it, without an extra Tab stop when everything is already visible.
 * Pass `key` when the box itself comes and goes, so it is measured again.
 */
export const useScrolls = (ref: RefObject<HTMLElement | null>, key?: unknown) => {
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const check = () => setScrolls((el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) && !el.closest(".sr-only"));
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [ref, key]);
  return scrolls;
};
