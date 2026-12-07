"use client";

import * as React from "react";
import { cn } from "../lib/cn";

/**
 * Table — rows and columns on a paper sticker. The header sits in a sunken
 * strip, rows are split by cut lines, hovered rows get a stroke of highlighter,
 * and selected rows (`data-state="selected"`) stay highlighted.
 *
 * Sortable columns: give TableHead `sort` + `onSort` and it renders a real
 * button and the right aria-sort.
 */

export function Table({ className, containerClassName, ...props }: React.ComponentProps<"table"> & { containerClassName?: string }) {
  // A table wider than its box scrolls sideways; then the box joins the tab order so keyboard users can scroll it too.
  const box = React.useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = React.useState(false);
  React.useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1 && !el.closest(".sr-only"));
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);
  return (
    <div
      ref={box}
      data-slot="table-container"
      tabIndex={scrolls ? 0 : undefined}
      className={cn(
        "relative w-full overflow-x-auto rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus [.sr-only_&]:overflow-visible",
        containerClassName,
      )}
    >
      <table data-slot="table" className={cn("w-full caption-bottom border-collapse text-sm", className)} {...props} />
    </div>
  );
}

export function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("bg-sunken", className)} {...props} />;
}

export function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn("[&_tr:last-child]:border-0", className)} {...props} />;
}

export function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t-2 border-dashed border-line bg-sunken/60 font-display font-bold", className)}
      {...props}
    />
  );
}

export function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b-2 border-dashed border-line transition-colors",
        "[tbody_&]:hover:bg-accent/15 data-[state=selected]:bg-accent/30",
        className,
      )}
      {...props}
    />
  );
}

export type SortDirection = "ascending" | "descending" | "none";

export interface TableHeadProps extends React.ComponentProps<"th"> {
  /** Makes the header a sort button. */
  sort?: SortDirection;
  onSort?: () => void;
}

export function TableHead({ className, sort, onSort, children, scope = "col", ...props }: TableHeadProps) {
  const sortable = sort !== undefined;
  return (
    <th
      data-slot="table-head"
      scope={scope}
      aria-sort={sortable ? sort : undefined}
      className={cn(
        "h-11 whitespace-nowrap px-4 text-start align-middle font-display text-xs font-bold uppercase tracking-[0.08em] text-fg-muted",
        "[&:has([role=checkbox])]:w-10 [&:has([role=checkbox])]:pe-0",
        className,
      )}
      {...props}
    >
      {sortable ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            "-mx-2 inline-flex items-center gap-1.5 rounded-[8px] px-2 py-1 uppercase tracking-[0.08em] transition-colors hover:bg-fg/6 hover:text-fg",
            sort !== "none" && "text-fg",
            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
          )}
        >
          {children}
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 9l4-4 4 4" className={sort === "descending" ? "opacity-25" : undefined} />
            <path d="M16 15l-4 4-4-4" className={sort === "ascending" ? "opacity-25" : undefined} />
          </svg>
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn("px-4 py-3 align-middle [&:has([role=checkbox])]:w-10 [&:has([role=checkbox])]:pe-0", className)}
      {...props}
    />
  );
}

export function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return <caption data-slot="table-caption" className={cn("px-4 py-3 text-sm text-fg-muted", className)} {...props} />;
}
