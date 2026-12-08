"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { focusPanelOnPointerOpen } from "../lib/input-modality";
import { usePortalContainer } from "./utilities";
import { floatingSurface } from "../lib/surfaces";

/**
 * Popover — a sticker that pops off the trigger, with an arrow tab pointing back at it.
 * Focus moves inside on open; Escape or outside-click closes and returns focus.
 */

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;
export const PopoverClose = PopoverPrimitive.Close;

export interface PopoverContentProps
  extends React.ComponentProps<typeof PopoverPrimitive.Content> {
  /** Show the little pointer tab. Default true. */
  arrow?: boolean;
}

export function PopoverContent({
  className,
  children,
  align = "center",
  sideOffset = 10,
  arrow = true,
  onOpenAutoFocus,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal container={usePortalContainer()}>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={12}
        className={cn(
          floatingSurface,
          "w-80 max-w-[calc(100vw-1.5rem)] origin-(--radix-popover-content-transform-origin) p-5",
          className,
        )}
        {...props}
        onOpenAutoFocus={(e) => {
          onOpenAutoFocus?.(e);
          focusPanelOnPointerOpen(e);
        }}
      >
        {children}
        {arrow ? (
          <PopoverPrimitive.Arrow
            width={18}
            height={9}
            className="-mt-px fill-surface stroke-edge stroke-[3px] [paint-order:stroke]"
          />
        ) : null}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
