"use client";

import { useEffect, useState } from "react";

/** The value once it has stopped changing for a moment. For searching while someone types. */
export const useDebounce = <T,>(value: T, delay = 300) => {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
};
