"use client";

import { useCallback, useState } from "react";

/** On or off. `toggle()` flips it, and it's safe to hand straight to `onClick`. `set` picks a side. */
export const useToggle = (initial = false) => {
  const [on, set] = useState(initial);
  const toggle = useCallback(() => set((was) => !was), []);
  return [on, toggle, set] as const;
};
