"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { Popover, PopoverTrigger } from "./popover";
import { usePortalContainer } from "./utilities";

/**
 * ToggleTip — a little ⓘ sticker you click (or tap) to show a hint.
 * Unlike Tooltip it works on touch screens, and its text is announced through
 * a live region when it opens, so screen-reader users hear it too.
 */

export interface ToggleTipProps extends Omit<ComponentProps<"button">, "content"> {
  content: ReactNode;
  /** Accessible name of the ⓘ button. */
  label?: string;
  side?: "top" | "right" | "bottom" | "left";
}

export const ToggleTip = ({ content, label = "More info", side = "top", className, ...props }: ToggleTipProps) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className={cn(
            "inline-grid size-6 shrink-0 place-items-center rounded-full border-2 border-edge bg-sky align-middle font-display text-xs font-extrabold text-ink shadow-sticker",
            "transition-[rotate,scale] duration-(--yay-duration-base) ease-pop data-[state=open]:rotate-12 data-[state=open]:scale-110",
            "motion-reduce:transition-none",
            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
            className,
          )}
          {...props}
        >
          i
        </button>
      </PopoverTrigger>
      <PopoverPrimitive.Portal container={usePortalContainer()}>
        <PopoverPrimitive.Content
          side={side}
          sideOffset={8}
          collisionPadding={12}
          // keep focus on the button; the text is announced via the live region
          onOpenAutoFocus={(e) => e.preventDefault()}
          className={cn(
            "z-50 max-w-64 origin-(--radix-popover-content-transform-origin) rounded-[12px] border-2 border-edge bg-fg px-3 py-2 text-sm leading-snug wrap-anywhere text-canvas",
            "shadow-[0_0_0_1px_var(--yay-color-cutline),0_8px_16px_-6px_rgb(var(--yay-shadow-ink)/0.4)]",
            "data-[state=open]:animate-yay-pop-in data-[state=closed]:animate-yay-fade-out motion-reduce:animate-none!",
          )}
        >
          <span role="status">{open ? content : null}</span>
          <PopoverPrimitive.Arrow className="-mt-px fill-fg" width={14} height={7} />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </Popover>
  );
};
