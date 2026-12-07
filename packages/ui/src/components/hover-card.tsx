"use client";

import * as React from "react";
import { HoverCard as HoverCardPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { usePortalContainer } from "./utilities";
import { floatingSurface } from "../lib/surfaces";

/**
 * HoverCard — a preview sticker that peels off a link when you hover it.
 *
 * Hover cards only open on mouse hover and keyboard focus of the trigger, and
 * are skipped by screen readers' virtual cursor. Never put anything in one that
 * isn't also reachable another way (e.g. the linked page).
 */

export const HoverCard = HoverCardPrimitive.Root;
export const HoverCardTrigger = HoverCardPrimitive.Trigger;

export function HoverCardContent({
  className,
  align = "center",
  sideOffset = 10,
  children,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal container={usePortalContainer()}>
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={12}
        className={cn(
          floatingSurface,
          "w-72 max-w-[calc(100vw-1.5rem)] origin-(--radix-hover-card-content-transform-origin) p-5",
          className,
        )}
        {...props}
      >
        {children}
        <HoverCardPrimitive.Arrow width={18} height={9} className="-mt-px fill-surface stroke-edge stroke-[3px] [paint-order:stroke]" />
      </HoverCardPrimitive.Content>
    </HoverCardPrimitive.Portal>
  );
}
