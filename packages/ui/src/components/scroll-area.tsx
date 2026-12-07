"use client";

import * as React from "react";
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui";
import { cn } from "../lib/cn";

/**
 * ScrollArea — a scroll region with a chunky pill scrollbar that matches the kit.
 * Native scrolling (wheel, touch, keyboard) is kept; only the bar is custom.
 * Give the viewport a name with `aria-label` if it holds a meaningful list.
 */

export function ScrollArea({
  className,
  children,
  orientation = "vertical",
  "aria-label": ariaLabel,
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.Root> & { orientation?: "vertical" | "horizontal" | "both" }) {
  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" className={cn("relative overflow-hidden", className)} {...props}>
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        aria-label={ariaLabel}
        tabIndex={ariaLabel ? 0 : undefined}
        role={ariaLabel ? "region" : undefined}
        className="size-full rounded-[inherit] outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:-outline-offset-3 focus-visible:outline-focus"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      {orientation !== "horizontal" ? <ScrollBar orientation="vertical" /> : null}
      {orientation !== "vertical" ? <ScrollBar orientation="horizontal" /> : null}
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

export function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "flex touch-none select-none p-0.5 transition-colors",
        orientation === "vertical" ? "h-full w-3.5 border-s-2 border-dashed border-line" : "h-3.5 flex-col border-t-2 border-dashed border-line",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-pill border-2 border-edge bg-fg-muted/60 shadow-[0_0_0_1px_var(--yay-color-cutline)] transition-colors hover:bg-primary"
      />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  );
}
