import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

/** Skeleton — the sticker's outline before the sticker arrives. Shape it with className. */
export const Skeleton = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    data-slot="skeleton"
    aria-hidden="true"
    className={cn(
      "rounded-sticker border-2 border-dashed border-line bg-sunken",
      "animate-yay-breathe motion-reduce:animate-none",
      className,
    )}
    {...props}
  />
);
