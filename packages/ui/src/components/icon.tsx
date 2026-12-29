import type { ComponentProps } from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/**
 * Icon — consistent size and colour for any SVG icon (bring your own set).
 * Without a label it's decorative (hidden from screen readers); with one it
 * becomes an image with that name. `sticker` puts it on a little die-cut chip.
 *
 *   <Icon><StarSvg /></Icon>
 *   <Icon label="Verified" tone="mint" sticker><CheckSvg /></Icon>
 */

export const iconVariants = cva("inline-grid shrink-0 place-items-center [&>svg]:size-full", {
  variants: {
    size: { xs: "size-3.5", sm: "size-4", md: "size-5", lg: "size-6", xl: "size-8" },
    tone: {
      current: "text-current",
      fg: "text-fg",
      muted: "text-fg-muted",
      primary: "text-primary",
      sunny: "text-accent",
      mint: "text-success",
      danger: "text-danger",
    },
  },
  defaultVariants: { size: "md", tone: "current" },
});

const stickerTone = {
  current: "bg-surface text-fg",
  fg: "bg-surface text-fg",
  muted: "bg-sunken text-fg-muted",
  primary: "bg-primary text-on-primary",
  sunny: "bg-accent text-on-accent",
  mint: "bg-success text-on-success",
  danger: "bg-danger text-on-danger",
} as const;

export interface IconProps extends ComponentProps<"span">, VariantProps<typeof iconVariants> {
  /** Accessible name. Leave out for decorative icons. */
  label?: string;
  /** Put the icon on a round sticker chip. */
  sticker?: boolean;
  asChild?: boolean;
}

export const Icon = ({ size, tone, label, sticker = false, asChild = false, className, children, ...props }: IconProps) => {
  const Comp = asChild ? Slot.Root : "span";
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  if (sticker) {
    return (
      <span
        data-slot="icon"
        {...a11y}
        className={cn(
          "inline-grid shrink-0 place-items-center rounded-full border-2 border-edge p-1.5 shadow-sticker [&_svg]:size-full",
          stickerTone[tone ?? "current"],
          { xs: "size-6", sm: "size-7", md: "size-9", lg: "size-11", xl: "size-14" }[size ?? "md"],
          className,
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
  return (
    <Comp data-slot="icon" {...a11y} className={cn(iconVariants({ size, tone }), className)} {...props}>
      {children}
    </Comp>
  );
};
