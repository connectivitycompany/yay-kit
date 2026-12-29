"use client";

import type { ComponentProps } from "react";
import { Progress as ProgressPrimitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/**
 * Progress — a candy-striped fill inside a sunken sticker track.
 * Pass `value={null}` for "working on it" when you can't measure progress.
 */

const fillTone = {
  primary: "bg-primary",
  sunny: "bg-accent",
  mint: "bg-success",
} as const;

export const progressVariants = cva(
  "relative w-full overflow-hidden rounded-pill border-edge bg-sunken shadow-[inset_0_2px_3px_rgb(var(--yay-shadow-ink)/0.12),var(--yay-shadow-sticker)]",
  {
    variants: {
      size: {
        sm: "h-3 border-2",
        md: "h-5 border-[3px]",
        lg: "h-7 border-[3px]",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface ProgressProps
  extends Omit<ComponentProps<typeof ProgressPrimitive.Root>, "value">,
    VariantProps<typeof progressVariants> {
  /** 0–max, or null for indeterminate. */
  value?: number | null;
  tone?: keyof typeof fillTone;
  /** Animate the stripes. Off automatically under reduced motion. */
  animated?: boolean;
}

export const Progress = ({
  className,
  value = null,
  max = 100,
  size,
  tone = "mint",
  animated = true,
  ...props
}: ProgressProps) => {
  const indeterminate = value === null;
  const pct = indeterminate ? 0 : Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      max={max}
      className={cn(progressVariants({ size }), className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full rounded-pill",
          fillTone[tone],
          "bg-[repeating-linear-gradient(-45deg,transparent_0_7px,rgb(255_255_255/0.22)_7px_14px)] bg-size-[28px_100%]",
          animated && !indeterminate && "animate-yay-stripes motion-reduce:animate-none",
          indeterminate
            ? "w-2/5 animate-yay-indeterminate motion-reduce:w-full motion-reduce:animate-none"
            : "transition-[width] duration-500 ease-settle",
        )}
        style={indeterminate ? undefined : { width: `${pct}%` }}
      />
    </ProgressPrimitive.Root>
  );
};
