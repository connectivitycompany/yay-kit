"use client";

import { useLayoutEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { ChevronRightIcon } from "../lib/icons";
import { buttonVariants } from "./button";
import { isCalm, motionScale } from "./motion/hooks";

/**
 * Pagination — page numbers as small stickers; the current page is slapped on
 * in tomato. Long ranges collapse to "…" around the current page.
 *
 *   <Pagination count={20} page={page} onPageChange={setPage} />
 *
 * For link-based paging (good for SEO), pass `getHref={(p) => `?page=${p}`}`.
 */

export type PageItem = number | "ellipsis-start" | "ellipsis-end";

/** Works out which page numbers to show. Exported so you can build your own UI. */
export const getPageItems = (page: number, count: number, siblings = 1): PageItem[] => {
  // Always the same number of slots (first, last, current ± siblings, two gaps),
  // so the bar doesn't change width while paging.
  const slots = siblings * 2 + 5;
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (count <= slots) return range(1, count);

  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, count);
  // only collapse when it hides 2+ pages — "…" standing in for one page is silly
  const gapLeft = left > 3;
  const gapRight = right < count - 2;
  const edge = siblings * 2 + 3;

  if (!gapLeft && gapRight) return [...range(1, edge), "ellipsis-end", count];
  if (gapLeft && !gapRight) return [1, "ellipsis-start", ...range(count - edge + 1, count)];
  return [1, "ellipsis-start", ...range(left, right), "ellipsis-end", count];
};

export interface PaginationProps extends Omit<ComponentProps<"nav">, "onChange"> {
  /** Total number of pages. */
  count: number;
  /** Current page, 1-based. */
  page: number;
  onPageChange?: (page: number) => void;
  /** Render real links instead of buttons. */
  getHref?: (page: number) => string;
  siblingCount?: number;
  labels?: { previous?: string; next?: string; page?: (p: number) => string };
}

export const Pagination = ({
  count,
  page,
  onPageChange,
  getHref,
  siblingCount = 1,
  labels,
  className,
  "aria-label": ariaLabel = "Pagination",
  ...props
}: PaginationProps) => {
  const items = getPageItems(page, count, siblingCount);
  const list = useRef<HTMLUListElement>(null);
  const seat = useRef<{ x: number; y: number } | null>(null);

  // the current page's sticker travels from the old number to the new one
  useLayoutEffect(() => {
    const spot = list.current?.querySelector<HTMLElement>("[data-page-sticker]");
    const li = spot?.closest("li");
    if (!spot || !li) return;
    const from = seat.current;
    const to = { x: li.offsetLeft, y: li.offsetTop };
    seat.current = to;
    if (!from || (from.x === to.x && from.y === to.y) || isCalm(spot)) return;
    spot.animate?.([{ translate: `${from.x - to.x}px ${from.y - to.y}px` }, { translate: "0 0" }], { duration: 340 * motionScale(spot), easing: "cubic-bezier(0.34, 1.25, 0.64, 1)" });
  }, [page, count]);

  const pageLabel = labels?.page ?? ((p: number) => `Page ${p}`);

  // a render helper, not a component: keeps the same DOM nodes between renders so focus survives
  const control = ({
    target,
    disabled,
    current,
    label,
    children,
    className: cls,
  }: {
    target: number;
    disabled?: boolean;
    current?: boolean;
    label: string;
    children: ReactNode;
    className?: string;
  }) => {
    const inside = current ? (
      <>
        <span
          aria-hidden="true"
          data-page-sticker=""
          className="absolute -inset-[3px] -z-10 -rotate-3 rounded-[11px] border-(length:--yay-edge-width) border-edge bg-primary shadow-sticker"
        />
        {children}
      </>
    ) : (
      children
    );
    const styles = cn(
      buttonVariants({ variant: current ? "solid" : "paper", size: "sm" }),
      "min-w-9 px-2.5 tabular-nums",
      current && "pointer-events-none z-10 border-transparent bg-transparent shadow-none",
      cls,
    );
    if (getHref && !disabled) {
      return (
        <a href={getHref(target)} aria-label={label} aria-current={current ? "page" : undefined} className={styles}>
          {inside}
        </a>
      );
    }
    return (
      <button
        type="button"
        aria-label={label}
        aria-current={current ? "page" : undefined}
        disabled={disabled}
        onClick={() => onPageChange?.(target)}
        className={styles}
      >
        {inside}
      </button>
    );
  };

  return (
    <nav data-slot="pagination" aria-label={ariaLabel} className={cn("flex justify-center", className)} {...props}>
      <ul ref={list} className="relative flex flex-wrap items-center gap-2">
        <li>
          {control({
            target: page - 1,
            disabled: page <= 1,
            label: labels?.previous ?? "Previous page",
            className: "px-3",
            children: (
              <>
                <ChevronRightIcon className="rotate-180 rtl:rotate-0" />
                <span className="hidden sm:inline">Previous</span>
              </>
            ),
          })}
        </li>
        {items.map((item) =>
          typeof item === "number" ? (
            <li key={item}>
              {control({ target: item, current: item === page, label: pageLabel(item), children: item })}
            </li>
          ) : (
            <li key={item} aria-hidden="true" className="grid w-6 place-items-center font-bold tracking-widest text-fg-muted">
              ···
            </li>
          ),
        )}
        <li>
          {control({
            target: page + 1,
            disabled: page >= count,
            label: labels?.next ?? "Next page",
            className: "px-3",
            children: (
              <>
                <span className="hidden sm:inline">Next</span>
                <ChevronRightIcon className="rtl:rotate-180" />
              </>
            ),
          })}
        </li>
      </ul>
    </nav>
  );
};
