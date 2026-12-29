"use client";

import type { ComponentProps } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { anchored } from "../lib/anchored";
import { cn } from "../lib/cn";
import { focusPanelOnPointerOpen } from "../lib/input-modality";
import { usePortalContainer } from "./utilities";
import { floatingSurface } from "../lib/surfaces";

/**
 * Popover — a sticker that pops off the trigger, with an arrow tab pointing back at it.
 * Focus moves inside on open; Escape or outside-click closes and returns focus.
 */

const { Root, useAnchor } = anchored<ComponentProps<typeof PopoverPrimitive.Root>>(PopoverPrimitive.Root);

/** Closes by itself when its button leaves the page. */
export const Popover = Root;
export const PopoverTrigger = ({ ref, ...props }: ComponentProps<typeof PopoverPrimitive.Trigger>) => <PopoverPrimitive.Trigger ref={useAnchor(ref)} {...props} />;
export const PopoverAnchor = ({ ref, ...props }: ComponentProps<typeof PopoverPrimitive.Anchor>) => <PopoverPrimitive.Anchor ref={useAnchor(ref, "anchor")} {...props} />;
export const PopoverClose = PopoverPrimitive.Close;

export interface PopoverContentProps
  extends ComponentProps<typeof PopoverPrimitive.Content> {
  /** Show the little pointer tab. Default true. */
  arrow?: boolean;
}

export const PopoverContent = ({
  className,
  children,
  align = "center",
  sideOffset = 10,
  arrow = true,
  onOpenAutoFocus,
  ...props
}: PopoverContentProps) => (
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
