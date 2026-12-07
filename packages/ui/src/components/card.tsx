import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/**
 * Card — a big paper sticker. `tilt` gives it a hand-placed angle;
 * `interactive` makes it peel up on hover (use when the whole card is a link).
 */
export const cardVariants = cva(
  [
    "relative flex flex-col gap-4 p-6",
    "bg-surface text-fg rounded-card",
    "border-(length:--yay-edge-width) border-edge shadow-sticker",
  ],
  {
    variants: {
      tilt: {
        none: "",
        left: "-rotate-1",
        right: "rotate-1",
      },
      interactive: {
        true: [
          "transition-[translate,rotate,box-shadow] duration-(--yay-duration-base) ease-pop",
          "hover:-translate-y-1 hover:rotate-0 hover:shadow-sticker-lift",
          "has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-dashed has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-focus",
          "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        ],
        false: "",
      },
    },
    defaultVariants: { tilt: "none", interactive: false },
  },
);

export interface CardProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof cardVariants> {}

export function Card({ className, tilt, interactive, ...props }: CardProps) {
  return (
    <div
      data-slot="card"
      className={cn(cardVariants({ tilt, interactive }), className)}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-header" className={cn("flex flex-col gap-1.5", className)} {...props} />;
}

/** Renders an h3; pass `as="h2"` (or h4) so the card fits the page's heading outline. */
export function CardTitle({ className, as: Tag = "h3", ...props }: React.ComponentProps<"h3"> & { as?: "h2" | "h3" | "h4" }) {
  return (
    <Tag
      data-slot="card-title"
      className={cn("font-display text-xl font-extrabold leading-tight tracking-[-0.02em]", className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-sm leading-relaxed text-fg-muted", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("text-base", className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("mt-auto flex flex-wrap items-center gap-3 pt-2", className)}
      {...props}
    />
  );
}
