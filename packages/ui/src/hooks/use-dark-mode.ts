"use client";

import type { RefObject } from "react";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";
import { useMediaQuery } from "./use-media-query";
import { useStored } from "./use-stored";

export type DarkModeChoice = "system" | "light" | "dark";

/** Light, dark or whatever the device uses, remembered for next time. Sets `data-theme` on the page, or on `ref`. */
export const useDarkMode = ({ key = "yay-dark-mode", ref }: { key?: string; ref?: RefObject<HTMLElement | null> } = {}) => {
  const [mode, setMode] = useStored<DarkModeChoice>("localStorage", key, "system");
  const system = useMediaQuery("(prefers-color-scheme: dark)");
  const dark = mode === "system" ? system : mode === "dark";
  useIsomorphicLayoutEffect(() => {
    const el = ref ? ref.current : document.documentElement;
    if (el) el.dataset.theme = dark ? "dark" : "light";
  }, [dark, ref]);
  return { dark, mode, setMode, toggle: () => setMode(dark ? "light" : "dark") };
};
