"use client";

import * as React from "react";
import { Tooltip as TooltipPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { usePortalContainer } from "./utilities";

/**
 * Tooltip — a little ink note stuck next to the trigger.
 *
 *   <Tooltip content="Copy link"><Button size="icon">…</Button></Tooltip>
 *
 * Opens on hover and keyboard focus, closes on Escape. Wrap many tooltips in one
 * <TooltipProvider> to share the open delay; a standalone Tooltip brings its own.
 */

export function TooltipProvider({
  delayDuration = 250,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />;
}

export interface TooltipProps
  extends Omit<React.ComponentProps<typeof TooltipPrimitive.Root>, "children"> {
  content: React.ReactNode;
  children: React.ReactElement;
  side?: React.ComponentProps<typeof TooltipPrimitive.Content>["side"];
  align?: React.ComponentProps<typeof TooltipPrimitive.Content>["align"];
  contentClassName?: string;
}

export function Tooltip({
  content,
  children,
  side = "top",
  align = "center",
  contentClassName,
  ...rootProps
}: TooltipProps) {
  return (
    <TooltipProvider>
      <TooltipPrimitive.Root {...rootProps}>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal container={usePortalContainer()}>
          <TooltipPrimitive.Content
            data-slot="tooltip"
            side={side}
            align={align}
            sideOffset={10}
            collisionPadding={12}
            className={cn(
              "z-50 max-w-64 origin-(--radix-tooltip-content-transform-origin)",
              "rounded-[10px] border-2 border-edge bg-fg px-3 py-1.5",
              "font-display text-sm font-bold text-canvas text-balance",
              "shadow-[0_0_0_1px_var(--yay-color-cutline),0_8px_16px_-6px_rgb(var(--yay-shadow-ink)/0.4)]",
              "data-[state=delayed-open]:animate-yay-pop-in data-[state=instant-open]:animate-yay-fade-in data-[state=closed]:animate-yay-fade-out",
              "motion-reduce:animate-none",
              contentClassName,
            )}
          >
            {content}
            <TooltipPrimitive.Arrow className="-mt-px fill-fg" width={14} height={7} />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipProvider>
  );
}
