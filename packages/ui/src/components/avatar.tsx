"use client";

import * as React from "react";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/** Avatar — a round photo sticker. Falls back to initials on a bright dot. */
export const avatarVariants = cva(
  [
    "relative inline-flex shrink-0 select-none overflow-hidden rounded-full",
    "border-edge bg-sunken shadow-sticker",
  ],
  {
    variants: {
      size: {
        sm: "size-8 border-2 text-xs",
        md: "size-11 border-[3px] text-sm",
        lg: "size-16 border-4 text-xl",
      },
    },
    defaultVariants: { size: "md" },
  },
);

const toneClass = {
  tomato: "bg-primary text-on-primary",
  sunny: "bg-accent text-on-accent",
  mint: "bg-success text-on-success",
  sky: "bg-sky text-ink",
  berry: "bg-berry text-ink",
} as const;

export type AvatarTone = keyof typeof toneClass;

export interface AvatarProps
  extends React.ComponentProps<typeof AvatarPrimitive.Root>,
    VariantProps<typeof avatarVariants> {}

export function Avatar({ className, size, ...props }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(avatarVariants({ size }), className)}
      {...props}
    />
  );
}

export function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full object-cover", className)}
      {...props}
    />
  );
}

export interface AvatarFallbackProps
  extends React.ComponentProps<typeof AvatarPrimitive.Fallback> {
  tone?: AvatarTone;
}

export function AvatarFallback({ className, tone = "sunny", ...props }: AvatarFallbackProps) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center font-display font-extrabold uppercase tracking-tight",
        toneClass[tone],
        className,
      )}
      {...props}
    />
  );
}

export interface AvatarGroupProps extends React.ComponentProps<"div"> {
  /** Show at most this many; the rest become a "+N" sticker. */
  max?: number;
  /** The real headcount when you only pass some avatars (e.g. 3 of 48). */
  total?: number;
  size?: VariantProps<typeof avatarVariants>["size"];
  /** Words for the "+N" sticker's name. */
  moreLabel?: (hidden: number) => string;
}

/** Overlapping stack, each avatar slapped on at its own angle. */
export function AvatarGroup({ className, max, total, size, moreLabel = (n) => `${n} more`, children, ...props }: AvatarGroupProps) {
  const kids = React.Children.toArray(children);
  const shown = max !== undefined ? kids.slice(0, max) : kids;
  const hidden = Math.max(0, (total ?? kids.length) - shown.length);
  return (
    <div
      data-slot="avatar-group"
      role={props["aria-label"] ? "group" : undefined}
      className={cn(
        "flex items-center -space-x-3 rtl:space-x-reverse",
        "*:data-[slot=avatar]:transition-[translate,rotate] *:data-[slot=avatar]:duration-200 *:data-[slot=avatar]:ease-pop",
        "[&>[data-slot=avatar]:nth-child(odd)]:-rotate-6 [&>[data-slot=avatar]:nth-child(even)]:rotate-6",
        "*:data-[slot=avatar]:hover:z-10 *:data-[slot=avatar]:hover:-translate-y-1.5 *:data-[slot=avatar]:hover:rotate-0",
        "motion-reduce:*:data-[slot=avatar]:transition-none",
        className,
      )}
      {...props}
    >
      {shown}
      {hidden > 0 ? (
        <span
          data-slot="avatar-more"
          role="img"
          aria-label={moreLabel(hidden)}
          className={cn(avatarVariants({ size }), "items-center justify-center bg-fg font-display font-extrabold tracking-tight text-surface")}
        >
          <span aria-hidden="true">+{hidden > 99 ? "99" : hidden}</span>
        </span>
      ) : null}
    </div>
  );
}

const statusStyle = {
  online: { label: "Online", dot: "bg-success", mark: null },
  away: { label: "Away", dot: "bg-accent", mark: "moon" },
  busy: { label: "Busy", dot: "bg-primary", mark: "bar" },
  offline: { label: "Offline", dot: "bg-surface", mark: "ring" },
} as const;

export type AvatarStatusValue = keyof typeof statusStyle;

export interface AvatarStatusProps extends React.ComponentProps<"span"> {
  status: AvatarStatusValue;
  /** Override the spoken word ("In a meeting"). */
  label?: string;
}

/**
 * AvatarStatus — wraps an Avatar and adds a presence dot. Each state has its
 * own shape as well as colour (busy has a bar, away a bite, offline is hollow),
 * and the word is there for screen readers.
 */
export function AvatarStatus({ status, label, className, children, ...props }: AvatarStatusProps) {
  const s = statusStyle[status];
  return (
    <span data-slot="avatar-status" data-status={status} className={cn("relative inline-flex shrink-0", className)} {...props}>
      {children}
      <span
        aria-hidden="true"
        className={cn(
          "absolute -bottom-0.5 -end-0.5 grid size-[34%] min-h-3 min-w-3 place-items-center overflow-hidden rounded-full border-[3px] border-edge",
          s.dot,
        )}
      >
        {s.mark === "bar" ? <span className="h-[2px] w-1/2 rounded-full bg-[#fff]" /> : null}
        {s.mark === "moon" ? <span className="absolute -end-[15%] -top-[15%] size-[70%] rounded-full bg-edge" /> : null}
        {s.mark === "ring" ? <span className="size-1/3 rounded-full bg-fg-muted/40" /> : null}
      </span>
      <span className="sr-only">{label ?? s.label}</span>
    </span>
  );
}
