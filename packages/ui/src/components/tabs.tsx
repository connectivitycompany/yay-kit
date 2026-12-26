"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { cn } from "../lib/cn";

/**
 * Tabs — a tray of labels; the active one is peeled up into a sticker.
 * Arrow keys move between tabs, Home/End jump to the ends.
 */

export function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-5 data-[orientation=vertical]:flex-row", className)}
      {...props}
    />
  );
}

export function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "relative inline-flex w-fit max-w-full items-center gap-1 rounded-[18px] bg-sunken p-1.5",
        "shadow-[inset_0_2px_4px_rgb(var(--yay-shadow-ink)/0.1)]",
        "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex h-10 select-none items-center justify-center gap-2 whitespace-nowrap px-4",
        "rounded-[12px] border-[3px] border-transparent",
        "font-display text-[0.95rem] font-bold text-fg-muted",
        "transition-[background-color,color,rotate,box-shadow,border-color] duration-(--yay-duration-base) ease-pop",
        "hover:text-fg",
        "data-[state=active]:border-edge data-[state=active]:bg-surface data-[state=active]:text-fg data-[state=active]:shadow-sticker",
        "data-[state=active]:-rotate-[1.5deg] motion-reduce:data-[state=active]:rotate-0",
        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
        "disabled:pointer-events-none disabled:opacity-45",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "flex-1 rounded-[14px] outline-none",
        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus",
        "data-[state=active]:animate-yay-fade-in motion-reduce:animate-none!",
        className,
      )}
      {...props}
    />
  );
}
