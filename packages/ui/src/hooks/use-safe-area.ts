"use client";

import { useEffect, useState } from "react";

const sides = ["top", "right", "bottom", "left"] as const;

/** The space a phone's notch and home bar take, in pixels. Needs `viewport-fit=cover` in the viewport tag. */
export const useSafeArea = () => {
  const [area, setArea] = useState({ top: 0, right: 0, bottom: 0, left: 0 });
  useEffect(() => {
    const probe = document.createElement("div");
    probe.style.cssText = `position:fixed;visibility:hidden;pointer-events:none;${sides.map((side) => `padding-${side}:env(safe-area-inset-${side},0px)`).join(";")}`;
    document.body.append(probe);
    const read = () => {
      const style = getComputedStyle(probe);
      const px = (value: string) => parseFloat(value) || 0;
      setArea({ top: px(style.paddingTop), right: px(style.paddingRight), bottom: px(style.paddingBottom), left: px(style.paddingLeft) });
    };
    read();
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("resize", read);
      probe.remove();
    };
  }, []);
  return area;
};
