import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/**
 * Item — a flexible row: media on the start, title + description, actions on
 * the end. The building block for settings rows, file lists, notifications.
 * With asChild the whole row can be a link.
 */

export const itemVariants = cva(
  [
    "group/item relative flex w-full items-center gap-3.5 rounded-[18px] text-start text-fg",
    "transition-[background-color,border-color,translate,box-shadow] duration-(--yay-duration-base) ease-pop",
    "[a&]:hover:bg-fg/4 [button&]:hover:bg-fg/4",
    "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
  ],
  {
    variants: {
      variant: {
        plain: "",
        outline: "border-2 border-dashed border-line",
        sticker:
          "border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker [a&]:hover:-translate-y-0.5 [a&]:hover:bg-surface [a&]:hover:shadow-sticker-lift motion-reduce:[a&]:hover:translate-y-0",
      },
      size: {
        sm: "p-2.5 gap-3",
        md: "p-4",
      },
    },
    defaultVariants: { variant: "plain", size: "md" },
  },
);

export interface ItemProps extends React.ComponentProps<"div">, VariantProps<typeof itemVariants> {
  asChild?: boolean;
}

export function Item({ className, variant, size, asChild = false, ...props }: ItemProps) {
  const Comp = asChild ? Slot.Root : "div";
  return <Comp data-slot="item" className={cn(itemVariants({ variant, size }), className)} {...props} />;
}

export function ItemMedia({
  className,
  variant = "icon",
  ...props
}: React.ComponentProps<"div"> & { variant?: "icon" | "image" | "plain" }) {
  return (
    <div
      data-slot="item-media"
      className={cn(
        "flex shrink-0 items-center justify-center",
        variant === "icon" &&
          "size-11 rounded-[13px] border-2 border-edge bg-sunken shadow-sticker transition-[rotate,background-color] duration-(--yay-duration-base) ease-pop group-hover/item:-rotate-6 group-hover/item:bg-accent group-hover/item:text-on-accent motion-reduce:group-hover/item:rotate-0 [&_svg]:size-5",
        variant === "image" && "size-12 overflow-hidden rounded-[12px] border-2 border-edge shadow-sticker [&_img]:size-full [&_img]:object-cover",
        className,
      )}
      {...props}
    />
  );
}

export function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-content" className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)} {...props} />;
}

export function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-title" className={cn("truncate font-display font-extrabold leading-tight", className)} {...props} />;
}

export function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="item-description" className={cn("line-clamp-2 text-sm leading-snug text-fg-muted", className)} {...props} />;
}

export function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-actions" className={cn("flex shrink-0 items-center gap-2", className)} {...props} />;
}

/** A list of Items separated by cut lines. */
export function ItemGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-group"
      className={cn(
        "flex flex-col [&>[data-slot=item]]:rounded-none [&>[data-slot=item]:not(:last-child)]:border-b-2 [&>[data-slot=item]:not(:last-child)]:border-dashed [&>[data-slot=item]:not(:last-child)]:border-line",
        className,
      )}
      {...props}
    />
  );
}
