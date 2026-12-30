"use client";

import { useCallback, useEffect, useRef } from "react";

/** A function that says whether the component is still on the page, for after an `await`. */
export const useIsMounted = () => {
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  return useCallback(() => mounted.current, []);
};
