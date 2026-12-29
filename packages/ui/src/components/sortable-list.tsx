"use client";

import {
  Fragment,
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

/**
 * SortableList — reorder items by dragging the grip, or with the keyboard:
 * focus a grip, press Space to pick the item up, ↑/↓ to move it, Space to drop
 * or Escape to put it back. Every move is announced to screen readers.
 */

export interface SortableListProps<T> extends Omit<ComponentProps<"ul">, "children" | "onChange"> {
  items: T[];
  getKey: (item: T) => string;
  /** Plain-text name used in announcements and the grip's label. */
  getLabel: (item: T) => string;
  renderItem: (item: T, state: { dragging: boolean; index: number }) => ReactNode;
  onReorder: (items: T[]) => void;
  label: string;
  labels?: {
    grip?: (name: string) => string;
    picked?: (name: string, pos: number, n: number) => string;
    moved?: (name: string, pos: number, n: number) => string;
    dropped?: (name: string, pos: number, n: number) => string;
    cancelled?: (name: string) => string;
    instructions?: string;
  };
}

const move = <T,>(arr: T[], from: number, to: number) => {
  const next = arr.slice();
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it!);
  return next;
};

export const SortableList = <T,>({ items, getKey, getLabel, renderItem, onReorder, label, labels: l, className, ...props }: SortableListProps<T>) => {
  const labels = {
    grip: (n: string) => `Reorder ${n}`,
    picked: (n: string, p: number, t: number) => `Picked up ${n}. Position ${p} of ${t}. Use the arrow keys to move, Space to drop, Escape to cancel.`,
    moved: (n: string, p: number, t: number) => `${n} moved to position ${p} of ${t}.`,
    dropped: (n: string, p: number, t: number) => `${n} dropped at position ${p} of ${t}.`,
    cancelled: (n: string) => `Reorder cancelled. ${n} is back where it was.`,
    instructions: "Press Space to pick up an item, arrow keys to move it, Space again to drop.",
    ...l,
  };
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const startOrder = useRef<T[] | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const gripRefs = useRef(new Map<string, HTMLButtonElement>());
  const hintId = useId();
  const n = items.length;

  // keep focus on the moving item's grip after each reorder
  useEffect(() => {
    if (grabbed) gripRefs.current.get(grabbed)?.focus();
  }, [items, grabbed]);

  const keyDown = (e: ReactKeyboardEvent, item: T, index: number) => {
    const key = getKey(item);
    const name = getLabel(item);
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (grabbed === key) {
        setGrabbed(null);
        startOrder.current = null;
        setAnnounce(labels.dropped(name, index + 1, n));
      } else {
        startOrder.current = items;
        setGrabbed(key);
        setAnnounce(labels.picked(name, index + 1, n));
      }
      return;
    }
    if (grabbed !== key) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (startOrder.current) onReorder(startOrder.current);
      startOrder.current = null;
      setGrabbed(null);
      setAnnounce(labels.cancelled(name));
      return;
    }
    const to = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: n - 1 }[e.key as "ArrowUp"];
    if (to === undefined) return;
    e.preventDefault();
    if (to < 0 || to >= n || to === index) return;
    onReorder(move(items, index, to));
    setAnnounce(labels.moved(name, to + 1, n));
  };

  // pointer dragging: live reorder as the pointer crosses neighbours' midpoints
  const drag = useRef<{ key: string; pointerId: number } | null>(null);
  const pointerDown = (e: ReactPointerEvent<HTMLButtonElement>, item: T) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { key: getKey(item), pointerId: e.pointerId };
    startOrder.current = items;
    setGrabbed(getKey(item));
  };
  const pointerMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || !listRef.current) return;
    const rows = Array.from(listRef.current.children) as HTMLElement[];
    const from = items.findIndex((i) => getKey(i) === d.key);
    let to = from;
    rows.forEach((row, i) => {
      const r = row.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      if (i < from && e.clientY < mid) to = Math.min(to, i);
      if (i > from && e.clientY > mid) to = Math.max(to, i);
    });
    if (to !== from) onReorder(move(items, from, to));
  };
  const pointerUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const index = items.findIndex((i) => getKey(i) === d.key);
    const item = items[index];
    setGrabbed(null);
    startOrder.current = null;
    if (item) setAnnounce(labels.dropped(getLabel(item), index + 1, n));
  };

  return (
    <>
      <ul
        ref={listRef}
        data-slot="sortable-list"
        aria-label={label}
        aria-describedby={hintId}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        className={cn("m-0 flex list-none flex-col gap-2 p-0", className)}
        {...props}
      >
        {items.map((item, index) => {
          const key = getKey(item);
          const dragging = grabbed === key;
          return (
            <li
              key={key}
              data-dragging={dragging ? "" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-[16px] border-2 border-line bg-surface p-2 pe-3",
                "transition-[rotate,box-shadow,border-color,scale] duration-(--yay-duration-base) ease-pop",
                "data-dragging:z-10 data-dragging:-rotate-1 data-dragging:scale-[1.02] data-dragging:border-[3px] data-dragging:border-edge data-dragging:shadow-sticker-lift motion-reduce:data-dragging:rotate-0 motion-reduce:data-dragging:scale-100",
              )}
            >
              <button
                ref={(el) => {
                  if (el) gripRefs.current.set(key, el);
                  else gripRefs.current.delete(key);
                }}
                type="button"
                aria-label={labels.grip(getLabel(item))}
                aria-pressed={dragging}
                aria-describedby={hintId}
                onKeyDown={(e) => keyDown(e, item, index)}
                onPointerDown={(e) => pointerDown(e, item)}
                onBlur={() => {
                  if (grabbed === key && !drag.current) {
                    setGrabbed(null);
                    startOrder.current = null;
                  }
                }}
                className={cn(
                  "grid h-9 w-7 shrink-0 cursor-grab touch-none place-items-center rounded-[9px] text-fg-muted",
                  "hover:bg-fg/6 hover:text-fg aria-pressed:cursor-grabbing aria-pressed:bg-accent aria-pressed:text-on-accent",
                  "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
                )}
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
                  {[6, 12, 18].map((y) => (
                    <Fragment key={y}>
                      <circle cx="9" cy={y} r="1.8" />
                      <circle cx="15" cy={y} r="1.8" />
                    </Fragment>
                  ))}
                </svg>
              </button>
              <div className="min-w-0 flex-1">{renderItem(item, { dragging, index })}</div>
            </li>
          );
        })}
      </ul>
      <p id={hintId} className="sr-only">{labels.instructions}</p>
      <p className="sr-only" aria-live="assertive">{announce}</p>
    </>
  );
};
