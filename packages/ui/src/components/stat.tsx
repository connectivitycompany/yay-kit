import * as React from "react";
import { cn } from "../lib/cn";

/**
 * Stat — a big number with a label, an optional trend sticker and help text.
 *
 *   <Stat>
 *     <StatLabel>Stickers sold</StatLabel>
 *     <StatValue>12,480</StatValue>
 *     <StatTrend direction="up">+18%</StatTrend>
 *     <StatHelp>vs. last month</StatHelp>
 *   </Stat>
 */

export function Stat({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="stat" className={cn("flex flex-col gap-1.5", className)} {...props} />;
}

export function StatLabel({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="stat-label"
      className={cn("font-display text-xs font-bold uppercase tracking-[0.1em] text-fg-muted", className)}
      {...props}
    />
  );
}

export function StatValue({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="stat-value"
      className={cn(
        "font-display text-[clamp(2rem,4vw,2.75rem)] font-extrabold leading-none tracking-[-0.04em] tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

export function StatHelp({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="stat-help" className={cn("text-sm text-fg-muted", className)} {...props} />;
}

export interface StatTrendProps extends React.ComponentProps<"span"> {
  direction: "up" | "down" | "flat";
  /** Is "up" good? Set false for things like costs or errors. */
  upIsGood?: boolean;
}

export function StatTrend({ direction, upIsGood = true, className, children, ...props }: StatTrendProps) {
  const good = direction === "flat" ? null : (direction === "up") === upIsGood;
  const word = direction === "up" ? "Up" : direction === "down" ? "Down" : "No change";
  return (
    <span
      data-slot="stat-trend"
      data-direction={direction}
      className={cn(
        "inline-flex w-fit items-center gap-1 rounded-pill border-2 border-edge px-2 py-0.5 font-display text-xs font-bold",
        "shadow-[0_0_0_1px_var(--yay-color-cutline),0_3px_6px_-3px_rgb(var(--yay-shadow-ink)/0.35)]",
        good === null ? "bg-surface text-fg" : good ? "bg-success text-on-success" : "bg-danger text-on-danger",
        direction === "up" ? "-rotate-2" : direction === "down" ? "rotate-2" : "",
        className,
      )}
      {...props}
    >
      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {direction === "up" ? <path d="M6 15l6-6 6 6" /> : direction === "down" ? <path d="M6 9l6 6 6-6" /> : <path d="M6 12h12" />}
      </svg>
      <span className="sr-only">{word}: </span>
      {children}
    </span>
  );
}
