import * as React from "react";
import { cn } from "../lib/cn";
import { describeColor } from "../lib/color";

/**
 * ColorSwatch — a single colour shown as a little sticker chip.
 * It's an image with a text alternative (the colour's name, or a rough
 * description like "light yellow" when you don't give one).
 */

export interface ColorSwatchProps extends React.ComponentProps<"span"> {
  color: string;
  /** Name read by screen readers. Defaults to a description of the colour. */
  name?: string;
  size?: "sm" | "md" | "lg";
  shape?: "circle" | "square";
}

const sizes = { sm: "size-5 border-2", md: "size-8 border-[3px]", lg: "size-12 border-[3px]" } as const;

export function ColorSwatch({ color, name, size = "md", shape = "circle", className, ...props }: ColorSwatchProps) {
  return (
    <span
      data-slot="color-swatch"
      role="img"
      aria-label={name ?? describeColor(color)}
      className={cn(
        "relative inline-block shrink-0 overflow-hidden border-edge shadow-sticker",
        // checkerboard shows through semi-transparent colours
        "bg-[conic-gradient(#ddd_25%,#fff_0_50%,#ddd_0_75%,#fff_0)] bg-size-[10px_10px]",
        shape === "circle" ? "rounded-full" : "rounded-[9px]",
        sizes[size],
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="absolute inset-0" style={{ background: color }} />
    </span>
  );
}
