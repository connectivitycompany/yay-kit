"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";

/** A box that scrolls sideways when it has to, and only then takes a Tab stop. */
export const ScrollBox = ({ className = "", ...props }: ComponentProps<"div">) => {
  const box = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScrolls(el.scrollWidth > el.clientWidth + 1));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div
      ref={box}
      role={scrolls ? "region" : undefined}
      tabIndex={scrolls ? 0 : undefined}
      className={`overflow-x-auto outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus ${className}`}
      {...props}
    />
  );
};
