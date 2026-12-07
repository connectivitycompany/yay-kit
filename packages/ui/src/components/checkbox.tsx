"use client";

import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { CheckIcon, MinusIcon } from "../lib/icons";
import { useFieldControl } from "./field";

/** Checkbox — a small square sticker; the check lands like a rubber stamp. */
export function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  const controlProps = useFieldControl(props);
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer grid size-6 shrink-0 place-items-center rounded-[8px]",
        "border-[2.5px] border-edge bg-surface text-on-primary",
        "[box-shadow:inset_0_0_0_2px_var(--yay-color-line),var(--yay-shadow-sticker)]",
        "transition-[background-color,box-shadow,scale] duration-(--yay-duration-quick) ease-pop",
        "hover:scale-105 active:scale-95 motion-reduce:hover:scale-100 motion-reduce:active:scale-100",
        "data-[state=checked]:bg-primary data-[state=checked]:shadow-sticker",
        "data-[state=indeterminate]:bg-accent data-[state=indeterminate]:text-on-accent data-[state=indeterminate]:shadow-sticker",
        "aria-invalid:[box-shadow:inset_0_0_0_2px_var(--yay-color-danger),var(--yay-shadow-sticker)]",
        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
        "disabled:cursor-not-allowed disabled:opacity-45",
        className,
      )}
      {...controlProps}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="group grid place-items-center animate-yay-stamp motion-reduce:animate-none"
      >
        <CheckIcon className="size-4 group-data-[state=indeterminate]:hidden" />
        <MinusIcon className="hidden size-4 group-data-[state=indeterminate]:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
