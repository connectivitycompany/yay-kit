"use client";

import { useEffect, useRef } from "react";

/** True only the first time a component draws. */
export const useIsFirstRender = () => {
  const first = useRef(true);
  useEffect(() => {
    first.current = false;
  }, []);
  return first.current;
};
