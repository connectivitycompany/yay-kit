import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";
import { CloseIcon } from "../lib/icons";

/**
 * CloseButton — the round × sticker. Spins a quarter turn on hover.
 * Has an accessible name by default ("Close"); change it with aria-label.
 */
export const closeButtonVariants = cva(
  [
    "inline-grid shrink-0 place-items-center rounded-full border-edge shadow-sticker",
    "transition-[rotate,scale,box-shadow,background-color] duration-(--yay-duration-base) ease-pop",
    "hover:rotate-90 hover:shadow-sticker-lift active:scale-90 active:shadow-sticker-press",
    "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
    "disabled:pointer-events-none disabled:opacity-45",
    "motion-reduce:transition-colors motion-reduce:hover:rotate-0",
  ],
  {
    variants: {
      variant: {
        sunny: "bg-accent text-on-accent hover:bg-accent-hover",
        paper: "bg-surface text-fg",
        ghost: "border-transparent! bg-transparent text-fg shadow-none hover:bg-fg/8 hover:shadow-none",
      },
      size: {
        sm: "size-8 border-2 [&_svg]:size-3.5",
        md: "size-10 border-[3px] [&_svg]:size-4",
        lg: "size-12 border-[3px] [&_svg]:size-5",
      },
    },
    defaultVariants: { variant: "sunny", size: "md" },
  },
);

export interface CloseButtonProps
  extends React.ComponentProps<"button">,
    VariantProps<typeof closeButtonVariants> {
  asChild?: boolean;
}

export function CloseButton({
  className,
  variant,
  size,
  asChild = false,
  type,
  children,
  "aria-label": ariaLabel = "Close",
  ...props
}: CloseButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="close-button"
      type={asChild ? type : (type ?? "button")}
      aria-label={ariaLabel}
      className={cn(closeButtonVariants({ variant, size }), className)}
      {...props}
    >
      {children ?? <CloseIcon />}
    </Comp>
  );
}
