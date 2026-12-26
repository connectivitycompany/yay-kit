"use client";

import * as React from "react";
import { Collapsible as CollapsiblePrimitive } from "radix-ui";
import { cn } from "../lib/cn";

/**
 * Collapsible — one section that opens and closes. Bring your own trigger
 * (usually a Button with asChild); the content unrolls smoothly.
 * For several stacked sections, use Accordion.
 */

export const Collapsible = CollapsiblePrimitive.Root;
export const CollapsibleTrigger = CollapsiblePrimitive.Trigger;

export function CollapsibleContent({
  className,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Content>) {
  return (
    <CollapsiblePrimitive.Content
      data-slot="collapsible-content"
      className={cn(
        "overflow-hidden",
        "data-[state=open]:animate-yay-collapsible-down data-[state=closed]:animate-yay-collapsible-up motion-reduce:animate-none!",
        className,
      )}
      {...props}
    />
  );
}
