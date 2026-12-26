"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { Tooltip as TooltipPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { usePortalContainer } from "./utilities";

/**
 * Tooltip — a little ink note stuck next to the trigger.
 *
 *   <Tooltip content="Copy link"><Button size="icon">…</Button></Tooltip>
 *
 * Opens on hover and keyboard focus, closes on Escape. Tooltips warm up: once one
 * has opened, the next one along a toolbar shows at once. <TooltipProvider> sets
 * the first delay for everything inside it.
 */

const DELAY = 250;
/** Moving on to another tooltip this soon after the last one skips the wait. */
const WARM_FOR = 300;
const SharedDelay = React.createContext<number | null>(null);
let openNow = 0;
let lastClosed = -Infinity;
const isWarm = () => openNow > 0 || performance.now() - lastClosed < WARM_FOR;

export function TooltipProvider({
  delayDuration = DELAY,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <SharedDelay.Provider value={delayDuration}>
      <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />
    </SharedDelay.Provider>
  );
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
  delayDuration,
  onOpenChange,
  ...rootProps
}: TooltipProps) {
  const shared = React.useContext(SharedDelay);
  const [warm, setWarm] = React.useState(false);
  const isOpen = React.useRef(false);
  const track = React.useCallback((open: boolean) => {
    if (open === isOpen.current) return;
    isOpen.current = open;
    openNow += open ? 1 : -1;
    if (!open) lastClosed = performance.now();
  }, []);
  // a tooltip that disappears while open still counts as closed
  React.useEffect(() => () => track(false), [track]);
  return (
    <TooltipPrimitive.Provider delayDuration={shared ?? DELAY}>
      <TooltipPrimitive.Root
        delayDuration={warm ? 0 : delayDuration}
        onOpenChange={(open) => {
          track(open);
          onOpenChange?.(open);
        }}
        {...rootProps}
      >
        {/* flushed at once, so the delay is already right when the pointer first moves */}
        <TooltipPrimitive.Trigger asChild onPointerEnter={() => flushSync(() => setWarm(isWarm()))}>
          {children}
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal container={usePortalContainer()}>
          <TooltipPrimitive.Content
            data-slot="tooltip"
            data-warm={warm ? "" : undefined}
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
              "data-warm:animate-none motion-reduce:animate-none!",
              contentClassName,
            )}
          >
            {content}
            <TooltipPrimitive.Arrow className="-mt-px fill-fg" width={14} height={7} />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
