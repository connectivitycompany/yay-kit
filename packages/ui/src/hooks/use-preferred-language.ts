"use client";

import { useSyncExternalStore } from "react";

const listen = (changed: () => void) => {
  window.addEventListener("languagechange", changed);
  return () => window.removeEventListener("languagechange", changed);
};

/** The language someone set in their browser, like "pt-BR". */
export const usePreferredLanguage = (initial = "en") => useSyncExternalStore(listen, () => navigator.language || initial, () => initial);
