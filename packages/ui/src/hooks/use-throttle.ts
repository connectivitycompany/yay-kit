"use client";

import { useEffect, useRef, useState } from "react";

/** The value, updated at most once every so many milliseconds. The last one always arrives. */
export const useThrottle = <T,>(value: T, every = 200) => {
  const [shown, setShown] = useState(value);
  const last = useRef(0);
  useEffect(() => {
    const timer = setTimeout(() => {
      last.current = Date.now();
      setShown(value);
    }, Math.max(0, every - (Date.now() - last.current)));
    return () => clearTimeout(timer);
  }, [value, every]);
  return shown;
};
