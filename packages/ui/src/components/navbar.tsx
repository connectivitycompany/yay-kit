"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useCalm } from "./motion/hooks";

const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

/* ---- FloatingNavbar ---------------------------------------------------------- */

export interface FloatingNavbarProps extends ComponentProps<"header"> {
  /** Hide when scrolling down, show when scrolling up. */
  autoHide?: boolean;
}

/** FloatingNavbar — a pill bar that floats at the top; tucks away as you read, returns when you scroll up. */
export const FloatingNavbar = ({ autoHide = true, className, children, ...props }: FloatingNavbarProps) => {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (autoHide) setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [autoHide]);
  return (
    <header
      data-slot="floating-navbar"
      data-hidden={hidden ? "" : undefined}
      onFocusCapture={() => setHidden(false)}
      className={cn("fixed inset-x-0 top-3 z-40 flex justify-center px-4 transition-[translate] duration-300 ease-[var(--yay-ease-settle)] data-hidden:-translate-y-[150%] motion-reduce:transition-none", className)}
      {...props}
    >
      <div className={cn("flex w-full max-w-4xl flex-wrap items-center gap-2 rounded-[2rem] border-[3px] border-edge bg-surface/90 p-1.5 ps-4 backdrop-blur transition-shadow", scrolled ? "shadow-sticker-lift" : "shadow-sticker")}>{children}</div>
    </header>
  );
};

/* ---- Dock -------------------------------------------------------------------- */

export interface DockItem {
  label: string;
  icon: ReactNode;
  href?: string;
  onSelect?: () => void;
  active?: boolean;
}

export interface DockProps extends Omit<ComponentProps<"nav">, "children"> {
  items: DockItem[];
  label?: string;
  /** Biggest scale when the pointer is right on an icon. */
  magnify?: number;
}

/** Dock — a row of sticker icons that grow as the pointer passes over them, with a name tag on hover/focus. */
export const Dock = ({ items, label = "Dock", magnify = 1.6, className, ...props }: DockProps) => {
  const ref = useRef<HTMLElement>(null);
  const calm = useCalm(ref);
  const [mx, setMx] = useState<number | null>(null);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const scale = (i: number) => {
    if (mx === null || calm) return 1;
    const el = refs.current[i];
    if (!el) return 1;
    const r = el.getBoundingClientRect();
    const d = Math.abs(mx - (r.left + r.width / 2));
    return 1 + (magnify - 1) * Math.max(0, 1 - d / 140);
  };
  return (
    <nav ref={ref} data-slot="dock" aria-label={label} className={cn("inline-flex", className)} onPointerMove={(e) => setMx(e.clientX)} onPointerLeave={() => setMx(null)} {...props}>
      <ul className="m-0 flex list-none items-end gap-2 rounded-[22px] border-[3px] border-edge bg-surface/90 p-2 shadow-sticker-lift backdrop-blur">
        {items.map((it, i) => {
          const s = scale(i);
          const inner = (
            <>
              <span aria-hidden="true" className="grid size-full place-items-center [&_svg]:size-1/2">{it.icon}</span>
              <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[8px] bg-ink px-2 py-0.5 text-xs font-bold text-[#fff] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {it.label}
              </span>
            </>
          );
          const cls = cn(
            "group relative grid size-12 place-items-center rounded-[14px] border-[3px] border-[#fff] shadow-sticker transition-[width,height,translate] duration-150",
            ["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success", "bg-sky text-ink", "bg-berry text-[#fff]"][i % 5],
            focusRing,
          );
          const style = { width: `${3 * s}rem`, height: `${3 * s}rem` };
          return (
            <li
              key={it.label}
              ref={(el) => {
                refs.current[i] = el;
              }}
              className="relative flex flex-col items-center"
            >
              {it.href ? (
                <a href={it.href} aria-label={it.label} aria-current={it.active ? "page" : undefined} className={cls} style={style}>{inner}</a>
              ) : (
                <button type="button" aria-label={it.label} aria-pressed={it.active} onClick={it.onSelect} className={cls} style={style}>{inner}</button>
              )}
              {it.active ? <span aria-hidden="true" className="mt-1 size-1.5 rounded-full bg-fg" /> : null}
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
