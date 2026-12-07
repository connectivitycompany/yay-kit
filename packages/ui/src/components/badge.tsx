import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/** Badge — a tiny sticker slapped on at a slight angle. */
export const badgeVariants = cva(
  [
    "inline-flex w-fit items-center gap-1 whitespace-nowrap",
    "font-display text-xs font-bold uppercase tracking-[0.06em]",
    "h-6 px-2.5 rounded-pill border-2 border-edge",
    "shadow-[0_0_0_1px_var(--yay-color-cutline),0_3px_6px_-3px_rgb(var(--yay-shadow-ink)/0.35)]",
    "[&_svg]:size-3.5",
  ],
  {
    variants: {
      variant: {
        tomato: "bg-primary text-on-primary",
        sunny: "bg-accent text-on-accent",
        mint: "bg-success text-on-success",
        paper: "bg-surface text-fg",
      },
      tilt: {
        left: "-rotate-3",
        right: "rotate-3",
        none: "",
      },
    },
    defaultVariants: { variant: "sunny", tilt: "none" },
  },
);

export interface BadgeProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, tilt, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, tilt }), className)}
      {...props}
    />
  );
}
