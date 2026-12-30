"use client";

import type { ComponentProps, ReactNode } from "react";
import { Separator as SeparatorPrimitive } from "radix-ui";
import { cn } from "../lib/cn";

/**
 * Separator — the dashed "cut here" line. Optionally carries a label in the
 * middle ("or") or a little pair of scissors.
 */

export interface SeparatorProps extends ComponentProps<typeof SeparatorPrimitive.Root> {
  label?: ReactNode;
  scissors?: boolean;
}

export const Separator = ({
  className,
  orientation = "horizontal",
  decorative = true,
  label,
  scissors = false,
  ...props
}: SeparatorProps) => {
  const line = "border-dashed border-line";

  if (orientation === "vertical") {
    return (
      <SeparatorPrimitive.Root
        data-slot="separator"
        orientation="vertical"
        decorative={decorative}
        className={cn("h-full min-h-6 w-0 self-stretch border-s-2", line, className)}
        {...props}
      />
    );
  }

  if (!label && !scissors) {
    return (
      <SeparatorPrimitive.Root
        data-slot="separator"
        decorative={decorative}
        className={cn("h-0 w-full border-t-2", line, className)}
        {...props}
      />
    );
  }

  return (
    <div data-slot="separator" className={cn("flex w-full items-center gap-3", className)}>
      {scissors ? <ScissorsIcon className="size-5 shrink-0 -rotate-90 text-fg-muted rtl:rotate-90" /> : null}
      <SeparatorPrimitive.Root decorative={decorative} className={cn("h-0 flex-1 border-t-2", line)} {...props} />
      {label ? (
        <>
          <span className="shrink-0 font-display text-xs font-bold uppercase tracking-[0.12em] text-fg-muted max-w-full wrap-anywhere">{label}</span>
          <span aria-hidden="true" className={cn("h-0 flex-1 border-t-2", line)} />
        </>
      ) : null}
    </div>
  );
};

const ScissorsIcon = (props: ComponentProps<"svg">) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" {...props}>
    <circle cx="6" cy="6" r="3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" />
  </svg>
);
