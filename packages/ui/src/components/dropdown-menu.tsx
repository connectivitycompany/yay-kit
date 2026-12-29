"use client";

import type { ComponentProps } from "react";
import { DropdownMenu as MenuPrimitive } from "radix-ui";
import { anchored } from "../lib/anchored";
import { cn } from "../lib/cn";
import { usePortalContainer } from "./utilities";
import { CheckIcon, ChevronRightIcon, DotIcon } from "../lib/icons";
import { menuItem, menuLabel, menuSeparator, menuSurface } from "../lib/surfaces";

/**
 * DropdownMenu — a sticker list. The highlighted row gets a soft tint;
 * separators are the dashed cut line. Full keyboard support, typeahead and submenus.
 */

const { Root, useAnchor } = anchored<ComponentProps<typeof MenuPrimitive.Root>>(MenuPrimitive.Root);

/** Closes by itself when its button leaves the page, for example when a resize swaps the header. */
export const DropdownMenu = Root;
export const DropdownMenuTrigger = ({ ref, ...props }: ComponentProps<typeof MenuPrimitive.Trigger>) => <MenuPrimitive.Trigger ref={useAnchor(ref)} {...props} />;
export const DropdownMenuGroup = MenuPrimitive.Group;
export const DropdownMenuPortal = MenuPrimitive.Portal;
export const DropdownMenuSub = MenuPrimitive.Sub;
export const DropdownMenuRadioGroup = MenuPrimitive.RadioGroup;

export const DropdownMenuContent = ({
  className,
  sideOffset = 8,
  ...props
}: ComponentProps<typeof MenuPrimitive.Content>) => (
  <MenuPrimitive.Portal container={usePortalContainer()}>
    <MenuPrimitive.Content
      data-slot="dropdown-menu-content"
      sideOffset={sideOffset}
      collisionPadding={12}
      className={cn(
        menuSurface,
        "max-h-(--radix-dropdown-menu-content-available-height) origin-(--radix-dropdown-menu-content-transform-origin)",
        className,
      )}
      {...props}
    />
  </MenuPrimitive.Portal>
);

export interface DropdownMenuItemProps extends ComponentProps<typeof MenuPrimitive.Item> {
  /** `danger` turns the row red, for destructive actions. */
  tone?: "default" | "danger";
  inset?: boolean;
}

export const DropdownMenuItem = ({ className, tone = "default", inset, ...props }: DropdownMenuItemProps) => (
  <MenuPrimitive.Item
    data-slot="dropdown-menu-item"
    data-tone={tone}
    className={cn(
      menuItem,
      inset && "ps-9",
      tone === "danger" &&
        "text-danger data-highlighted:bg-danger/10",
      className,
    )}
    {...props}
  />
);

export const DropdownMenuCheckboxItem = ({
  className,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.CheckboxItem>) => (
  <MenuPrimitive.CheckboxItem
    data-slot="dropdown-menu-checkbox-item"
    className={cn(menuItem, "ps-9", className)}
    {...props}
  >
    <span className="absolute start-3 grid size-4 place-items-center">
      <MenuPrimitive.ItemIndicator className="animate-yay-stamp motion-reduce:animate-none">
        <CheckIcon />
      </MenuPrimitive.ItemIndicator>
    </span>
    {children}
  </MenuPrimitive.CheckboxItem>
);

export const DropdownMenuRadioItem = ({
  className,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.RadioItem>) => (
  <MenuPrimitive.RadioItem
    data-slot="dropdown-menu-radio-item"
    className={cn(menuItem, "ps-9", className)}
    {...props}
  >
    <span className="absolute start-3 grid size-4 place-items-center">
      <MenuPrimitive.ItemIndicator className="animate-yay-stamp motion-reduce:animate-none">
        <DotIcon />
      </MenuPrimitive.ItemIndicator>
    </span>
    {children}
  </MenuPrimitive.RadioItem>
);

export const DropdownMenuLabel = ({
  className,
  inset,
  ...props
}: ComponentProps<typeof MenuPrimitive.Label> & { inset?: boolean }) => (
  <MenuPrimitive.Label
    data-slot="dropdown-menu-label"
    className={cn(menuLabel, inset && "ps-9", className)}
    {...props}
  />
);

export const DropdownMenuSeparator = ({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Separator>) => (
  <MenuPrimitive.Separator
    data-slot="dropdown-menu-separator"
    className={cn(menuSeparator, className)}
    {...props}
  />
);

/** Right-aligned keyboard hint, e.g. ⌘K. Decorative — the shortcut itself is yours to wire. */
export const DropdownMenuShortcut = ({ className, ...props }: ComponentProps<"kbd">) => (
  <kbd
    data-slot="dropdown-menu-shortcut"
    className={cn(
      "ms-auto rounded-[6px] border-2 border-line bg-sunken px-1.5 py-px font-mono text-[0.7rem] font-semibold tracking-wide text-fg-muted",
      "in-data-highlighted:border-current/25 in-data-highlighted:bg-transparent in-data-highlighted:text-current",
      className,
    )}
    {...props}
  />
);

export const DropdownMenuSubTrigger = ({
  className,
  inset,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubTrigger> & { inset?: boolean }) => (
  <MenuPrimitive.SubTrigger
    data-slot="dropdown-menu-sub-trigger"
    className={cn(
      menuItem,
      "data-[state=open]:bg-accent data-[state=open]:text-on-accent",
      inset && "ps-9",
      className,
    )}
    {...props}
  >
    {children}
    <ChevronRightIcon className="ms-auto rtl:rotate-180" />
  </MenuPrimitive.SubTrigger>
);

export const DropdownMenuSubContent = ({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubContent>) => (
  <MenuPrimitive.Portal container={usePortalContainer()}>
    <MenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      sideOffset={6}
      collisionPadding={12}
      className={cn(menuSurface, "origin-(--radix-dropdown-menu-content-transform-origin)", className)}
      {...props}
    />
  </MenuPrimitive.Portal>
);
