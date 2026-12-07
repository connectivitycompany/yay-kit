"use client";

import * as React from "react";
import { Toggle as TogglePrimitive, ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/**
 * Toggle — a sticker that stays pressed. Off, it sits up like a Button;
 * on, it's pressed flat into the page and filled with highlighter yellow.
 */

export const toggleVariants = cva(
  [
    "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap",
    "font-display font-bold",
    "border-(length:--yay-edge-width) border-edge rounded-sticker bg-surface text-fg shadow-sticker",
    "transition-[translate,box-shadow,background-color,color] duration-(--yay-duration-quick) ease-pop",
    "hover:-translate-y-0.5 hover:shadow-sticker-lift",
    "data-[state=on]:translate-y-px data-[state=on]:bg-accent data-[state=on]:text-on-accent",
    "data-[state=on]:shadow-[inset_0_2px_4px_rgb(var(--yay-shadow-ink)/0.25),0_0_0_1px_var(--yay-color-cutline)]",
    "data-[state=on]:hover:translate-y-px",
    "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus",
    "disabled:pointer-events-none disabled:opacity-45",
    "motion-reduce:transition-colors motion-reduce:hover:translate-y-0",
    "[&_svg]:pointer-events-none [&_svg]:size-[1.15em] [&_svg]:shrink-0",
  ],
  {
    variants: {
      size: {
        sm: "h-9 px-3 text-sm rounded-[11px]",
        md: "h-11 px-4 text-base",
        icon: "size-11 p-0",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface ToggleProps
  extends React.ComponentProps<typeof TogglePrimitive.Root>,
    VariantProps<typeof toggleVariants> {}

export function Toggle({ className, size, ...props }: ToggleProps) {
  return <TogglePrimitive.Root data-slot="toggle" className={cn(toggleVariants({ size }), className)} {...props} />;
}

/* ---- Toggle Group ---------------------------------------------------------- */

const ToggleGroupSize = React.createContext<VariantProps<typeof toggleVariants>["size"]>("md");

/**
 * ToggleGroup — a row of toggles joined into one strip.
 * type="single" works like a radio group; type="multiple" like checkboxes.
 */
export function ToggleGroup({
  className,
  size = "md",
  orientation = "horizontal",
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      orientation={orientation}
      data-orientation={orientation}
      className={cn(
        "group/tg inline-flex w-fit items-center rounded-sticker shadow-sticker",
        "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        className,
      )}
      {...props}
    >
      <ToggleGroupSize.Provider value={size}>{children}</ToggleGroupSize.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

export function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const size = React.useContext(ToggleGroupSize);
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        toggleVariants({ size }),
        // joined strip: no individual lift or shadow, shared edges
        "relative rounded-none shadow-none hover:translate-y-0 hover:shadow-none hover:bg-sunken",
        "data-[state=on]:hover:bg-accent focus-visible:z-10",
        "group-data-[orientation=horizontal]/tg:first:rounded-s-sticker group-data-[orientation=horizontal]/tg:last:rounded-e-sticker",
        "group-data-[orientation=horizontal]/tg:not-first:-ms-(--yay-edge-width)",
        "group-data-[orientation=vertical]/tg:first:rounded-t-sticker group-data-[orientation=vertical]/tg:last:rounded-b-sticker",
        "group-data-[orientation=vertical]/tg:not-first:-mt-(--yay-edge-width)",
        className,
      )}
      {...props}
    />
  );
}
