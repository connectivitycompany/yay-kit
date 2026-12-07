import * as React from "react";
import { cn } from "../lib/cn";

export interface KbdProps extends React.ComponentProps<"kbd"> {
  /** "sm" is a quiet little key for hints inside buttons and inputs. */
  size?: "sm" | "md";
}

/** Kbd — a chunky little keycap, with a thicker bottom edge so it looks pressable. */
export function Kbd({ className, size = "md", ...props }: KbdProps) {
  return (
    <kbd
      data-slot="kbd"
      data-size={size}
      className={cn(
        "inline-flex items-center justify-center font-mono font-bold leading-none",
        size === "sm"
          ? [
              "h-5 min-w-5 gap-0.5 rounded-[6px] px-1.5 text-[0.6875rem] tracking-wide text-fg-muted",
              "border border-b-2 border-line bg-sunken",
              "[&_svg]:size-3",
            ]
          : [
              "h-7 min-w-7 gap-1 rounded-[8px] px-1.5 text-[0.78rem] text-fg",
              "border-2 border-b-4 border-line bg-surface",
              "shadow-[0_0_0_1px_var(--yay-color-cutline),0_2px_3px_-1px_rgb(var(--yay-shadow-ink)/0.25)]",
              "[&_svg]:size-3.5",
            ],
        className,
      )}
      {...props}
    />
  );
}

/** Groups keys for a shortcut like ⌘ + K. */
export function KbdGroup({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="kbd-group" className={cn("inline-flex items-center gap-1 text-fg-muted", className)} {...props} />;
}
