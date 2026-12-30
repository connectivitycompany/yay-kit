"use client";

import { useEffect, useState } from "react";

const signs = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"];

/** True after nobody has touched anything for a while. */
export const useIdle = (after = 60_000) => {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const active = () => {
      clearTimeout(timer);
      setIdle(false);
      timer = setTimeout(() => setIdle(true), after);
    };
    active();
    const options = { passive: true, capture: true };
    signs.forEach((sign) => window.addEventListener(sign, active, options));
    return () => {
      clearTimeout(timer);
      signs.forEach((sign) => window.removeEventListener(sign, active, options));
    };
  }, [after]);
  return idle;
};
