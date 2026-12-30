"use client";

import { useState } from "react";

/** State that falls back to something else when it's null or undefined. */
export const useDefault = <T,>(fallback: T, initial?: T | null) => {
  const [value, setValue] = useState<T | null | undefined>(initial);
  return [value ?? fallback, setValue] as const;
};
