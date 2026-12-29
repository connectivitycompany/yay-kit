"use client";

import type { ComponentProps } from "react";
import { Switch as SwitchPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { useFieldControl } from "./field";

/**
 * Switch — a round sticker that rolls along its track.
 * The thumb turns a half-turn as it travels, so the little notch shows the motion.
 */
export const Switch = ({ className, ...props }: ComponentProps<typeof SwitchPrimitive.Root>) => {
  const controlProps = useFieldControl(props);
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "group/switch peer relative inline-flex h-8 w-[3.6rem] shrink-0 items-center rounded-pill p-[3px]",
        "border-[2.5px] border-edge bg-[color-mix(in_oklab,var(--yay-color-fg)_16%,var(--yay-color-surface))]",
        "[box-shadow:inset_0_2px_3px_rgb(var(--yay-shadow-ink)/0.12),var(--yay-shadow-sticker)]",
        "transition-[background-color] duration-(--yay-duration-base) ease-settle",
        "data-[state=checked]:bg-success",
        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
        "disabled:cursor-not-allowed disabled:opacity-45",
        className,
      )}
      {...controlProps}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none relative block size-[1.45rem] rounded-full border-2 border-edge bg-surface",
          "shadow-[0_0_0_1px_var(--yay-color-cutline),0_3px_5px_-2px_rgb(var(--yay-shadow-ink)/0.4)]",
          "transition-[translate,rotate,width] duration-(--yay-duration-base) ease-pop",
          // travel = track width − thumb − (2 × border + 2 × padding)
          "data-[state=checked]:translate-x-[calc(3.6rem-1.45rem-11px)] data-[state=checked]:rotate-180",
          "rtl:data-[state=checked]:-translate-x-[calc(3.6rem-1.45rem-11px)]",
          // squashes a little while pressed, toward the middle
          "group-active/switch:w-[1.75rem] group-active/switch:data-[state=checked]:translate-x-[calc(3.6rem-1.75rem-11px)]",
          "rtl:group-active/switch:data-[state=checked]:-translate-x-[calc(3.6rem-1.75rem-11px)]",
          "motion-reduce:transition-none",
          // notch
          "after:absolute after:left-1/2 after:top-[3px] after:h-[5px] after:w-[3px] after:-translate-x-1/2 after:rounded-full after:bg-fg-muted/60",
        )}
      />
    </SwitchPrimitive.Root>
  );
};
