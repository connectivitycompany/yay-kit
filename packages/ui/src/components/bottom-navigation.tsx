"use client";

import * as React from "react";
import { Slot } from "radix-ui";
import { cn } from "../lib/cn";

/**
 * BottomNavigation — the tab bar along the bottom of a phone screen.
 * The current tab peels up off the bar. Items are links (pass `asChild` to
 * wrap your router's Link) or buttons when you give `onValueChange`.
 *
 * Add `fixed` to pin it to the bottom edge (it respects the iPhone home bar).
 */

export interface BottomNavigationItem {
  value: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  /** Small count sticker, e.g. unread messages. */
  badge?: number;
}

export interface BottomNavigationProps extends Omit<React.ComponentProps<"nav">, "children"> {
  items: BottomNavigationItem[];
  value: string;
  onValueChange?: (value: string) => void;
  /** Pin to the bottom of the viewport. */
  fixed?: boolean;
  /** Render each item through your own link component. */
  renderLink?: (item: BottomNavigationItem, props: React.ComponentProps<"a">) => React.ReactNode;
  "aria-label"?: string;
}

export function BottomNavigation({
  items,
  value,
  onValueChange,
  fixed = false,
  renderLink,
  className,
  "aria-label": ariaLabel = "Main",
  ...props
}: BottomNavigationProps) {
  return (
    <nav
      data-slot="bottom-navigation"
      aria-label={ariaLabel}
      className={cn(
        "w-full border-t-[3px] border-edge bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_-12px_rgb(var(--yay-shadow-ink)/0.35)]",
        fixed && "fixed inset-x-0 bottom-0 z-30",
        className,
      )}
      {...props}
    >
      <ul className="m-0 grid list-none p-1.5" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((item) => {
          const active = item.value === value;
          const cls = cn(
            "group relative flex min-h-14 w-full flex-col items-center justify-center gap-0.5 rounded-[14px] px-1 pt-1.5 pb-1 text-[11px] font-semibold text-fg-muted no-underline",
            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:-outline-offset-2 focus-visible:outline-focus",
            "transition-colors duration-(--yay-duration-quick) hover:text-fg",
            active && "text-fg",
          );
          const inner = (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  "relative grid h-8 w-12 place-items-center rounded-full transition-[translate,rotate,background-color,box-shadow] duration-(--yay-duration-base) ease-pop [&_svg]:size-5",
                  active
                    ? "-translate-y-1 -rotate-3 border-2 border-edge bg-accent text-on-accent shadow-sticker motion-reduce:translate-y-0 motion-reduce:rotate-0"
                    : "group-hover:bg-fg/6",
                )}
              >
                {item.icon}
                {item.badge ? (
                  <span className="absolute -end-1 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-edge bg-primary px-1 text-[10px] font-bold leading-none text-on-primary">
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                ) : null}
              </span>
              <span className={cn("truncate", active && "font-display font-extrabold")}>{item.label}</span>
              {item.badge ? <span className="sr-only">, {item.badge} new</span> : null}
            </>
          );
          const common = { "aria-current": active ? ("page" as const) : undefined, className: cls };
          return (
            <li key={item.value} className="flex">
              {item.href ? (
                renderLink ? (
                  <Slot.Root {...common}>{renderLink(item, { href: item.href, children: inner })}</Slot.Root>
                ) : (
                  <a href={item.href} {...common} onClick={() => onValueChange?.(item.value)}>
                    {inner}
                  </a>
                )
              ) : (
                <button type="button" {...common} onClick={() => onValueChange?.(item.value)}>
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
