"use client";

import * as React from "react";
import { Menubar as MenubarPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { usePortalContainer } from "./utilities";
import { CheckIcon, ChevronRightIcon, DotIcon } from "../lib/icons";
import { menuItem, menuLabel, menuSeparator, menuSurface } from "../lib/surfaces";

/**
 * Menubar — a row of menus like a desktop app (File, Edit, View…), on one
 * sticker strip. The open menu's title gets the highlighter. Once a menu is
 * open, ArrowLeft/Right moves to the neighbouring menu.
 */

export function Menubar({ className, ...props }: React.ComponentProps<typeof MenubarPrimitive.Root>) {
  return (
    <MenubarPrimitive.Root
      data-slot="menubar"
      className={cn(
        "flex h-12 w-fit items-center gap-1 rounded-[16px] border-(length:--yay-edge-width) border-edge bg-surface p-1 shadow-sticker",
        className,
      )}
      {...props}
    />
  );
}

// annotated so the published type definitions can name it
export const MenubarMenu: typeof MenubarPrimitive.Menu = MenubarPrimitive.Menu;
export const MenubarGroup = MenubarPrimitive.Group;
export const MenubarSub = MenubarPrimitive.Sub;
export const MenubarRadioGroup = MenubarPrimitive.RadioGroup;

export function MenubarTrigger({ className, ...props }: React.ComponentProps<typeof MenubarPrimitive.Trigger>) {
  return (
    <MenubarPrimitive.Trigger
      data-slot="menubar-trigger"
      className={cn(
        "flex h-full select-none items-center rounded-[11px] px-3 font-display text-sm font-bold outline-none",
        "transition-[background-color,rotate] duration-150",
        "hover:bg-fg/6 data-highlighted:bg-fg/6",
        "data-[state=open]:-rotate-[1.5deg] data-[state=open]:bg-accent data-[state=open]:text-on-accent motion-reduce:data-[state=open]:rotate-0",
        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
        className,
      )}
      {...props}
    />
  );
}

export function MenubarContent({
  className,
  align = "start",
  alignOffset = -4,
  sideOffset = 10,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Content>) {
  return (
    <MenubarPrimitive.Portal container={usePortalContainer()}>
      <MenubarPrimitive.Content
        data-slot="menubar-content"
        align={align}
        alignOffset={alignOffset}
        sideOffset={sideOffset}
        collisionPadding={12}
        className={cn(menuSurface, "origin-(--radix-menubar-content-transform-origin)", className)}
        {...props}
      />
    </MenubarPrimitive.Portal>
  );
}

export function MenubarItem({
  className,
  tone = "default",
  inset,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Item> & { tone?: "default" | "danger"; inset?: boolean }) {
  return (
    <MenubarPrimitive.Item
      data-slot="menubar-item"
      data-tone={tone}
      className={cn(
        menuItem,
        inset && "ps-9",
        tone === "danger" && "text-danger data-highlighted:bg-danger data-highlighted:text-on-danger",
        className,
      )}
      {...props}
    />
  );
}

export function MenubarCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.CheckboxItem>) {
  return (
    <MenubarPrimitive.CheckboxItem data-slot="menubar-checkbox-item" className={cn(menuItem, "ps-9", className)} {...props}>
      <span className="absolute start-3 grid size-4 place-items-center">
        <MenubarPrimitive.ItemIndicator className="animate-yay-stamp motion-reduce:animate-none">
          <CheckIcon />
        </MenubarPrimitive.ItemIndicator>
      </span>
      {children}
    </MenubarPrimitive.CheckboxItem>
  );
}

export function MenubarRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.RadioItem>) {
  return (
    <MenubarPrimitive.RadioItem data-slot="menubar-radio-item" className={cn(menuItem, "ps-9", className)} {...props}>
      <span className="absolute start-3 grid size-4 place-items-center">
        <MenubarPrimitive.ItemIndicator className="animate-yay-stamp motion-reduce:animate-none">
          <DotIcon />
        </MenubarPrimitive.ItemIndicator>
      </span>
      {children}
    </MenubarPrimitive.RadioItem>
  );
}

export function MenubarLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Label> & { inset?: boolean }) {
  return <MenubarPrimitive.Label data-slot="menubar-label" className={cn(menuLabel, inset && "ps-9", className)} {...props} />;
}

export function MenubarSeparator({ className, ...props }: React.ComponentProps<typeof MenubarPrimitive.Separator>) {
  return <MenubarPrimitive.Separator data-slot="menubar-separator" className={cn(menuSeparator, className)} {...props} />;
}

export function MenubarShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="menubar-shortcut"
      className={cn(
        "ms-auto rounded-[6px] border-2 border-line bg-sunken px-1.5 py-px font-mono text-[0.7rem] font-semibold tracking-wide text-fg-muted",
        "in-data-highlighted:border-current/25 in-data-highlighted:bg-transparent in-data-highlighted:text-current",
        className,
      )}
      {...props}
    />
  );
}

export function MenubarSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.SubTrigger> & { inset?: boolean }) {
  return (
    <MenubarPrimitive.SubTrigger
      data-slot="menubar-sub-trigger"
      className={cn(menuItem, "data-[state=open]:bg-accent data-[state=open]:text-on-accent", inset && "ps-9", className)}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto rtl:rotate-180" />
    </MenubarPrimitive.SubTrigger>
  );
}

export function MenubarSubContent({ className, ...props }: React.ComponentProps<typeof MenubarPrimitive.SubContent>) {
  return (
    <MenubarPrimitive.Portal container={usePortalContainer()}>
      <MenubarPrimitive.SubContent
        data-slot="menubar-sub-content"
        collisionPadding={12}
        className={cn(menuSurface, "origin-(--radix-menubar-content-transform-origin)", className)}
        {...props}
      />
    </MenubarPrimitive.Portal>
  );
}
