"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/**
 * Banner — an announcement strip for the top of a page ("New: holo packs!").
 * With `storageKey`, closing it is remembered on this device, so it stays
 * gone next visit. Keep it short: one line plus an optional link or button.
 */

const bannerVariants = cva(
  "relative flex w-full items-center gap-3 border-b-[3px] border-edge px-4 py-2.5 text-sm sm:justify-center",
  {
    variants: {
      tone: {
        sunny: "bg-accent text-on-accent",
        tomato: "bg-primary text-on-primary",
        mint: "bg-success text-on-success",
        ink: "bg-fg text-canvas",
        paper: "bg-surface text-fg",
      },
    },
    defaultVariants: { tone: "sunny" },
  },
);

export interface BannerProps extends Omit<React.ComponentProps<"section">, "title">, VariantProps<typeof bannerVariants> {
  /** Names the region for screen readers. */
  label?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  dismissible?: boolean;
  /** Remember the close in localStorage under this key. */
  storageKey?: string;
  onDismiss?: () => void;
  closeLabel?: string;
}

export function Banner({
  tone,
  label = "Announcement",
  icon,
  action,
  dismissible = false,
  storageKey,
  onDismiss,
  closeLabel = "Dismiss announcement",
  className,
  children,
  ...props
}: BannerProps) {
  const [open, setOpen] = React.useState(true);

  React.useEffect(() => {
    if (!storageKey) return;
    try {
      if (localStorage.getItem(storageKey) === "dismissed") setOpen(false);
    } catch {
      /* storage blocked: just show it */
    }
  }, [storageKey]);

  if (!open) return null;

  return (
    <section data-slot="banner" aria-label={label} className={cn(bannerVariants({ tone }), dismissible && "pe-14", className)} {...props}>
      {icon ? (
        <span aria-hidden="true" className="grid size-7 shrink-0 -rotate-6 place-items-center rounded-full border-2 border-edge bg-surface text-fg shadow-sticker [&_svg]:size-4">
          {icon}
        </span>
      ) : null}
      <p className="m-0 min-w-0 font-semibold text-pretty">{children}</p>
      {action ? <div className="shrink-0">{action}</div> : null}
      {dismissible ? (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={() => {
            setOpen(false);
            if (storageKey) {
              try {
                localStorage.setItem(storageKey, "dismissed");
              } catch {
                /* ignore */
              }
            }
            onDismiss?.();
          }}
          className="absolute end-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full transition-[background-color,rotate] duration-(--yay-duration-quick) hover:rotate-90 hover:bg-[currentColor]/15 motion-reduce:hover:rotate-0 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-current"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      ) : null}
    </section>
  );
}

export { bannerVariants };
