"use client";

import { useEffect, useRef } from "react";

/** How often a component has drawn, to find the ones that draw too much. */
export const useRenderCount = () => {
  const count = useRef(0);
  useEffect(() => {
    count.current += 1;
  });
  return count.current + 1;
};
