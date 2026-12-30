"use client";

import { useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { selectFocusedRadioOnArrow } from "../lib/radio-arrow-fix";

/**
 * SegmentedControl — a compact row of equal choices with ONE sticker that
 * slides to whichever is picked. Use it for view switches (List / Grid) and
 * short option sets; for panels of content, use Tabs.
 *
 *   <SegmentedControl
 *     aria-label="View"
 *     options={[{ value: "list", label: "List" }, { value: "grid", label: "Grid" }]}
 *     defaultValue="list"
 *   />
 */

export interface SegmentOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps
  extends Omit<ComponentProps<typeof RadioGroupPrimitive.Root>, "children" | "orientation"> {
  options: SegmentOption[];
  size?: "sm" | "md";
}

export const SegmentedControl = ({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  size = "md",
  className,
  style,
  ...props
}: SegmentedControlProps) => {
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value ?? "");
  const value = valueProp ?? inner;
  const index = Math.max(0, options.findIndex((o) => o.value === value));

  return (
    <RadioGroupPrimitive.Root
      data-slot="segmented-control"
      value={value}
      onValueChange={(v) => {
        if (valueProp === undefined) setInner(v);
        onValueChange?.(v);
      }}
      orientation="horizontal"
      loop
      className={cn(
        "relative grid w-fit max-w-full shrink-0 rounded-[16px] bg-sunken p-1",
        "shadow-[inset_0_2px_4px_rgb(var(--yay-shadow-ink)/0.1)]",
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`, ...style }}
      {...props}
      onKeyDown={(e) => {
        props.onKeyDown?.(e);
        selectFocusedRadioOnArrow(e);
      }}
    >
      {/* the sliding sticker */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-1 start-1 rounded-[12px] border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker",
          "translate-x-[calc(var(--seg-i)*100%)] rtl:-translate-x-[calc(var(--seg-i)*100%)]",
          "transition-[translate] duration-(--yay-duration-base) ease-pop motion-reduce:transition-none",
        )}
        style={
          {
            width: `calc((100% - 0.5rem) / ${options.length})`,
            "--seg-i": index,
          } as CSSProperties
        }
      />
      {options.map((o) => (
        <RadioGroupPrimitive.Item
          key={o.value}
          value={o.value}
          disabled={o.disabled}
          className={cn(
            "relative z-10 flex items-center justify-center gap-1.5 text-center leading-tight rounded-[12px] font-display font-bold text-fg-muted",
            size === "sm" ? "min-h-8 px-3 max-sm:px-1 py-1 text-sm" : "min-h-10 px-4 max-sm:px-1 py-1 text-[0.95rem] max-sm:text-sm",
            "transition-colors duration-300 hover:text-fg data-[state=checked]:text-fg",
            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
            "disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0",
            typeof o.label === "string" ? "wrap-break-word" : "wrap-anywhere",
            options.length > 3 && "max-sm:text-xs",
          )}
        >
          {typeof o.label === "string" ? <span className="min-w-0">{o.label}</span> : o.label}
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
};
