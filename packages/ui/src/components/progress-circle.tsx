import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";

/**
 * ProgressCircle — a ring that fills as work gets done, on a round sticker.
 * Shows the percentage in the middle (or your own label). value={null} spins.
 */

const strokeTone = {
  mint: "stroke-success",
  sunny: "stroke-accent",
  primary: "stroke-primary",
} as const;

const sizes = {
  sm: { box: 44, stroke: 5, text: "text-[0.65rem]" },
  md: { box: 72, stroke: 7, text: "text-sm" },
  lg: { box: 112, stroke: 9, text: "text-xl" },
} as const;

export interface ProgressCircleProps extends Omit<ComponentProps<"div">, "children"> {
  value?: number | null;
  max?: number;
  size?: keyof typeof sizes;
  tone?: keyof typeof strokeTone;
  /** Replace the % in the middle. Pass null to show nothing. */
  label?: ReactNode;
  /** How screen readers hear the value (defaults to "x%"). */
  valueText?: string;
}

export const ProgressCircle = ({
  value = null,
  max = 100,
  size = "md",
  tone = "mint",
  label,
  valueText,
  className,
  ...props
}: ProgressCircleProps) => {
  const { box, stroke, text } = sizes[size];
  const r = (box - stroke) / 2 - 4;
  const c = 2 * Math.PI * r;
  const indeterminate = value === null;
  const pct = indeterminate ? 25 : Math.min(100, Math.max(0, (value / max) * 100));
  const shownLabel = label === undefined ? (indeterminate ? null : `${Math.round(pct)}%`) : label;

  return (
    <div
      data-slot="progress-circle"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : value}
      aria-valuetext={indeterminate ? undefined : (valueText ?? `${Math.round(pct)}%`)}
      className={cn("relative inline-grid shrink-0 place-items-center rounded-full border-[3px] border-edge bg-surface shadow-sticker", className)}
      style={{ width: box, height: box }}
      {...props}
    >
      <svg
        viewBox={`0 0 ${box} ${box}`}
        className={cn("absolute inset-[-3px] -rotate-90", indeterminate && "animate-yay-spin motion-reduce:animate-none")}
        width={box}
        height={box}
        aria-hidden="true"
      >
        <circle cx={box / 2} cy={box / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-sunken" />
        <circle
          cx={box / 2}
          cy={box / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          className={cn(strokeTone[tone], "transition-[stroke-dashoffset] duration-500 ease-settle")}
        />
      </svg>
      {shownLabel !== null ? (
        <span className={cn("relative font-display font-extrabold tabular-nums", text)}>{shownLabel}</span>
      ) : null}
    </div>
  );
};
