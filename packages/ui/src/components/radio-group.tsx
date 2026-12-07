"use client";

import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { selectFocusedRadioOnArrow } from "../lib/radio-arrow-fix";

/** RadioGroup — round stickers; picking one stamps a dot into it. Arrow keys move between items. */
export function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn("grid gap-3", className)}
      {...props}
      onKeyDown={(e) => {
        props.onKeyDown?.(e);
        selectFocusedRadioOnArrow(e);
      }}
    />
  );
}

export function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "peer grid size-6 shrink-0 place-items-center rounded-full",
        "border-[2.5px] border-edge bg-surface",
        "[box-shadow:inset_0_0_0_2px_var(--yay-color-line),var(--yay-shadow-sticker)]",
        "transition-[box-shadow,scale] duration-(--yay-duration-quick) ease-pop",
        "hover:scale-105 active:scale-95 motion-reduce:hover:scale-100 motion-reduce:active:scale-100",
        "data-[state=checked]:shadow-sticker",
        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
        "disabled:cursor-not-allowed disabled:opacity-45",
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="block size-3 rounded-full bg-primary animate-yay-stamp motion-reduce:animate-none"
      />
    </RadioGroupPrimitive.Item>
  );
}
