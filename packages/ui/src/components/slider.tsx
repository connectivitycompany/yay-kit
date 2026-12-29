"use client";

import { useMemo, type ComponentProps } from "react";
import { Slider as SliderPrimitive } from "radix-ui";
import { cn } from "../lib/cn";

/**
 * Slider — round sticker knobs on a sunken track. Pass two values for a range.
 * Arrow keys step, Page Up/Down jump 10 steps, Home/End go to the ends.
 *
 * Each knob needs a name: pass `thumbLabels={["Minimum price", "Maximum price"]}`,
 * or `aria-label` / `aria-labelledby` for a single knob.
 */

export interface SliderProps extends ComponentProps<typeof SliderPrimitive.Root> {
  /** One accessible label per knob. */
  thumbLabels?: string[];
  /** Spoken value for each knob, e.g. v => `${v} °C` or "1:05 of 3:20". */
  getValueText?: (value: number, index: number) => string;
}

export const Slider = ({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbLabels,
  getValueText,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: SliderProps) => {
  const values = useMemo(
    () => (Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min]),
    [value, defaultValue, min],
  );

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none select-none items-center py-2",
        "data-[orientation=vertical]:h-48 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col data-[orientation=vertical]:px-2",
        "data-disabled:opacity-45",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className={cn(
          "relative grow overflow-hidden rounded-pill border-2 border-edge bg-sunken",
          "shadow-[inset_0_2px_3px_rgb(var(--yay-shadow-ink)/0.14),0_0_0_1px_var(--yay-color-cutline)]",
          "data-[orientation=horizontal]:h-3 data-[orientation=vertical]:w-3",
        )}
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
        />
      </SliderPrimitive.Track>
      {values.map((_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          data-slot="slider-thumb"
          aria-label={thumbLabels?.[i] ?? ariaLabel}
          aria-labelledby={thumbLabels?.[i] || ariaLabel ? undefined : ariaLabelledBy}
          aria-valuetext={getValueText && values[i] !== undefined ? getValueText(values[i]!, i) : undefined}
          className={cn(
            "block size-7 cursor-grab rounded-full border-[3px] border-edge bg-surface shadow-sticker",
            // the calm and pebble styles have no sticker rims, so the knob would vanish on a white card
            "in-data-[style=calm]:border-primary in-data-[style=pebble]:border-primary",
            "after:absolute after:inset-[7px] after:rounded-full after:bg-primary/85",
            "relative transition-[scale,box-shadow] duration-(--yay-duration-base) ease-pop",
            "active:cursor-grabbing active:scale-95 active:shadow-sticker-press",
            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
            "motion-reduce:transition-none",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
};
