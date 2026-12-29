"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const KEY = "yay-backpill-hidden";

/**
 * "Back to templates" (or to the section or screen) — only when the demo is its own tab, not inside a
 * preview frame. It sits in the bottom-left corner, slides away while you
 * scroll down (so it never sits on a template's own bottom bar), and can be
 * closed for the visit.
 */
export const BackPill = () => {
  const [, kind, slug] = usePathname().match(/^\/demo\/(section|screen)\/([\w-]+)/) ?? [];
  const [show, setShow] = useState(false);
  const [tucked, setTucked] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    try {
      setShow(window.self === window.top && sessionStorage.getItem(KEY) !== "1");
    } catch {
      setShow(false);
    }
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY.current) > 8) setTucked(y > lastY.current && y > 80);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!show) return null;
  return (
    <nav aria-label="YaYKit"
      className="fixed bottom-3 start-3 z-50 flex items-center rounded-pill border-[3px] border-edge bg-fg text-canvas shadow-sticker-lift transition-[translate,opacity] duration-300 data-tucked:pointer-events-none data-tucked:translate-y-[150%] data-tucked:opacity-0 motion-reduce:transition-none"
      style={{ marginBottom: "env(safe-area-inset-bottom, 0px)" }}
      data-tucked={tucked ? "" : undefined}
    >
      <Link
        href={kind ? `/${kind === "screen" ? "ui" : "sections"}/${slug}` : "/templates"}
        className="flex items-center gap-1.5 rounded-pill py-1.5 ps-3 pe-2 font-display text-xs font-bold outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <span aria-hidden="true">←</span> YaYKit demo
      </Link>
      <button
        type="button"
        aria-label="Hide the YaYKit demo button"
        onClick={() => {
          setShow(false);
          try {
            sessionStorage.setItem(KEY, "1");
          } catch {
            /* fine — hidden for this page only */
          }
        }}
        className="me-1 grid size-6 place-items-center rounded-full text-xs opacity-70 outline-none hover:bg-canvas/15 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-focus transition"
      >
        <span aria-hidden="true">✕</span>
      </button>
    </nav>
  );
};
