import * as React from "react";
import { AspectRatio as AspectRatioPrimitive, Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/**
 * Layout primitives — Box, Center, Container, Stack, Flex, Grid, Wrap, Group,
 * Float, Bleed and AspectRatio. Spacing props take steps of the 4px scale
 * (gap={4} = 1rem), so layouts stay on the same rhythm as the components.
 */

type Space = number | string;
const space = (v?: Space) => (v === undefined ? undefined : typeof v === "number" ? `calc(var(--spacing) * ${v})` : v);

type PolyProps<T extends React.ElementType> = { as?: T; asChild?: boolean } & Omit<React.ComponentProps<T>, "as">;

function poly<T extends React.ElementType>(as: T | undefined, asChild: boolean | undefined, fallback: React.ElementType) {
  return asChild ? Slot.Root : (as ?? fallback);
}

/* ---- Box ------------------------------------------------------------------ */

export function Box<T extends React.ElementType = "div">({ as, asChild, ...props }: PolyProps<T>) {
  const Comp = poly(as, asChild, "div");
  return <Comp data-slot="box" {...props} />;
}

/* ---- Center ------------------------------------------------------------------ */

export interface CenterProps extends React.ComponentProps<"div"> {
  inline?: boolean;
  /** Centre over the nearest positioned parent (Center Absolute). */
  absolute?: boolean;
}

export function Center({ inline, absolute, className, ...props }: CenterProps) {
  return (
    <div
      data-slot="center"
      className={cn(
        inline ? "inline-flex" : "flex",
        "items-center justify-center",
        absolute && "absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2",
        className,
      )}
      {...props}
    />
  );
}

/* ---- Container ------------------------------------------------------------------ */

export const containerVariants = cva("mx-auto w-full px-5 sm:px-8", {
  variants: {
    size: {
      sm: "max-w-2xl",
      md: "max-w-4xl",
      lg: "max-w-6xl",
      xl: "max-w-[90rem]",
      full: "max-w-none",
    },
  },
  defaultVariants: { size: "lg" },
});

export interface ContainerProps extends React.ComponentProps<"div">, VariantProps<typeof containerVariants> {
  asChild?: boolean;
}

export function Container({ size, asChild, className, ...props }: ContainerProps) {
  const Comp = asChild ? Slot.Root : "div";
  return <Comp data-slot="container" className={cn(containerVariants({ size }), className)} {...props} />;
}

/* ---- Flex & Stack ----------------------------------------------------------------- */

const alignMap = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch", baseline: "baseline" } as const;
const justifyMap = { start: "flex-start", center: "center", end: "flex-end", between: "space-between", around: "space-around", evenly: "space-evenly" } as const;

export interface FlexProps extends React.ComponentProps<"div"> {
  direction?: "row" | "column" | "row-reverse" | "column-reverse";
  align?: keyof typeof alignMap;
  justify?: keyof typeof justifyMap;
  wrap?: boolean;
  gap?: Space;
  inline?: boolean;
  asChild?: boolean;
}

export function Flex({ direction = "row", align, justify, wrap, gap, inline, asChild, style, ...props }: FlexProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="flex"
      style={{
        display: inline ? "inline-flex" : "flex",
        flexDirection: direction,
        alignItems: align ? alignMap[align] : undefined,
        justifyContent: justify ? justifyMap[justify] : undefined,
        flexWrap: wrap ? "wrap" : undefined,
        gap: space(gap),
        ...style,
      }}
      {...props}
    />
  );
}

export interface StackProps extends Omit<FlexProps, "direction"> {
  direction?: "row" | "column";
  /** Put a dashed cut line between every child. */
  separator?: boolean;
}

/** Stack — evenly spaced children; optionally with cut lines between them. */
export function Stack({ direction = "column", gap = 4, separator = false, align, children, ...props }: StackProps) {
  const items = React.Children.toArray(children).filter(Boolean);
  const vertical = direction === "column";
  return (
    <Flex direction={direction} gap={gap} align={align ?? (vertical ? "stretch" : "center")} data-slot="stack" {...props}>
      {separator
        ? items.map((child, i) => (
            <React.Fragment key={i}>
              {i > 0 ? (
                <span
                  aria-hidden="true"
                  className={cn("shrink-0 border-dashed border-line", vertical ? "h-0 w-full border-t-2" : "h-auto w-0 self-stretch border-s-2")}
                />
              ) : null}
              {child}
            </React.Fragment>
          ))
        : items}
    </Flex>
  );
}

/* ---- Grid ------------------------------------------------------------------------ */

export interface GridProps extends React.ComponentProps<"div"> {
  /** Fixed number of columns. */
  columns?: number;
  /** Fit as many columns as possible, each at least this wide (e.g. "14rem"). */
  minChildWidth?: string;
  gap?: Space;
  rowGap?: Space;
  columnGap?: Space;
  asChild?: boolean;
}

export function Grid({ columns, minChildWidth, gap = 4, rowGap, columnGap, asChild, style, ...props }: GridProps) {
  const Comp = asChild ? Slot.Root : "div";
  const template = minChildWidth
    ? `repeat(auto-fill, minmax(min(${minChildWidth}, 100%), 1fr))`
    : columns
      ? `repeat(${columns}, minmax(0, 1fr))`
      : undefined;
  return (
    <Comp
      data-slot="grid"
      style={{ display: "grid", gridTemplateColumns: template, gap: space(gap), rowGap: space(rowGap), columnGap: space(columnGap), ...style }}
      {...props}
    />
  );
}

/* ---- Wrap ------------------------------------------------------------------------- */

export function Wrap({ gap = 3, align = "center", justify, ...props }: Omit<FlexProps, "wrap" | "direction">) {
  return <Flex data-slot="wrap" wrap gap={gap} align={align} justify={justify} {...props} />;
}

/* ---- Group ------------------------------------------------------------------------ */

export interface GroupProps extends React.ComponentProps<"div"> {
  /** Join children edge-to-edge (shared borders, inner corners squared). */
  attached?: boolean;
  orientation?: "horizontal" | "vertical";
  gap?: Space;
}

export function Group({ attached = false, orientation = "horizontal", gap = 2, className, style, ...props }: GroupProps) {
  const h = orientation === "horizontal";
  return (
    <div
      data-slot="group"
      data-attached={attached ? "" : undefined}
      className={cn(
        "inline-flex w-fit",
        h ? "flex-row items-center" : "flex-col",
        attached && "*:relative *:hover:z-10 *:focus-visible:z-20",
        attached && h && "*:not-first:-ms-(--yay-edge-width) *:not-first:rounded-s-none *:not-last:rounded-e-none",
        attached && !h && "*:not-first:-mt-(--yay-edge-width) *:not-first:rounded-t-none *:not-last:rounded-b-none",
        className,
      )}
      style={{ gap: attached ? undefined : space(gap), ...style }}
      {...props}
    />
  );
}

/* ---- Float ------------------------------------------------------------------------- */

export type FloatPlacement = "top-start" | "top-center" | "top-end" | "middle-start" | "middle-end" | "bottom-start" | "bottom-center" | "bottom-end";

export interface FloatProps extends React.ComponentProps<"span"> {
  placement?: FloatPlacement;
  /** Move the centre inwards from the corner, e.g. "4px". */
  offset?: string;
}

/** Float — pins a small element (a badge, a dot) onto a corner of its positioned parent. */
export function Float({ placement = "top-end", offset = "0px", className, style, ...props }: FloatProps) {
  const [v, h] = placement.split("-") as ["top" | "middle" | "bottom", "start" | "center" | "end"];
  return (
    <span
      data-slot="float"
      // --yay-dir flips the sideways nudge in right-to-left layouts
      className={cn("absolute z-10 inline-flex [--yay-dir:1] rtl:[--yay-dir:-1]", className)}
      style={{
        insetBlockStart: v === "top" ? offset : v === "middle" ? "50%" : undefined,
        insetBlockEnd: v === "bottom" ? offset : undefined,
        insetInlineStart: h === "start" ? offset : h === "center" ? "50%" : undefined,
        insetInlineEnd: h === "end" ? offset : undefined,
        translate: `calc(${h === "end" ? 1 : -1} * var(--yay-dir) * 50%) ${v === "bottom" ? "50%" : "-50%"}`,
        ...style,
      }}
      {...props}
    />
  );
}

/* ---- Bleed ------------------------------------------------------------------------- */

export interface BleedProps extends React.ComponentProps<"div"> {
  /** How far to break out sideways: a spacing step, a CSS length, or "full" for edge-to-edge. */
  inline?: Space | "full";
  block?: Space;
}

export function Bleed({ inline = 5, block, className, style, ...props }: BleedProps) {
  const full = inline === "full";
  return (
    <div
      data-slot="bleed"
      className={cn(full && "relative start-1/2 w-screen -translate-x-1/2 rtl:translate-x-1/2", className)}
      style={{
        marginInline: full ? undefined : `calc(${space(inline)} * -1)`,
        marginBlock: block !== undefined ? `calc(${space(block)} * -1)` : undefined,
        ...style,
      }}
      {...props}
    />
  );
}

/* ---- AspectRatio ---------------------------------------------------------------------- */

export function AspectRatio({ className, ...props }: React.ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" className={cn("overflow-hidden", className)} {...props} />;
}
