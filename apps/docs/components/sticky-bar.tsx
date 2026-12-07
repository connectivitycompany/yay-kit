"use client";

import * as React from "react";

/** Pins its child to the top of the page and draws a crisp line under it once the page has scrolled. */
export function StickyBar({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = React.useState(false);
  React.useEffect(() => {
    const update = () => setScrolled(window.scrollY > 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <div
      data-sticky-header=""
      data-scrolled={scrolled ? "" : undefined}
      className="sticky top-0 z-30 border-b border-transparent bg-canvas transition-[border-color] duration-200 data-scrolled:border-line"
    >
      {children}
    </div>
  );
}
