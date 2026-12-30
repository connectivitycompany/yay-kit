"use client";

import { useEffect, useRef } from "react";

/** Writes to the console when a component appears, when `value` changes and when it goes away. */
export const useLogger = (name: string, value?: unknown) => {
  const first = useRef(true);
  useEffect(() => {
    console.log(`${name} appeared`);
    return () => {
      first.current = true;
      console.log(`${name} went away`);
    };
  }, [name]);
  useEffect(() => {
    if (!first.current) console.log(`${name} changed`, value);
    first.current = false;
  }, [name, value]);
};
