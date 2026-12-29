"use client";

import { useEffect, useRef, type ComponentProps, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { CloseButton } from "./close-button";
import { Portal } from "./utilities";

/**
 * ActionBar — a sticker toolbar that slides up from the bottom when items are
 * selected ("3 selected · Move · Delete"). It's a toolbar: Tab reaches it once,
 * arrow keys move between its buttons. The count is announced politely.
 */

export interface ActionBarProps extends Omit<ComponentProps<"div">, "title"> {
  open: boolean;
  /** e.g. "3 selected" */
  title: ReactNode;
  onClose?: () => void;
  closeLabel?: string;
  /** Render in place instead of fixed at the bottom of the screen. */
  inline?: boolean;
  label?: string;
}

export const ActionBar = ({ open, title, onClose, closeLabel = "Clear selection", inline = false, label = "Selection actions", className, children, ...props }: ActionBarProps) => {
  const barRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape" && onClose) {
      e.preventDefault();
      onClose();
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    const items = Array.from(barRef.current?.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]") ?? []);
    const i = items.indexOf(e.target as HTMLElement);
    if (i < 0) return;
    const rtl = barRef.current && getComputedStyle(barRef.current).direction === "rtl";
    const step = (e.key === "ArrowRight") !== Boolean(rtl) ? 1 : -1;
    const next = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (i + step + items.length) % items.length;
    e.preventDefault();
    items.forEach((el, k) => el.setAttribute("tabindex", k === next ? "0" : "-1"));
    items[next]?.focus();
  };

  // roving tabindex: only the first control is a Tab stop
  useEffect(() => {
    if (!open) return;
    const items = Array.from(barRef.current?.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]") ?? []);
    items.forEach((el, k) => el.setAttribute("tabindex", k === 0 ? "0" : "-1"));
  }, [open, children]);

  if (!open) return null;

  const bar = (
    <div
      ref={barRef}
      role="toolbar"
      aria-label={label}
      data-slot="action-bar"
      onKeyDown={handleKeyDown}
      className={cn(
        "flex flex-wrap items-center gap-2 rounded-[20px] border-[4px] border-edge bg-fg p-2 ps-4 text-canvas shadow-sticker-lift",
        "animate-yay-pop-in motion-reduce:animate-none",
        inline ? "w-fit max-w-full" : "fixed bottom-5 left-1/2 z-40 w-[min(40rem,calc(100%-2rem))] -translate-x-1/2",
        className,
      )}
      {...props}
    >
      <span aria-live="polite" className="me-auto min-w-0 truncate font-display font-extrabold">{title}</span>
      <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
      {onClose ? <CloseButton size="sm" variant="sunny" aria-label={closeLabel} onClick={onClose} /> : null}
    </div>
  );

  return inline ? bar : <Portal>{bar}</Portal>;
};
