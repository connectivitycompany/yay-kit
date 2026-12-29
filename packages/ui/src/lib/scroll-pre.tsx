"use client";

import { useRef, type ComponentProps } from "react";
import { cn } from "./cn";
import { useScrolls } from "./use-scrolls";

/** A <pre> that takes a Tab stop only while its text doesn't fit, so it can be scrolled with the keyboard. */
export const ScrollPre = ({ className, ...props }: Omit<ComponentProps<"pre">, "ref">) => {
  const ref = useRef<HTMLPreElement>(null);
  const scrolls = useScrolls(ref);
  return (
    <pre
      ref={ref}
      tabIndex={scrolls ? 0 : undefined}
      className={cn("outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus", className)}
      {...props}
    />
  );
};
