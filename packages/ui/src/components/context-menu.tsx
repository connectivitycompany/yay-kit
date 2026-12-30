"use client";

import type { ComponentProps } from "react";
import { ContextMenu as MenuPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { usePortalContainer } from "./utilities";
import { CheckIcon, ChevronRightIcon, DotIcon } from "../lib/icons";
import { menuItem, menuLabel, menuSeparator, menuSurface } from "../lib/surfaces";

/**
 * ContextMenu — the sticker list you get from a right-click (or long-press on
 * touch, or the Menu key / Shift+F10 on a keyboard). Same parts and look as
 * DropdownMenu.
 *
 * Context menus are hidden by nature: always offer the same actions somewhere
 * visible too (a toolbar, a "…" DropdownMenu).
 */

export const ContextMenu = MenuPrimitive.Root;
export const ContextMenuGroup = MenuPrimitive.Group;
export const ContextMenuSub = MenuPrimitive.Sub;
export const ContextMenuRadioGroup = MenuPrimitive.RadioGroup;

export const ContextMenuTrigger = ({ className, ...props }: ComponentProps<typeof MenuPrimitive.Trigger>) => (
  <MenuPrimitive.Trigger
    data-slot="context-menu-trigger"
    className={cn("select-none [-webkit-touch-callout:none] data-[state=open]:outline-3 data-[state=open]:outline-dashed data-[state=open]:outline-offset-4 data-[state=open]:outline-line min-w-0 wrap-anywhere", className)}
    {...props}
  />
);

export const ContextMenuContent = ({ className, ...props }: ComponentProps<typeof MenuPrimitive.Content>) => (
  <MenuPrimitive.Portal container={usePortalContainer()}>
    <MenuPrimitive.Content
      data-slot="context-menu-content"
      collisionPadding={12}
      className={cn(
        menuSurface,
        "max-h-(--radix-context-menu-content-available-height) origin-(--radix-context-menu-content-transform-origin)",
        className,
      )}
      {...props}
    />
  </MenuPrimitive.Portal>
);

export const ContextMenuItem = ({
  className,
  tone = "default",
  inset,
  ...props
}: ComponentProps<typeof MenuPrimitive.Item> & { tone?: "default" | "danger"; inset?: boolean }) => (
  <MenuPrimitive.Item
    data-slot="context-menu-item"
    data-tone={tone}
    className={cn(
      menuItem,
      inset && "ps-9",
      tone === "danger" && "text-danger data-highlighted:bg-danger/10",
      className,
    )}
    {...props}
  />
);

export const ContextMenuCheckboxItem = ({
  className,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.CheckboxItem>) => (
  <MenuPrimitive.CheckboxItem data-slot="context-menu-checkbox-item" className={cn(menuItem, "ps-9", className)} {...props}>
    <span className="absolute start-3 grid size-4 place-items-center">
      <MenuPrimitive.ItemIndicator className="animate-yay-stamp motion-reduce:animate-none">
        <CheckIcon />
      </MenuPrimitive.ItemIndicator>
    </span>
    {children}
  </MenuPrimitive.CheckboxItem>
);

export const ContextMenuRadioItem = ({
  className,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.RadioItem>) => (
  <MenuPrimitive.RadioItem data-slot="context-menu-radio-item" className={cn(menuItem, "ps-9", className)} {...props}>
    <span className="absolute start-3 grid size-4 place-items-center">
      <MenuPrimitive.ItemIndicator className="animate-yay-stamp motion-reduce:animate-none">
        <DotIcon />
      </MenuPrimitive.ItemIndicator>
    </span>
    {children}
  </MenuPrimitive.RadioItem>
);

export const ContextMenuLabel = ({
  className,
  inset,
  ...props
}: ComponentProps<typeof MenuPrimitive.Label> & { inset?: boolean }) => <MenuPrimitive.Label data-slot="context-menu-label" className={cn(menuLabel, inset && "ps-9", className)} {...props} />;

export const ContextMenuSeparator = ({ className, ...props }: ComponentProps<typeof MenuPrimitive.Separator>) => <MenuPrimitive.Separator data-slot="context-menu-separator" className={cn(menuSeparator, className)} {...props} />;

export const ContextMenuShortcut = ({ className, ...props }: ComponentProps<"kbd">) => (
  <kbd
    data-slot="context-menu-shortcut"
    className={cn(
      "ms-auto rounded-[6px] border-2 border-line bg-sunken px-1.5 py-px font-mono text-[0.7rem] font-semibold tracking-wide text-fg-muted",
      "in-data-highlighted:border-current/25 in-data-highlighted:bg-transparent in-data-highlighted:text-current",
      className,
    )}
    {...props}
  />
);

export const ContextMenuSubTrigger = ({
  className,
  inset,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubTrigger> & { inset?: boolean }) => (
  <MenuPrimitive.SubTrigger
    data-slot="context-menu-sub-trigger"
    className={cn(menuItem, "data-[state=open]:bg-accent data-[state=open]:text-on-accent", inset && "ps-9", className)}
    {...props}
  >
    {children}
    <ChevronRightIcon className="ms-auto rtl:rotate-180" />
  </MenuPrimitive.SubTrigger>
);

export const ContextMenuSubContent = ({ className, ...props }: ComponentProps<typeof MenuPrimitive.SubContent>) => (
  <MenuPrimitive.Portal container={usePortalContainer()}>
    <MenuPrimitive.SubContent
      data-slot="context-menu-sub-content"
      collisionPadding={12}
      className={cn(menuSurface, "origin-(--radix-context-menu-content-transform-origin)", className)}
      {...props}
    />
  </MenuPrimitive.Portal>
);
