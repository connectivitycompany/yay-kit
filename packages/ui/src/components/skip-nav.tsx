import * as React from "react";
import { VisuallyHidden as VisuallyHiddenPrimitive } from "radix-ui";
import { cn } from "../lib/cn";

/**
 * SkipNavLink — the first thing keyboard users reach. Invisible until it gets
 * focus, then it slaps onto the top corner as a sticker. Pair it with
 * SkipNavContent around your main content.
 *
 *   <SkipNavLink />            // first element in <body>
 *   <Header />
 *   <SkipNavContent>…</SkipNavContent>
 */

const DEFAULT_ID = "yay-skip-nav";

export function SkipNavLink({
  contentId = DEFAULT_ID,
  className,
  children = "Skip to content",
  ...props
}: React.ComponentProps<"a"> & { contentId?: string }) {
  return (
    <a
      data-slot="skip-nav-link"
      href={`#${contentId}`}
      className={cn(
        "fixed start-4 top-4 z-[100] -translate-y-[200%] rounded-sticker border-(length:--yay-edge-width) border-edge bg-accent px-4 py-2.5",
        "font-display font-bold text-on-accent shadow-sticker-lift",
        "focus-visible:translate-y-0 focus-visible:-rotate-2 transition-[translate,rotate] duration-(--yay-duration-base) ease-pop",
        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus",
        "motion-reduce:transition-none motion-reduce:focus-visible:rotate-0",
        className,
      )}
      {...props}
    >
      {children}
    </a>
  );
}

export function SkipNavContent({
  id = DEFAULT_ID,
  className,
  ...props
}: React.ComponentProps<"div">) {
  return <div data-slot="skip-nav-content" id={id} tabIndex={-1} className={cn("outline-none", className)} {...props} />;
}

/** VisuallyHidden — text for screen readers only (still in the DOM, still read). */
export function VisuallyHidden(props: React.ComponentProps<typeof VisuallyHiddenPrimitive.Root>) {
  return <VisuallyHiddenPrimitive.Root data-slot="visually-hidden" {...props} />;
}
