import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/**
 * Status — a tiny dot sticker with a label (Online, Busy…).
 * The label is always shown (or given to screen readers), so colour is never
 * the only signal. `pulse` adds a soft ring for live states.
 */

const dotTone = {
  online: "bg-success",
  busy: "bg-danger",
  away: "bg-accent",
  offline: "bg-fg-muted/50",
  info: "bg-sky",
} as const;

export const statusVariants = cva("inline-flex items-center gap-2 font-medium text-fg", {
  variants: {
    size: { sm: "text-xs", md: "text-sm" },
  },
  defaultVariants: { size: "md" },
});

export interface StatusProps extends React.ComponentProps<"span">, VariantProps<typeof statusVariants> {
  tone: keyof typeof dotTone;
  pulse?: boolean;
  /** Hide the label visually but keep it for screen readers. */
  hideLabel?: boolean;
}

export function Status({ tone, pulse = false, hideLabel = false, size, className, children, ...props }: StatusProps) {
  return (
    <span data-slot="status" data-tone={tone} className={cn(statusVariants({ size }), className)} {...props}>
      <span aria-hidden="true" className="relative grid place-items-center">
        {pulse ? (
          <span className={cn("absolute size-full rounded-full animate-ping opacity-60 motion-reduce:hidden", dotTone[tone])} />
        ) : null}
        <span
          className={cn(
            "relative rounded-full border-2 border-edge shadow-[0_0_0_1px_var(--yay-color-cutline)]",
            size === "sm" ? "size-2.5" : "size-3",
            dotTone[tone],
          )}
        />
      </span>
      <span className={hideLabel ? "sr-only" : undefined}>{children}</span>
    </span>
  );
}
