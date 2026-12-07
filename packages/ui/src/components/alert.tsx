import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";
import { AlertIcon, CheckIcon, SparkIcon } from "../lib/icons";

/**
 * Alert — a paper note stuck to the page with a strip of coloured tape.
 * The tape and icon carry the tone; the text always stays high-contrast.
 *
 * Danger and warning alerts use role="alert" (announced immediately);
 * info and success use role="status" (announced politely).
 */

const tapeTone = {
  info: "bg-sky",
  success: "bg-success",
  // a palette can set --yay-color-warning; otherwise warnings use the accent colour
  warning: "bg-[var(--yay-color-warning,var(--yay-color-accent))]",
  danger: "bg-danger",
} as const;

const iconTone = {
  info: "bg-sky text-ink",
  success: "bg-success text-on-success",
  warning: "bg-[var(--yay-color-warning,var(--yay-color-accent))] text-[var(--yay-color-on-warning,var(--yay-color-on-accent))]",
  danger: "bg-danger text-on-danger",
} as const;

export const alertVariants = cva(
  [
    "relative grid grid-cols-[auto_1fr] items-start gap-x-3.5 gap-y-1 p-5 pt-6",
    "rounded-[18px] border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker",
  ],
  {
    variants: {
      tone: { info: "", success: "", warning: "", danger: "" },
    },
    defaultVariants: { tone: "info" },
  },
);

const defaultIcon = {
  info: <SparkIcon className="size-4" />,
  success: <CheckIcon className="size-4" />,
  warning: <AlertIcon className="size-4" />,
  danger: <AlertIcon className="size-4" />,
} as const;

export interface AlertProps extends React.ComponentProps<"div">, VariantProps<typeof alertVariants> {
  /** Replace the tone's icon, or pass `null` to hide it. */
  icon?: React.ReactNode;
}

export function Alert({ className, tone, icon, role, children, ...props }: AlertProps) {
  const t = tone ?? "info";
  const shownIcon = icon === undefined ? defaultIcon[t] : icon;
  return (
    <div
      data-slot="alert"
      data-tone={t}
      role={role ?? (t === "danger" || t === "warning" ? "alert" : "status")}
      className={cn(alertVariants({ tone: t }), !shownIcon && "grid-cols-1", className)}
      {...props}
    >
      {/* the tape */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute -top-2.5 start-6 h-5 w-16 -rotate-3 rounded-[3px] opacity-90",
          "bg-[repeating-linear-gradient(-45deg,transparent_0_5px,rgb(255_255_255/0.28)_5px_10px)]",
          "shadow-[0_1px_2px_rgb(var(--yay-shadow-ink)/0.2)]",
          tapeTone[t],
        )}
      />
      {shownIcon ? (
        <span
          aria-hidden="true"
          className={cn(
            "row-span-3 grid size-8 place-items-center rounded-full border-2 border-edge shadow-sticker",
            iconTone[t],
          )}
        >
          {shownIcon}
        </span>
      ) : null}
      {children}
    </div>
  );
}

export function AlertTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="alert-title"
      className={cn("pt-1 font-display text-base font-extrabold leading-tight", className)}
      {...props}
    />
  );
}

export function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("text-sm leading-relaxed text-fg-muted [&_a]:font-semibold [&_a]:text-fg [&_a]:underline", className)}
      {...props}
    />
  );
}

/** Optional row of buttons under the description. */
export function AlertActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-actions" className={cn("mt-2 flex flex-wrap gap-2", className)} {...props} />;
}
