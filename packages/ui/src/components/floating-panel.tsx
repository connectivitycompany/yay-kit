"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { CloseButton } from "./close-button";
import { Portal } from "./utilities";

/**
 * FloatingPanel — a non-modal window you can drag, resize and minimise,
 * like a sticker you can move around the screen. The page stays usable behind it.
 *
 * Keyboard: focus the title bar and use arrows to move it (Shift = 40px);
 * focus the corner grip and use arrows to resize. Escape closes.
 */

export interface FloatingPanelProps extends Omit<ComponentProps<"div">, "title"> {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  defaultPosition?: { x: number; y: number };
  defaultSize?: { width: number; height: number };
  minSize?: { width: number; height: number };
  /** Render in place (absolute inside a positioned parent) instead of fixed on the page. */
  inline?: boolean;
}

export const FloatingPanel = ({
  open,
  onOpenChange,
  title,
  defaultPosition = { x: 48, y: 48 },
  defaultSize = { width: 340, height: 260 },
  minSize = { width: 220, height: 140 },
  inline = false,
  className,
  children,
  ...props
}: FloatingPanelProps) => {
  const [pos, setPos] = useState(defaultPosition);
  const [size, setSize] = useState(defaultSize);
  const [minimized, setMinimized] = useState(false);
  const [dragging, setDragging] = useState<null | "move" | "resize">(null);
  const start = useRef({ x: 0, y: 0, px: 0, py: 0, w: 0, h: 0 });
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => {
      const el = panelRef.current;
      // Don't steal focus from something already inside the panel.
      if (el && !el.contains(document.activeElement)) el.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [open]);

  const bounds = () => {
    const parent = inline ? panelRef.current?.offsetParent : null;
    const w = parent ? (parent as HTMLElement).clientWidth : window.innerWidth;
    const h = parent ? (parent as HTMLElement).clientHeight : window.innerHeight;
    return { w, h };
  };
  const clampPos = (x: number, y: number) => {
    const { w, h } = bounds();
    return { x: Math.min(Math.max(0, x), Math.max(0, w - 80)), y: Math.min(Math.max(0, y), Math.max(0, h - 48)) };
  };
  const clampSize = (width: number, height: number) => ({
    width: Math.max(minSize.width, Math.min(width, bounds().w)),
    height: Math.max(minSize.height, Math.min(height, bounds().h)),
  });

  const onPointerDown = (kind: "move" | "resize", e: ReactPointerEvent) => {
    if ((e.target as HTMLElement).closest("button") && kind === "move") return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y, w: size.width, h: size.height };
    setDragging(kind);
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - start.current.x, dy = e.clientY - start.current.y;
    if (dragging === "move") setPos(clampPos(start.current.px + dx, start.current.py + dy));
    else setSize(clampSize(start.current.w + dx, start.current.h + dy));
  };

  const keyMove = (e: ReactKeyboardEvent, kind: "move" | "resize") => {
    const step = e.shiftKey ? 40 : 10;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key as "ArrowLeft"];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    if (kind === "move") setPos((p) => clampPos(p.x + d[0]!, p.y + d[1]!));
    else setSize((s) => clampSize(s.width + d[0]!, s.height + d[1]!));
  };

  if (!open) return null;

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      tabIndex={-1}
      data-slot="floating-panel"
      data-dragging={dragging ? "" : undefined}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onOpenChange?.(false);
        }
      }}
      onPointerMove={onPointerMove}
      onPointerUp={() => setDragging(null)}
      onPointerCancel={() => setDragging(null)}
      className={cn(
        inline ? "absolute" : "fixed",
        "yay-popup z-40 flex flex-col overflow-hidden rounded-[20px] border-[4px] border-edge bg-surface text-fg shadow-sticker-lift outline-none",
        "animate-yay-pop-in motion-reduce:animate-none",
        "data-dragging:-rotate-1 data-dragging:shadow-[0_0_0_1px_var(--yay-color-cutline),0_26px_40px_-12px_rgb(var(--yay-shadow-ink)/0.45)] motion-reduce:data-dragging:rotate-0",
        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
        className,
      )}
      style={{ left: pos.x, top: pos.y, width: size.width, height: minimized ? "auto" : size.height, touchAction: "none" }}
      {...props}
    >
      <div
        onPointerDown={(e) => onPointerDown("move", e)}
        className={cn(
          "flex shrink-0 cursor-grab select-none items-center gap-2 border-b-2 border-dashed border-line bg-sunken py-2 ps-2.5 pe-2 outline-none",
          "has-[[data-grip]:focus-visible]:bg-accent/40 data-dragging:cursor-grabbing",
        )}
      >
        {/* The grip is the keyboard handle, so the title bar itself never wraps the minimise button. */}
        <span
          role="button"
          tabIndex={0}
          data-grip=""
          aria-roledescription="drag handle"
          aria-label={`Move ${typeof title === "string" ? title : "panel"} — use the arrow keys`}
          onKeyDown={(e) => keyMove(e, "move")}
          className="grid grid-cols-2 gap-0.5 rounded-[6px] p-1.5 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus"
        >
          {Array.from({ length: 6 }, (_, i) => <span key={i} aria-hidden="true" className="size-1 rounded-full bg-fg opacity-50" />)}
        </span>
        <span id={titleId} className="min-w-0 flex-1 truncate font-display font-extrabold">{title}</span>
        <button
          type="button"
          onClick={() => setMinimized((m) => !m)}
          aria-label={minimized ? "Expand panel" : "Minimise panel"}
          aria-expanded={!minimized}
          className="grid size-8 place-items-center rounded-full outline-none hover:bg-fg/8 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
            {minimized ? <path d="M6 12h12M12 6v12" /> : <path d="M6 12h12" />}
          </svg>
        </button>
        {onOpenChange ? <CloseButton size="sm" variant="ghost" onClick={() => onOpenChange(false)} aria-label="Close panel" /> : null}
      </div>

      {!minimized ? (
        <>
          <div className="min-h-0 flex-1 overflow-auto p-4">{children}</div>
          <div
            role="button"
            tabIndex={0}
            aria-label="Resize panel — use the arrow keys"
            onPointerDown={(e) => onPointerDown("resize", e)}
            onKeyDown={(e) => keyMove(e, "resize")}
            className="absolute bottom-0 end-0 grid size-6 cursor-nwse-resize place-items-center rounded-tl-[10px] outline-none focus-visible:bg-accent"
          >
            <svg viewBox="0 0 12 12" className="size-3 text-fg-muted" aria-hidden="true">
              <path d="M11 4 4 11M11 8 8 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </div>
        </>
      ) : null}
    </div>
  );

  return inline ? panel : <Portal>{panel}</Portal>;
};
