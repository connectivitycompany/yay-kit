"use client";

import { useState } from "react";

/** State for an object, where you only pass what changed. */
export const useObjectState = <T extends object>(initial: T) => {
  const [state, setState] = useState(initial);
  const change = (part: Partial<T> | ((was: T) => Partial<T>)) => setState((was) => ({ ...was, ...(typeof part === "function" ? part(was) : part) }));
  return [state, change, () => setState(initial)] as const;
};
