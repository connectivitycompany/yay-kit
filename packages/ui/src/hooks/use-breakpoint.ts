"use client";

import { useSyncExternalStore } from "react";

/** Tailwind's own widths. */
const tailwind = { sm: "40rem", md: "48rem", lg: "64rem", xl: "80rem", "2xl": "96rem" };

const listen = (changed: () => void) => {
  window.addEventListener("resize", changed);
  return () => window.removeEventListener("resize", changed);
};

/** The biggest Tailwind breakpoint that fits: "base", "sm", "md", "lg", "xl" or "2xl". Pass your own widths, smallest first. */
export const useBreakpoint = <T extends string = keyof typeof tailwind>(widths: Record<T, string> = tailwind as Record<T, string>): T | "base" =>
  useSyncExternalStore<T | "base">(
    listen,
    () => (Object.keys(widths) as T[]).reverse().find((name) => window.matchMedia(`(min-width: ${widths[name]})`).matches) ?? "base",
    () => "base",
  );
