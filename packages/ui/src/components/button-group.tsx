import * as React from "react";
import { cn } from "../lib/cn";

/**
 * ButtonGroup — buttons that sit together as one sticker strip.
 * Their edges overlap, inner corners square off, and the tilt is turned off
 * so the strip stays straight. Hovered/focused buttons rise above neighbours.
 *
 *   <ButtonGroup aria-label="Text alignment">
 *     <Button variant="paper">Left</Button>
 *     <Button variant="paper">Center</Button>
 *   </ButtonGroup>
 */

export interface ButtonGroupProps extends React.ComponentProps<"div"> {
  orientation?: "horizontal" | "vertical";
}

export function ButtonGroup({ className, orientation = "horizontal", ...props }: ButtonGroupProps) {
  return (
    <div
      data-slot="button-group"
      role="group"
      data-orientation={orientation}
      className={cn(
        "inline-flex w-fit",
        orientation === "vertical" ? "flex-col" : "flex-row",
        "*:relative *:hover:rotate-0! *:hover:z-10 *:focus-visible:z-20",
        orientation === "horizontal"
          ? [
              "*:not-first:rounded-s-none *:not-last:rounded-e-none",
              "*:not-first:-ms-(--yay-edge-width)",
            ]
          : [
              "*:not-first:rounded-t-none *:not-last:rounded-b-none",
              "*:not-first:-mt-(--yay-edge-width)",
            ],
        className,
      )}
      {...props}
    />
  );
}
