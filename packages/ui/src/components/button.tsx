import type { ComponentProps } from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/**
 * Button — a die-cut sticker you can press.
 * Rest: white edge + soft drop. Hover: the shadow and colour deepen, nothing moves. Press: sticks down.
 * The press is disabled under `prefers-reduced-motion`.
 */
export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 select-none items-center justify-center gap-2 max-w-full text-center wrap-anywhere in-[table]:wrap-break-word leading-tight",
    "font-display font-bold tracking-[-0.01em]",
    "border-(length:--yay-edge-width) border-edge rounded-sticker shadow-sticker",
    "transition-[translate,scale,box-shadow,background-color,color] duration-(--yay-duration-base) ease-pop",
    "hover:shadow-sticker-lift",
    "active:translate-y-px active:rotate-0 active:scale-[0.97] active:shadow-sticker-press active:duration-(--yay-duration-quick)",
    "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus",
    "disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45",
    "motion-reduce:transition-colors motion-reduce:active:scale-100",
    "[&_svg]:pointer-events-none [&_svg]:size-[1.15em] [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        solid: "bg-primary text-on-primary hover:bg-primary-hover",
        sunny: "bg-accent text-on-accent hover:bg-accent-hover",
        mint: "bg-success text-on-success hover:bg-success-hover",
        paper: "bg-surface text-fg hover:bg-sunken",
        ghost:
          "border-transparent bg-transparent text-fg shadow-none hover:bg-fg/6 hover:shadow-none active:shadow-none",
      },
      size: {
        sm: "h-fit min-h-9 px-3.5 py-1 text-sm rounded-[11px]",
        md: "h-fit min-h-11 px-5 py-1 text-base",
        lg: "h-fit min-h-14 px-7 py-2 text-lg rounded-[18px]",
        icon: "size-11 p-0",
      },
      /** @deprecated Buttons no longer lean on hover, so this does nothing. Kept so older code still compiles. */
      tilt: {
        left: "",
        right: "",
        none: "",
      },
    },
    defaultVariants: {
      variant: "solid",
      size: "md",
      tilt: "none",
    },
  },
);

export interface ButtonProps
  extends ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  /** Render the child element (e.g. a Next.js `<Link>`) with button styles. */
  asChild?: boolean;
}

export const Button = ({
  className,
  variant,
  size,
  tilt,
  asChild = false,
  type,
  ...props
}: ButtonProps) => {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      // default to type="button" so buttons inside forms don't submit by surprise
      type={asChild ? type : (type ?? "button")}
      className={cn(buttonVariants({ variant, size, tilt }), className)}
      {...props}
    />
  );
};
