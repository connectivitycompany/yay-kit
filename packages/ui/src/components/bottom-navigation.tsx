"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from "react";
import { Slot } from "radix-ui";
import { cn } from "../lib/cn";

/**
 * BottomNavigation — the tab bar along the bottom of a phone screen.
 * The current tab peels up off the bar and glides to the next one. Items are links (pass `asChild` to
 * wrap your router's Link) or buttons when you give `onValueChange`.
 *
 * Add `fixed` to pin it to the bottom edge (it respects the iPhone home bar).
 */

export interface BottomNavigationItem {
  value: string;
  label: string;
  icon: ReactNode;
  href?: string;
  /** Small count sticker, e.g. unread messages. */
  badge?: number;
}

export interface BottomNavigationProps extends Omit<ComponentProps<"nav">, "children"> {
  items: BottomNavigationItem[];
  value: string;
  onValueChange?: (value: string) => void;
  /** Pin to the bottom of the viewport. */
  fixed?: boolean;
  /** `active` shows only the current tab's label; screen readers still get them all. */
  labels?: "all" | "active";
  /** What a `fixed` bar does while people scroll down. It comes back on the way up, or when it gets focus. */
  whileScrolling?: "stay" | "hide" | "minimize";
  /** The scrolling element, when it isn't the page. */
  scrollRef?: RefObject<HTMLElement | null>;
  /** Render each item through your own link component. */
  renderLink?: (item: BottomNavigationItem, props: ComponentProps<"a">) => ReactNode;
  "aria-label"?: string;
}

/** True while the page (or `target`) is being scrolled down; false again on the way up. */
const useScrollingDown = (on: boolean, target?: RefObject<HTMLElement | null>) => {
  const [down, setDown] = useState(false);
  useEffect(() => {
    if (!on) return setDown(false);
    const el = target?.current;
    const at = () => (el ? el.scrollTop : window.scrollY);
    let last = at();
    const onScroll = () => {
      const now = at();
      // ignore tiny moves, so a resting finger doesn't make the bar flicker
      if (Math.abs(now - last) < 6) return;
      setDown(now > last && now > 6);
      last = now;
    };
    const from = el ?? window;
    from.addEventListener("scroll", onScroll, { passive: true });
    return () => from.removeEventListener("scroll", onScroll);
  }, [on, target]);
  return down;
};

export const BottomNavigation = ({
  items,
  value,
  onValueChange,
  fixed = false,
  labels = "all",
  whileScrolling = "stay",
  scrollRef,
  renderLink,
  className,
  "aria-label": ariaLabel = "Main",
  ...props
}: BottomNavigationProps) => {
  const listRef = useRef<HTMLUListElement>(null);
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const down = useScrollingDown(whileScrolling !== "stay", scrollRef);
  const small = down && whileScrolling === "minimize";
  const hidden = down && whileScrolling === "hide";

  // one sticker for the whole bar, laid over the current tab's icon
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const icon = list.querySelector<HTMLElement>('[data-active] [data-icon]');
      const tab = icon?.offsetParent as HTMLElement | null;
      if (!icon?.offsetWidth || !tab) return setSpot(null);
      const x = tab.offsetLeft + icon.offsetLeft;
      const y = tab.offsetTop + icon.offsetTop;
      setSpot((s) => (s && s.x === x && s.y === y ? s : { x, y }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    list.querySelectorAll("li, [data-label]").forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [value, items.length]);

  return (
    <nav
      data-slot="bottom-navigation"
      aria-label={ariaLabel}
      data-hidden={hidden ? "" : undefined}
      data-minimized={small ? "" : undefined}
      className={cn(
        "w-full border-t-[3px] border-edge bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_-12px_rgb(var(--yay-shadow-ink)/0.35)]",
        fixed && "fixed inset-x-0 bottom-0 z-30",
        whileScrolling === "hide" && "transition-[translate] duration-300 ease-settle focus-within:translate-y-0 motion-reduce:transition-none",
        hidden && "translate-y-[calc(100%+0.5rem)]",
        className,
      )}
      {...props}
    >
      <div className="relative">
      {spot ? (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-0 top-0 h-8 w-12 -rotate-3 rounded-full border-2 border-edge bg-accent shadow-sticker",
            "transition-transform duration-(--yay-duration-base) ease-pop motion-reduce:rotate-0 motion-reduce:transition-none",
          )}
          style={{ transform: `translate(${spot.x}px, ${spot.y}px)` }}
        />
      ) : null}
      <ul ref={listRef} className="m-0 grid list-none p-1.5" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((item) => {
          const active = item.value === value;
          const cls = cn(
            "group relative flex w-full flex-col items-center justify-center gap-0.5 rounded-[14px] px-1 pt-1.5 pb-1 text-[11px] font-semibold text-fg-muted no-underline",
            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:-outline-offset-2 focus-visible:outline-focus",
            "transition-colors duration-(--yay-duration-base) hover:text-fg",
            "transition-[color,min-height] motion-reduce:transition-none",
            small ? "min-h-11" : "min-h-14",
            active && "text-fg",
          );
          const showLabel = !small && (labels === "all" || active);
          const inner = (
            <>
              <span
                aria-hidden="true"
                data-icon=""
                className={cn(
                  "relative grid h-8 w-12 place-items-center rounded-full transition-[translate,rotate,background-color,box-shadow] duration-(--yay-duration-base) ease-pop [&_svg]:size-5",
                  active
                    ? cn("-rotate-3 text-on-accent motion-reduce:rotate-0", !spot && "border-2 border-edge bg-accent shadow-sticker")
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
              <span
                data-label=""
                className={cn(
                  "grid max-w-full transition-[grid-template-rows,opacity] duration-(--yay-duration-base) ease-settle motion-reduce:transition-none",
                  showLabel ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <span className={cn("min-h-0 overflow-hidden text-ellipsis whitespace-nowrap", active && "font-display font-extrabold")}>{item.label}</span>
              </span>
              {item.badge ? <span className="sr-only">, {item.badge} new</span> : null}
            </>
          );
          const common = { "aria-current": active ? ("page" as const) : undefined, className: cls };
          return (
            <li key={item.value} className="flex" data-active={active ? "" : undefined}>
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
      </div>
    </nav>
  );
};
