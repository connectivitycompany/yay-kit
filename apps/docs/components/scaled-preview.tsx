"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Shows a full-size block shrunk to fit its card — a live miniature.
 * It's inert and hidden from screen readers; the card's link is the real control.
 */
export function ScaledPreview({ children, width = 1200, height = 760 }: { children: React.ReactNode; width?: number; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e!.contentRect.width / width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={ref} aria-hidden="true" className="relative w-full overflow-hidden" style={{ height: height * scale }}>
      <div inert className="pointer-events-none absolute left-0 top-0 origin-top-left p-10" style={{ width, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
