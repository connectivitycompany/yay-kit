"use client";

import { useEffect, useState, type ReactNode } from "react";

export const StickyBar = ({ children }: { children: ReactNode }) => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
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
};
