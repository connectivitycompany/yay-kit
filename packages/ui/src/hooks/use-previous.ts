"use client";

import { useState } from "react";

/** The value before the last change. Undefined until it has changed once. */
export const usePrevious = <T,>(value: T): T | undefined => {
  const [seen, setSeen] = useState<{ now: T; before?: T }>({ now: value });
  if (Object.is(seen.now, value)) return seen.before;
  setSeen({ now: value, before: seen.now });
  return seen.now;
};
