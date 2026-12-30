"use client";

import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/cn";

const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

/* ---- SwipeActions ------------------------------------------------------------ */

export interface SwipeAction {
  label: string;
  icon?: ReactNode;
  tone?: "danger" | "success" | "accent" | "neutral";
  onSelect: () => void;
}

export interface SwipeActionsProps extends Omit<ComponentProps<"div">, "children"> {
  children: ReactNode;
  /** Revealed by swiping left (end side). */
  actions: SwipeAction[];
}

const tone = { danger: "bg-danger text-on-danger", success: "bg-success text-on-success", accent: "bg-accent text-on-accent", neutral: "bg-fg/15 text-fg" };

/**
 * SwipeActions — swipe a row to reveal actions behind it. They're real buttons:
 * Tab into the row and they slide out, so keyboards never need to swipe.
 */
export const SwipeActions = ({ children, actions, className, ...props }: SwipeActionsProps) => {
  const [x, setX] = useState(0);
  const [open, setOpen] = useState(false);
  const start = useRef<{ x: number; base: number } | null>(null);
  const width = actions.length * 80;
  const shown = start.current ? x : open ? -width : 0;
  return (
    <div
      data-slot="swipe-actions"
      data-open={open ? "" : undefined}
      onFocus={() => setOpen(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      className={cn("relative overflow-hidden rounded-card border-2 border-line bg-surface", className)}
      {...props}
    >
      <div className="absolute inset-y-0 end-0 flex" style={{ width }}>
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={() => {
              a.onSelect();
              setOpen(false);
            }}
            className={cn("flex w-20 flex-col items-center justify-center gap-1 text-xs font-bold [&_svg]:size-5 min-w-0 wrap-anywhere", tone[a.tone ?? "neutral"], focusRing, "focus-visible:-outline-offset-4")}
          >
            {a.icon}
            <span className="line-clamp-2 max-w-full">{a.label}</span>
          </button>
        ))}
      </div>
      <div
        className={cn("relative touch-pan-y bg-surface", !start.current && "transition-transform duration-300 ease-[var(--yay-ease-pop)]")}
        style={{ transform: `translateX(${shown}px)` }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          start.current = { x: e.clientX, base: open ? -width : 0 };
          setX(open ? -width : 0);
        }}
        onPointerMove={(e) => {
          if (!start.current) return;
          const dx = e.clientX - start.current.x;
          if (Math.abs(dx) > 6) (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
          setX(Math.max(-width - 30, Math.min(0, start.current.base + dx)));
        }}
        onPointerUp={() => {
          if (!start.current) return;
          setOpen(x < -width / 2);
          start.current = null;
        }}
        onPointerCancel={() => (start.current = null)}
      >
        {children}
      </div>
    </div>
  );
};

/* ---- TodoTower --------------------------------------------------------------- */

export interface TodoItem {
  id: string;
  text: string;
  done?: boolean;
}

export interface TodoTowerProps extends Omit<ComponentProps<"div">, "onChange"> {
  items: TodoItem[];
  onItemsChange: (items: TodoItem[]) => void;
  label?: string;
  placeholder?: string;
}

const towerTones = ["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success", "bg-sky text-ink", "bg-berry text-[#fff]"];

/** TodoTower — to-dos stack up like stickers; ticking one peels it off the pile. */
export const TodoTower = ({ items, onItemsChange, label = "To-do", placeholder = "Add a to-do…", className, ...props }: TodoTowerProps) => {
  const [draft, setDraft] = useState("");
  const [peeling, setPeeling] = useState<string | null>(null);
  const open = items.filter((i) => !i.done);
  const done = items.length - open.length;
  return (
    <div data-slot="todo-tower" className={cn("flex w-full max-w-sm flex-col gap-4", className)} {...props}>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          onItemsChange([{ id: `${Date.now()}`, text: draft.trim() }, ...items]);
          setDraft("");
        }}
      >
        <input aria-label={`New ${label.toLowerCase()}`} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder} className={cn("h-11 min-w-0 flex-1 rounded-sticker border-2 border-line bg-surface px-3", focusRing)} />
        <button type="submit" className={cn("min-h-11 rounded-sticker border-[3px] border-edge bg-primary px-4 font-display font-extrabold text-on-primary shadow-sticker py-1 min-w-0 wrap-anywhere", focusRing)}>Add</button>
      </form>
      <ul aria-label={label} className="m-0 flex list-none flex-col-reverse p-0">
        {open
          .slice()
          .reverse()
          .map((it, i) => {
            const idx = open.length - 1 - i;
            return (
              <li
                key={it.id}
                className={cn(
                  "-mt-2 first:mt-0 transition-[translate,rotate,opacity] duration-500 ease-[var(--yay-ease-settle)] motion-reduce:transition-none",
                  peeling === it.id && "-translate-y-6 translate-x-24 rotate-12 opacity-0",
                )}
                style={{ rotate: peeling === it.id ? undefined : `${((idx * 37) % 7) - 3}deg`, zIndex: i }}
              >
                <label className={cn("flex cursor-pointer items-center gap-3 rounded-[14px] border-[3px] border-[#fff] px-4 py-3 font-semibold shadow-sticker min-w-0 wrap-anywhere", towerTones[idx % towerTones.length])}>
                  <input
                    type="checkbox"
                    className="size-5 accent-[var(--yay-color-fg)]"
                    onChange={() => {
                      setPeeling(it.id);
                      setTimeout(() => {
                        setPeeling(null);
                        onItemsChange(items.map((x) => (x.id === it.id ? { ...x, done: true } : x)));
                      }, 420);
                    }}
                  />
                  {it.text}
                </label>
              </li>
            );
          })}
      </ul>
      <p className="m-0 text-sm text-fg-muted" aria-live="polite">
        {open.length ? `${open.length} to go` : "All clear — yay!"} · {done} done
      </p>
    </div>
  );
};
