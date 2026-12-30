import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/** Badge — a tiny sticker slapped on at a slight angle. */
export const badgeVariants = cva(
  [
    "inline-flex w-fit max-w-full shrink-0 items-center gap-1 wrap-anywhere in-[table]:wrap-break-word",
    "font-display text-xs font-bold uppercase tracking-[0.06em]",
    "h-fit min-h-6 px-2.5 rounded-[min(var(--yay-radius-pill),0.875rem)] border-2 border-edge",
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
  extends ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {}

export const Badge = ({ className, variant, tilt, ...props }: BadgeProps) => (
  <span
    data-slot="badge"
    className={cn(badgeVariants({ variant, tilt }), className)}
    {...props}
  />
);
