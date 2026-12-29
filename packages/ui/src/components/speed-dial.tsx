"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";

/**
 * SpeedDial — one round sticker button that fans out into a few quick actions.
 * Each action keeps a visible label (no hover-only tooltips), so it works on
 * touch and for everyone. Arrow keys move between actions, Escape folds it back.
 */

export interface SpeedDialAction {
  label: string;
  icon: ReactNode;
  onSelect?: () => void;
}

export interface SpeedDialProps extends Omit<ComponentProps<"div">, "children"> {
  /** Names the main button, e.g. "Quick actions". */
  label: string;
  actions: SpeedDialAction[];
  /** Which way the actions fan out. */
  direction?: "up" | "down" | "left" | "right";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Main button icon; a plus that turns into × by default. */
  icon?: ReactNode;
}

const tones = ["bg-accent text-on-accent", "bg-success text-on-success", "bg-sky text-ink", "bg-berry text-[#fff]", "bg-surface text-fg"];

export const SpeedDial = ({
  label,
  actions,
  direction = "up",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  icon,
  className,
  ...props
}: SpeedDialProps) => {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listId = useId();

  const setOpen = (o: boolean) => {
    if (openProp === undefined) setInner(o);
    onOpenChange?.(o);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const root = triggerRef.current?.parentElement;
      if (root && !root.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const vertical = direction === "up" || direction === "down";

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (!open) return;
    const all = [triggerRef.current, ...itemRefs.current.slice(0, actions.length)];
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const flip = (k: string) => ({ ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" })[k] ?? k;
    const away = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" }[direction];
    const key = rtl ? flip(e.key) : e.key;
    const toward = { ArrowUp: "ArrowDown", ArrowDown: "ArrowUp", ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" }[away];
    const step = key === away ? 1 : key === toward ? -1 : 0;
    if (!step || i < 0) return;
    e.preventDefault();
    // index 0 is the main button; higher indexes sit further along the fan
    const next = Math.min(all.length - 1, Math.max(0, i + step));
    all[next]?.focus();
  };

  const flex = { up: "flex-col-reverse", down: "flex-col", left: "flex-row-reverse", right: "flex-row" }[direction];
  const labelSide = vertical ? "end-full me-3" : direction === "left" || direction === "right" ? "bottom-full mb-2 left-1/2 -translate-x-1/2" : "";

  return (
    <div data-slot="speed-dial" data-state={open ? "open" : "closed"} onKeyDown={onKeyDown} className={cn("relative inline-flex items-center gap-3", flex, className)} {...props}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className={cn(
          "relative z-10 grid size-14 shrink-0 place-items-center rounded-full border-[4px] border-edge bg-primary text-on-primary shadow-sticker-lift",
          "transition-[background-color,box-shadow] duration-(--yay-duration-base) hover:bg-primary-hover active:shadow-sticker-press",
          "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
        )}
      >
        <span aria-hidden="true" className={cn("grid place-items-center transition-[rotate] duration-(--yay-duration-base) ease-pop motion-reduce:transition-none", open && "rotate-[135deg]")}>
          {icon ?? (
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          )}
        </span>
      </button>

      <ul id={listId} hidden={!open} className={cn("m-0 flex list-none items-center gap-3 p-0", flex)}>
        {actions.map((a, i) => (
          <li
            key={a.label}
            className="relative flex animate-yay-pop-in items-center motion-reduce:animate-none"
            style={{ animationDelay: `${i * 35}ms` }}
          >
            <button
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              type="button"
              onClick={() => {
                a.onSelect?.();
                setOpen(false);
                triggerRef.current?.focus();
              }}
              className={cn(
                "peer grid size-11 place-items-center rounded-full border-[3px] border-edge shadow-sticker [&_svg]:size-5",
                i % 2 ? "rotate-6" : "-rotate-6",
                "transition-[rotate] duration-(--yay-duration-base) ease-pop focus-visible:rotate-0 motion-reduce:rotate-0",
                "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
                tones[i % tones.length],
              )}
            >
              <span aria-hidden="true" className="grid place-items-center">{a.icon}</span>
              <span className="sr-only">{a.label}</span>
            </button>
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute whitespace-nowrap rounded-[8px] border-2 border-edge bg-fg px-2 py-0.5 font-display text-xs font-bold text-canvas shadow-sticker",
                labelSide,
              )}
            >
              {a.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
