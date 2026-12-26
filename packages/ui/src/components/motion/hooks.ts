"use client";

import * as React from "react";

/** True when the OS asks for reduced motion, or an ancestor has data-motion="reduce". */
export function useCalm(ref?: React.RefObject<Element | null>) {
  const [calm, setCalm] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const check = () => setCalm(Boolean(mq?.matches) || Boolean(ref?.current?.closest('[data-motion="reduce"]')));
    check();
    mq?.addEventListener?.("change", check);
    return () => mq?.removeEventListener?.("change", check);
  }, [ref]);
  return calm;
}

/** How much to stretch JS-timed motion (reads --yay-motion-scale). */
export function motionScale(el: Element | null) {
  if (!el) return 1;
  const v = parseFloat(getComputedStyle(el).getPropertyValue("--yay-motion-scale"));
  return Number.isFinite(v) && v > 0 ? v : 1;
}

/** Fires once (or every time) the element scrolls into view. */
export function useInView<T extends Element>(ref: React.RefObject<T | null>, { once = true, margin = "0px 0px -12% 0px", threshold = 0.15 } = {}) {
  const [inView, setInView] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e!.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { rootMargin: margin, threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, margin, threshold]);
  return inView;
}

/** 0 → 1 as an element travels through the viewport (or its own height when `pinned`). */
export function useScrollProgress<T extends HTMLElement>(ref: React.RefObject<T | null>, mode: "through" | "pinned" = "through") {
  const [p, setP] = React.useState(0);
  React.useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const v = mode === "pinned" ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height);
      setP(Math.min(1, Math.max(0, v)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ref, mode]);
  return p;
}

/** Arms an element for an entrance only after hydration, so content is never hidden without JS. */
export function useArmed() {
  const [armed, setArmed] = React.useState(false);
  React.useEffect(() => setArmed(true), []);
  return armed;
}

/**
 * Small deterministic "random" in [0, 1) per index. Integer-only hashing, so the
 * server and every browser get exactly the same numbers (Math.sin can differ in
 * the last digits between engines and break hydration).
 */
export const jitter = (i: number, seed = 1) => {
  let h = Math.imul((i + 1) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(seed + 7, 0xc2b2ae35);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  h = Math.imul(h, 0x297a2d39);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
};

/** The same check as useCalm, for event handlers. */
export const isCalm = (el: Element | null) =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) || Boolean(el?.closest('[data-motion="reduce"]'));

/** Letters as people see them, so 👩‍🚀 and é stay whole. */
export const graphemes = (word: string) =>
  typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(word)].map((s) => s.segment) : [...word];
