"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { cn } from "@yaykit/ui";

/* One observer for every card on the page. What starts below the screen waits there, out of sight,
   and plays when it's scrolled to. */
let watcher: IntersectionObserver | undefined;
const watch = () =>
  (watcher ??= new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const el = target as HTMLElement;
      if (isIntersecting) {
        delete el.dataset.wait;
        watcher!.unobserve(el);
      } else el.dataset.wait = "";
    }
  }));

/**
 * Comes into focus: at once on the first screen (plain CSS, so it starts with the first paint), or when
 * it's scrolled to. Without JavaScript, or when printed, everything is simply visible.
 */
export const BlurIn = ({ order = 0, off = false, className, ...props }: ComponentProps<"div"> & { order?: number; off?: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || off) return;
    watch().observe(el);
    return () => {
      watcher?.unobserve(el);
      delete el.dataset.wait;
    };
  }, [off]);
  return <div ref={ref} className={cn(!off && "blur-in", className)} style={{ ["--order" as string]: order }} {...props} />;
};
