"use client";

import * as React from "react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { ChevronDownIcon } from "../lib/icons";

/**
 * Accordion — a stack of paper stickers. The open one lifts off the stack
 * and its chevron sticker flips. Arrow keys move between headers.
 *
 *   <Accordion type="single" collapsible defaultValue="a">
 *     <AccordionItem value="a">
 *       <AccordionTrigger>Question</AccordionTrigger>
 *       <AccordionContent>Answer</AccordionContent>
 *     </AccordionItem>
 *   </Accordion>
 */

export function Accordion({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return (
    <AccordionPrimitive.Root data-slot="accordion" className={cn("flex flex-col gap-3", className)} {...props} />
  );
}

export function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(
        "rounded-[18px] border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker",
        "transition-[box-shadow,translate,rotate] duration-(--yay-duration-base) ease-pop",
        "data-[state=open]:-translate-y-0.5 data-[state=open]:-rotate-[0.4deg] data-[state=open]:shadow-sticker-lift",
        "motion-reduce:transition-none motion-reduce:data-[state=open]:translate-y-0 motion-reduce:data-[state=open]:rotate-0",
        "data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group flex flex-1 items-center justify-between gap-4 rounded-[15px] px-5 py-4 text-start",
          "font-display text-[1.05rem] font-bold leading-snug",
          "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
          "disabled:cursor-not-allowed",
          className,
        )}
        {...props}
      >
        {children}
        <span
          aria-hidden="true"
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-full border-2 border-edge bg-sunken text-fg shadow-sticker",
            "transition-[rotate,background-color,color] duration-(--yay-duration-base) ease-pop",
            "group-hover:bg-accent group-hover:text-on-accent",
            "group-data-[state=open]:rotate-180 group-data-[state=open]:bg-accent group-data-[state=open]:text-on-accent",
            "motion-reduce:transition-colors",
          )}
        >
          <ChevronDownIcon className="size-4" />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className={cn(
        "overflow-hidden",
        "data-[state=open]:animate-yay-accordion-down data-[state=closed]:animate-yay-accordion-up motion-reduce:animate-none",
      )}
      {...props}
    >
      <div className={cn("border-t-2 border-dashed border-line px-5 pb-5 pt-4 leading-relaxed text-fg-muted", className)}>
        {children}
      </div>
    </AccordionPrimitive.Content>
  );
}
