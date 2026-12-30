import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";
import { CloseIcon } from "../lib/icons";

/**
 * Tag — a label you can peel off. Unlike Badge (status), Tag is for keywords
 * and filters, and can be removed with its own × button.
 */

export const tagVariants = cva(
  [
    "inline-flex w-fit max-w-full items-center gap-1.5 rounded-[min(var(--yay-radius-pill),0.875rem)] border-2 border-edge font-semibold",
    "shadow-[0_0_0_1px_var(--yay-color-cutline),0_3px_6px_-3px_rgb(var(--yay-shadow-ink)/0.35)]",
    "[&_svg]:size-3.5 [&_svg]:shrink-0",
  ],
  {
    variants: {
      tone: {
        paper: "bg-surface text-fg",
        tomato: "bg-primary text-on-primary",
        sunny: "bg-accent text-on-accent",
        mint: "bg-success text-on-success",
        sky: "bg-sky text-ink",
      },
      size: {
        sm: "h-7 ps-2.5 pe-2.5 text-xs",
        md: "h-8 ps-3 pe-3 text-sm",
      },
    },
    defaultVariants: { tone: "paper", size: "md" },
  },
);

export interface TagProps extends ComponentProps<"span">, VariantProps<typeof tagVariants> {
  /** Shows a × button. Called when it's pressed. */
  onRemove?: () => void;
  /** Accessible name of the × button. Defaults to "Remove {text}". */
  removeLabel?: string;
}

export const Tag = ({ className, tone, size, onRemove, removeLabel, children, ...props }: TagProps) => {
  const text = typeof children === "string" ? children : undefined;
  return (
    <span
      data-slot="tag"
      className={cn(tagVariants({ tone, size }), onRemove && "pe-1", className)}
      {...props}
    >
      <span className="truncate min-w-0">{children}</span>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? (text ? `Remove ${text}` : "Remove")}
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-full bg-current/12 transition-[background-color] duration-300",
            "hover:bg-current/22",
            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
          )}
        >
          <CloseIcon className="size-3!" />
        </button>
      ) : null}
    </span>
  );
};
