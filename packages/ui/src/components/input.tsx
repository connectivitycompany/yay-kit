"use client";

import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { useFieldControl } from "./field";

/**
 * Text controls are the blank label waiting to be written on:
 * a flat paper slot (no lift), which gets a dashed cut-line when focused.
 */
const controlBase = [
  "w-full min-w-0 rounded-sticker border-2 border-line bg-surface text-base text-fg",
  "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)]",
  "placeholder:text-fg-muted",
  "transition-[border-color,background-color] duration-(--yay-duration-base) ease-settle",
  "hover:border-fg-muted/60",
  "outline-none focus-visible:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
  "aria-invalid:border-danger aria-invalid:bg-danger/5",
  "disabled:cursor-not-allowed disabled:opacity-55",
];

export const Input = ({ className, type = "text", ...props }: ComponentProps<"input">) => {
  const controlProps = useFieldControl(props);
  return (
    <input
      data-slot="input"
      type={type}
      className={cn(
        controlBase,
        "h-11 px-3.5",
        "file:me-3 file:h-full file:border-0 file:bg-transparent file:font-display file:font-bold file:text-fg",
        className,
      )}
      {...controlProps}
    />
  );
};

export const Textarea = ({ className, ...props }: ComponentProps<"textarea">) => {
  const controlProps = useFieldControl(props);
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        controlBase,
        "field-sizing-content min-h-28 max-h-80 resize-y px-3.5 py-3 leading-relaxed",
        className,
      )}
      {...controlProps}
    />
  );
};
