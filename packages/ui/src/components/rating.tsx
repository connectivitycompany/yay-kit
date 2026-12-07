"use client";

import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { selectFocusedRadioOnArrow } from "../lib/radio-arrow-fix";

/**
 * Rating — pick a score with star stickers. Hovering previews the score;
 * picked stars are slapped on in yellow, each at its own little angle.
 * It's a radio group: Tab in, arrows change the score.
 *
 * For showing (not choosing) a score, use readOnly — it renders as an image
 * with a text alternative like "4 out of 5 stars".
 */

export interface RatingProps
  extends Omit<React.ComponentProps<typeof RadioGroupPrimitive.Root>, "value" | "defaultValue" | "onValueChange"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  max?: number;
  size?: "sm" | "md" | "lg";
  readOnly?: boolean;
  /** Accessible name for each option, e.g. (n) => `${n} stars`. */
  itemLabel?: (n: number, max: number) => string;
  /** Text alternative for read-only ratings. */
  readOnlyLabel?: (value: number, max: number) => string;
}

const sizes = { sm: "size-5", md: "size-8", lg: "size-11" } as const;
const tilts = ["-rotate-6", "rotate-3", "-rotate-2", "rotate-6", "-rotate-3"];

function Star({ filled, preview, size }: { filled: boolean; preview: boolean; size: keyof typeof sizes }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn(sizes[size], "overflow-visible")}>
      <path
        d="M12 2.6l2.85 5.9 6.45.9-4.7 4.5 1.15 6.4L12 17.2l-5.75 3.1 1.15-6.4-4.7-4.5 6.45-.9Z"
        strokeLinejoin="round"
        className={cn(
          "transition-[fill,stroke] duration-(--yay-duration-quick)",
          filled
            ? "fill-accent stroke-edge [stroke-width:2.6px] [filter:drop-shadow(0_2px_2px_rgb(var(--yay-shadow-ink)/0.3))]"
            : preview
              ? "fill-accent/45 stroke-edge [stroke-width:2.2px]"
              : "fill-sunken stroke-fg-muted/45 [stroke-width:1.8px] [stroke-dasharray:2.5_2]",
        )}
      />
    </svg>
  );
}

export function Rating({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  max = 5,
  size = "md",
  readOnly = false,
  itemLabel = (n, m) => `${n} out of ${m} stars`,
  readOnlyLabel = (v, m) => `Rated ${v} out of ${m} stars`,
  className,
  ...props
}: RatingProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const [hover, setHover] = React.useState<number | null>(null);
  const shown = hover ?? value;

  if (readOnly) {
    return (
      <span data-slot="rating" role="img" aria-label={readOnlyLabel(value, max)} className={cn("inline-flex items-center gap-0.5", className)}>
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={cn(i < value && tilts[i % tilts.length])}>
            <Star filled={i < Math.round(value)} preview={false} size={size} />
          </span>
        ))}
      </span>
    );
  }

  return (
    <RadioGroupPrimitive.Root
      data-slot="rating"
      orientation="horizontal"
      value={value ? String(value) : ""}
      onValueChange={(v) => {
        const n = Number(v);
        if (valueProp === undefined) setInner(n);
        onValueChange?.(n);
      }}
      onPointerLeave={() => setHover(null)}
      className={cn("inline-flex items-center gap-0.5", className)}
      {...props}
      onKeyDown={(e) => {
        props.onKeyDown?.(e);
        selectFocusedRadioOnArrow(e);
      }}
    >
      {Array.from({ length: max }, (_, i) => {
        const n = i + 1;
        const filled = n <= value && hover === null;
        return (
          <RadioGroupPrimitive.Item
            key={n}
            value={String(n)}
            aria-label={itemLabel(n, max)}
            onPointerEnter={() => setHover(n)}
            className={cn(
              "rounded-full p-0.5 transition-[rotate,scale] duration-(--yay-duration-base) ease-pop",
              "hover:scale-110 active:scale-90",
              n <= shown && tilts[i % tilts.length],
              "motion-reduce:rotate-0 motion-reduce:hover:scale-100 motion-reduce:active:scale-100",
              "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
              "disabled:pointer-events-none disabled:opacity-50",
            )}
          >
            <Star filled={filled || (hover !== null && n <= hover && n <= value)} preview={hover !== null && n <= hover} size={size} />
          </RadioGroupPrimitive.Item>
        );
      })}
    </RadioGroupPrimitive.Root>
  );
}
