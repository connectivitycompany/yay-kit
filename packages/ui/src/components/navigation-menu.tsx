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

export function NavigationMenu({
  className,
  children,
  viewport = true,
  ...props
}: React.ComponentProps<typeof NavPrimitive.Root> & { viewport?: boolean }) {
  return (
    <NavPrimitive.Root
      data-slot="navigation-menu"
      className={cn("relative z-20 flex max-w-max flex-1 items-center justify-center", className)}
      {...props}
    >
      {children}
      {viewport ? (
        <div className="absolute start-0 top-full flex justify-center pt-2.5">
          <NavPrimitive.Viewport
            data-slot="navigation-menu-viewport"
            className={cn(
              "relative h-(--radix-navigation-menu-viewport-height) w-[calc(100vw-2rem)] origin-[top_center] overflow-hidden sm:w-(--radix-navigation-menu-viewport-width)",
              "rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker-lift",
              "transition-[width,height] duration-(--yay-duration-base) ease-settle",
              "data-[state=open]:animate-yay-pop-in data-[state=closed]:animate-yay-pop-out motion-reduce:animate-none motion-reduce:transition-none",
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
        "data-[motion=from-end]:animate-yay-fade-in data-[motion=from-start]:animate-yay-fade-in data-[motion=to-end]:animate-yay-fade-out data-[motion=to-start]:animate-yay-fade-out motion-reduce:animate-none",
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
        "flex flex-col gap-1 p-3 hover:-rotate-[0.6deg] hover:bg-accent/40 focus-visible:bg-accent/40 motion-reduce:hover:rotate-0",
        className,
      )}
      {...props}
    >
      <span className="font-display font-extrabold leading-tight">{title}</span>
      {children ? <span className="text-sm leading-snug text-fg-muted">{children}</span> : null}
    </NavigationMenuLink>
  );
}
