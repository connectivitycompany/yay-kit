"use client";

import type { RefObject } from "react";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

/** Several things can lock the same element. It scrolls again when the last one lets go. */
const locks = new Map<HTMLElement, { count: number; release: () => void }>();

const lock = (el: HTMLElement) => {
  const gap = el === document.body ? window.innerWidth - document.documentElement.clientWidth : el.offsetWidth - el.clientWidth;
  const { overflow, paddingRight } = el.style;
  if (gap > 0) el.style.paddingRight = `${parseFloat(getComputedStyle(el).paddingRight || "0") + gap}px`;
  el.style.overflow = "hidden";
  return () => Object.assign(el.style, { overflow, paddingRight });
};

/** Stops the page, or one element, from scrolling while `locked` is true. Keeps the scrollbar's space, so nothing jumps. */
export const useScrollLock = (locked = true, ref?: RefObject<HTMLElement | null>) => {
  useIsomorphicLayoutEffect(() => {
    const el = ref ? ref.current : document.body;
    if (!locked || !el) return;
    const held = locks.get(el) ?? { count: 0, release: lock(el) };
    held.count += 1;
    locks.set(el, held);
    return () => {
      held.count -= 1;
      if (held.count) return;
      held.release();
      locks.delete(el);
    };
  }, [locked, ref]);
};
