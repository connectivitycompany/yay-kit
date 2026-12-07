import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/**
 * Spinner — the dashed "cut here" line, turning.
 * Announces its label to screen readers via role="status".
 */
export const spinnerVariants = cva(
  "inline-block shrink-0 rounded-full border-dashed animate-yay-spin motion-reduce:[animation-duration:4s]",
  {
    variants: {
      size: {
        sm: "size-4 border-2",
        md: "size-6 border-[3px]",
        lg: "size-10 border-4",
      },
      tone: {
        current: "border-current",
        primary: "border-primary",
        muted: "border-fg-muted",
      },
    },
    defaultVariants: { size: "md", tone: "current" },
  },
);

export interface SpinnerProps
  extends Omit<React.ComponentProps<"span">, "children">,
    VariantProps<typeof spinnerVariants> {
  /** Text for assistive tech. */
  label?: string;
}

export function Spinner({ className, size, tone, label = "Loading", ...props }: SpinnerProps) {
  return (
    <span role="status" data-slot="spinner" className="inline-flex" {...props}>
      <span aria-hidden="true" className={cn(spinnerVariants({ size, tone }), className)} />
      <span className="sr-only">{label}</span>
    </span>
  );
}
