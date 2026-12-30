"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";

const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus";

export interface KanbanCard {
  id: string;
  title: string;
  [key: string]: unknown;
}
export interface KanbanColumn {
  id: string;
  title: string;
  cards: KanbanCard[];
}

export interface KanbanProps extends Omit<ComponentProps<"div">, "onChange"> {
  columns: KanbanColumn[];
  onColumnsChange: (columns: KanbanColumn[]) => void;
  renderCard?: (card: KanbanCard) => ReactNode;
  label: string;
}

const tones = ["bg-sky", "bg-accent", "bg-primary", "bg-success", "bg-berry"];

const moveCard = (cols: KanbanColumn[], cardId: string, toCol: number, toIndex: number) => {
  const next = cols.map((c) => ({ ...c, cards: [...c.cards] }));
  let card: KanbanCard | undefined;
  for (const c of next) {
    const i = c.cards.findIndex((x) => x.id === cardId);
    if (i >= 0) [card] = c.cards.splice(i, 1);
  }
  if (!card) return cols;
  next[toCol]!.cards.splice(Math.min(toIndex, next[toCol]!.cards.length), 0, card);
  return next;
};
const locate = (cols: KanbanColumn[], id: string) => {
  for (let c = 0; c < cols.length; c++) {
    const i = cols[c]!.cards.findIndex((x) => x.id === id);
    if (i >= 0) return { c, i };
  }
  return null;
};

/**
 * Kanban — columns of cards you drag between. Keyboard: focus a card's grip,
 * Space to pick up, arrows to move (↑↓ in a column, ←→ across), Space to drop,
 * Escape to put it back. Every move is announced.
 */
export const Kanban = ({ columns, onColumnsChange, renderCard, label, className, ...props }: KanbanProps) => {
  const [held, setHeld] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const before = useRef<KanbanColumn[] | null>(null);
  const grips = useRef(new Map<string, HTMLButtonElement>());
  const drag = useRef<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (held) grips.current.get(held)?.focus();
  }, [columns, held]);

  const where = (cols: KanbanColumn[], id: string) => {
    const l = locate(cols, id)!;
    return `${cols[l.c]!.title}, position ${l.i + 1} of ${cols[l.c]!.cards.length}`;
  };

  const key = (e: ReactKeyboardEvent, card: KanbanCard) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (held === card.id) {
        setHeld(null);
        before.current = null;
        setAnnounce(`${card.title} dropped in ${where(columns, card.id)}.`);
      } else {
        before.current = columns;
        setHeld(card.id);
        setAnnounce(`Picked up ${card.title}. Arrow keys move it, Space drops, Escape cancels.`);
      }
      return;
    }
    if (held !== card.id) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (before.current) onColumnsChange(before.current);
      setHeld(null);
      setAnnounce(`Move cancelled.`);
      return;
    }
    const l = locate(columns, card.id)!;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const h = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key as "ArrowRight"];
    const v = { ArrowDown: 1, ArrowUp: -1 }[e.key as "ArrowDown"];
    let next: KanbanColumn[] | null = null;
    if (h) {
      const c = l.c + h;
      if (c >= 0 && c < columns.length) next = moveCard(columns, card.id, c, l.i);
    } else if (v) {
      const i = l.i + v;
      if (i >= 0 && i < columns[l.c]!.cards.length) next = moveCard(columns, card.id, l.c, i);
    }
    if (h || v) e.preventDefault();
    if (next) {
      onColumnsChange(next);
      setAnnounce(`${card.title}: ${where(next, card.id)}.`);
    }
  };

  const pointerMove = (e: ReactPointerEvent) => {
    const id = drag.current;
    if (!id) return;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-kanban-col]");
    if (!el) return;
    const c = Number(el.dataset.kanbanCol);
    const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-kanban-card]")).filter((x) => x.dataset.kanbanCard !== id);
    let i = cards.findIndex((x) => {
      const r = x.getBoundingClientRect();
      return e.clientY < r.top + r.height / 2;
    });
    if (i < 0) i = cards.length;
    const l = locate(columns, id);
    if (l && (l.c !== c || l.i !== i)) onColumnsChange(moveCard(columns, id, c, i));
  };

  return (
    <div
      ref={root}
      data-slot="kanban"
      role="group"
      aria-label={label}
      onPointerMove={pointerMove}
      onPointerUp={() => {
        if (drag.current) {
          const id = drag.current;
          drag.current = null;
          setHeld(null);
          const card = columns.flatMap((c) => c.cards).find((c) => c.id === id);
          if (card) setAnnounce(`${card.title} dropped in ${where(columns, id)}.`);
        }
      }}
      className={cn("flex gap-4 overflow-x-auto pb-2", className)}
      {...props}
    >
      {columns.map((col, ci) => (
        <section key={col.id} data-kanban-col={ci} aria-labelledby={`${col.id}-h`} className="flex w-72 shrink-0 flex-col gap-3 rounded-card border-2 border-line bg-sunken p-3">
          <h3 id={`${col.id}-h`} className="m-0 flex items-center gap-2 px-1 font-display text-sm font-extrabold">
            <span aria-hidden="true" className={cn("size-3 rounded-full border-2 border-edge", tones[ci % tones.length])} />
            {col.title}
            <span className="ms-auto rounded-[min(var(--yay-radius-pill),0.875rem)] bg-surface px-2 text-xs tabular-nums text-fg-muted">{col.cards.length}</span>
          </h3>
          <ul className="m-0 flex min-h-16 list-none flex-col gap-2 p-0">
            {col.cards.map((card) => {
              const isHeld = held === card.id;
              return (
                <li
                  key={card.id}
                  data-kanban-card={card.id}
                  className={cn(
                    "flex items-start gap-2 rounded-[14px] border-2 border-line bg-surface p-3 transition-[rotate,box-shadow,border-color] duration-300",
                    isHeld && "z-10 -rotate-2 border-[3px] border-edge shadow-sticker-lift motion-reduce:rotate-0",
                  )}
                >
                  <button
                    ref={(el) => {
                      if (el) grips.current.set(card.id, el);
                      else grips.current.delete(card.id);
                    }}
                    type="button"
                    aria-label={`Move ${card.title}`}
                    aria-pressed={isHeld}
                    onKeyDown={(e) => key(e, card)}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return;
                      e.preventDefault();
                      drag.current = card.id;
                      setHeld(card.id);
                    }}
                    className={cn("grid h-8 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-[8px] text-fg-muted hover:bg-fg/6 aria-pressed:bg-accent aria-pressed:text-on-accent", focusRing)}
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
                  <div className="min-w-0 flex-1">{renderCard ? renderCard(card) : <p className="m-0 font-semibold">{card.title}</p>}</div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <p className="sr-only" aria-live="assertive">{announce}</p>
    </div>
  );
};
