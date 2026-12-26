"use client";

import * as React from "react";
import { NavigationMenu as NavPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { ChevronDownIcon } from "../lib/icons";

/**
 * NavigationMenu — site navigation where some items open a panel of links.
 * Panels pop out as one shared sticker that resizes as you move between items.
 * Arrow keys move between items; Tab goes into an open panel; Escape closes.
 */

/** Space kept between an open panel and the edge of the page. */
const EDGE = 16;

/**
 * Keeps the shared panel on the page: it sits centred under the bar, and slides
 * sideways when that would push it past an edge.
 */
function useKeepOnPage() {
  const anchorRef = React.useRef<HTMLDivElement>(null);
  const cleanup = React.useRef<(() => void) | null>(null);
  // The panel mounts and unmounts as the menu opens and closes, so follow it with a callback ref.
  const panelRef = React.useCallback((panel: HTMLDivElement | null) => {
    cleanup.current?.();
    cleanup.current = null;
    if (!panel) return;
    const place = () => {
      const anchor = anchorRef.current?.getBoundingClientRect();
      if (!anchor) return;
      const page = document.documentElement.clientWidth;
      const width = panel.offsetWidth;
      const left = anchor.left + anchor.width / 2 - width / 2;
      const wanted = Math.max(EDGE, Math.min(left, page - EDGE - width));
      panel.style.left = `${wanted - left}px`;
    };
    place();
    window.addEventListener("resize", place);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    observer?.observe(panel);
    cleanup.current = () => {
      window.removeEventListener("resize", place);
      observer?.disconnect();
    };
  }, []);
  return { anchorRef, panelRef };
}

export function NavigationMenu({
  className,
  children,
  viewport = true,
  ...props
}: React.ComponentProps<typeof NavPrimitive.Root> & { viewport?: boolean }) {
  const { anchorRef, panelRef } = useKeepOnPage();
  return (
    <NavPrimitive.Root
      data-slot="navigation-menu"
      className={cn("relative z-20 flex h-fit max-w-max flex-1 items-center justify-center self-start", className)}
      {...props}
    >
      {children}
      {viewport ? (
        <div ref={anchorRef} className="absolute inset-x-0 top-full flex justify-center pt-2.5">
          <NavPrimitive.Viewport
            ref={panelRef}
            data-slot="navigation-menu-viewport"
            className={cn(
              // shrink-0: the panel is often wider than the bar it hangs from
              "relative h-[calc(var(--radix-navigation-menu-viewport-height)+2*var(--yay-edge-width))] w-[calc(100vw-2rem)] shrink-0 origin-[top_center] overflow-hidden",
              "sm:w-[calc(var(--radix-navigation-menu-viewport-width)+2*var(--yay-edge-width))]",
              "rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker-lift",
              "transition-[width,height] duration-(--yay-duration-base) ease-settle",
              "data-[state=open]:animate-yay-pop-in data-[state=closed]:animate-yay-pop-out motion-reduce:animate-none! motion-reduce:transition-none",
            )}
          />
        </div>
      ) : null}
    </NavPrimitive.Root>
  );
}

export function NavigationMenuList({ className, ...props }: React.ComponentProps<typeof NavPrimitive.List>) {
  return (
    <NavPrimitive.List
      data-slot="navigation-menu-list"
      className={cn(
        "flex list-none items-center gap-1 rounded-[16px] border-(length:--yay-edge-width) border-edge bg-surface p-1 shadow-sticker",
        className,
      )}
      {...props}
    />
  );
}

export const NavigationMenuItem = NavPrimitive.Item;

const triggerClasses = cn(
  "group inline-flex h-10 select-none items-center gap-1.5 rounded-[11px] px-3.5 font-display text-sm font-bold text-fg",
  "transition-[background-color,rotate] duration-150",
  "hover:bg-fg/6 data-[state=open]:-rotate-[1.5deg] data-[state=open]:bg-accent data-[state=open]:text-on-accent motion-reduce:data-[state=open]:rotate-0",
  "data-[active]:bg-fg/8",
  "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
);

export function NavigationMenuTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NavPrimitive.Trigger>) {
  return (
    <NavPrimitive.Trigger data-slot="navigation-menu-trigger" className={cn(triggerClasses, className)} {...props}>
      {children}
      <ChevronDownIcon
        aria-hidden="true"
        className="size-3.5 transition-[rotate] duration-(--yay-duration-base) ease-pop group-data-[state=open]:rotate-180 motion-reduce:transition-none"
      />
    </NavPrimitive.Trigger>
  );
}

export function NavigationMenuContent({ className, ...props }: React.ComponentProps<typeof NavPrimitive.Content>) {
  return (
    <NavPrimitive.Content
      data-slot="navigation-menu-content"
      className={cn(
        "start-0 top-0 w-full p-3 sm:absolute sm:w-auto",
        "data-[motion=from-end]:animate-yay-fade-in data-[motion=from-start]:animate-yay-fade-in data-[motion=to-end]:animate-yay-fade-out data-[motion=to-start]:animate-yay-fade-out motion-reduce:animate-none!",
        className,
      )}
      {...props}
    />
  );
}

/** A plain link in the bar, or a rich link inside a panel. */
export function NavigationMenuLink({
  className,
  ...props
}: React.ComponentProps<typeof NavPrimitive.Link>) {
  return (
    <NavPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        "block rounded-[12px] outline-none transition-[background-color,rotate] duration-150",
        "data-[active]:font-bold",
        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
        className,
      )}
      {...props}
    />
  );
}

/** Styled top-level link that sits in the bar next to triggers. */
export const navigationMenuTriggerStyle = () => triggerClasses;

/** A rich link card for inside panels: title + short description. */
export function NavigationMenuCard({
  title,
  children,
  className,
  ...props
}: React.ComponentProps<typeof NavPrimitive.Link> & { title: React.ReactNode }) {
  return (
    <NavigationMenuLink
      className={cn(
        "flex flex-col gap-1 p-3 hover:bg-fg/6 focus-visible:bg-fg/6",
        className,
      )}
      {...props}
    >
      <span className="font-display font-extrabold leading-tight">{title}</span>
      {children ? <span className="text-sm leading-snug text-fg-muted">{children}</span> : null}
    </NavigationMenuLink>
  );
}
