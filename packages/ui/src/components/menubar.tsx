"use client";

import { useRef, useState, type ComponentProps } from "react";
import { Menubar as MenubarPrimitive } from "radix-ui";
import { useCloseWhenGone } from "../lib/anchored";
import { cn } from "../lib/cn";
import { usePortalContainer } from "./utilities";
import { CheckIcon, ChevronRightIcon, DotIcon } from "../lib/icons";
import { menuItem, menuLabel, menuSeparator, menuSurface } from "../lib/surfaces";

/**
 * Menubar — a row of menus like a desktop app (File, Edit, View…), on one
 * sticker strip. The open menu's title gets the highlighter. Once a menu is
 * open, ArrowLeft/Right moves to the neighbouring menu.
 */

export const Menubar = ({ className, ref, value, defaultValue = "", onValueChange, ...props }: ComponentProps<typeof MenubarPrimitive.Root>) => {
  const bar = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const openMenu = value ?? own;
  const change = (next: string) => {
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };
  useCloseWhenGone(openMenu !== "", () => bar.current, () => change(""));
  return (
    <MenubarPrimitive.Root
      data-slot="menubar"
      ref={(el) => {
        bar.current = el;
        if (typeof ref === "function") return ref(el);
        if (ref) ref.current = el;
      }}
      value={openMenu}
      onValueChange={change}
      className={cn(
        "flex min-h-12 w-fit max-w-full flex-wrap items-center gap-1 rounded-[16px] border-(length:--yay-edge-width) border-edge bg-surface p-1 shadow-sticker",
        className,
      )}
      {...props}
    />
  );
};

// annotated so the published type definitions can name it
export const MenubarMenu: typeof MenubarPrimitive.Menu = MenubarPrimitive.Menu;
export const MenubarGroup = MenubarPrimitive.Group;
export const MenubarSub = MenubarPrimitive.Sub;
export const MenubarRadioGroup = MenubarPrimitive.RadioGroup;

export const MenubarTrigger = ({ className, ...props }: ComponentProps<typeof MenubarPrimitive.Trigger>) => (
  <MenubarPrimitive.Trigger
    data-slot="menubar-trigger"
    className={cn(
      "flex min-h-8.5 select-none items-center rounded-[11px] px-3 py-1 font-display text-sm font-bold outline-none max-w-full wrap-anywhere",
      "transition-[background-color,rotate] duration-300",
      "hover:bg-fg/6 data-highlighted:bg-fg/6",
      "data-[state=open]:-rotate-[1.5deg] data-[state=open]:bg-accent data-[state=open]:text-on-accent motion-reduce:data-[state=open]:rotate-0",
      "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
      className,
    )}
    {...props}
  />
);

export const MenubarContent = ({
  className,
  align = "start",
  alignOffset = -4,
  sideOffset = 10,
  ...props
}: ComponentProps<typeof MenubarPrimitive.Content>) => (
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

export const MenubarItem = ({
  className,
  tone = "default",
  inset,
  ...props
}: ComponentProps<typeof MenubarPrimitive.Item> & { tone?: "default" | "danger"; inset?: boolean }) => (
  <MenubarPrimitive.Item
    data-slot="menubar-item"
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

export const MenubarCheckboxItem = ({
  className,
  children,
  ...props
}: ComponentProps<typeof MenubarPrimitive.CheckboxItem>) => (
  <MenubarPrimitive.CheckboxItem data-slot="menubar-checkbox-item" className={cn(menuItem, "ps-9", className)} {...props}>
    <span className="absolute start-3 grid size-4 place-items-center">
      <MenubarPrimitive.ItemIndicator className="animate-yay-stamp motion-reduce:animate-none">
        <CheckIcon />
      </MenubarPrimitive.ItemIndicator>
    </span>
    {children}
  </MenubarPrimitive.CheckboxItem>
);

export const MenubarRadioItem = ({
  className,
  children,
  ...props
}: ComponentProps<typeof MenubarPrimitive.RadioItem>) => (
  <MenubarPrimitive.RadioItem data-slot="menubar-radio-item" className={cn(menuItem, "ps-9", className)} {...props}>
    <span className="absolute start-3 grid size-4 place-items-center">
      <MenubarPrimitive.ItemIndicator className="animate-yay-stamp motion-reduce:animate-none">
        <DotIcon />
      </MenubarPrimitive.ItemIndicator>
    </span>
    {children}
  </MenubarPrimitive.RadioItem>
);

export const MenubarLabel = ({
  className,
  inset,
  ...props
}: ComponentProps<typeof MenubarPrimitive.Label> & { inset?: boolean }) => <MenubarPrimitive.Label data-slot="menubar-label" className={cn(menuLabel, inset && "ps-9", className)} {...props} />;

export const MenubarSeparator = ({ className, ...props }: ComponentProps<typeof MenubarPrimitive.Separator>) => <MenubarPrimitive.Separator data-slot="menubar-separator" className={cn(menuSeparator, className)} {...props} />;

export const MenubarShortcut = ({ className, ...props }: ComponentProps<"kbd">) => (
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

export const MenubarSubTrigger = ({
  className,
  inset,
  children,
  ...props
}: ComponentProps<typeof MenubarPrimitive.SubTrigger> & { inset?: boolean }) => (
  <MenubarPrimitive.SubTrigger
    data-slot="menubar-sub-trigger"
    className={cn(menuItem, "data-[state=open]:bg-accent data-[state=open]:text-on-accent", inset && "ps-9", className)}
    {...props}
  >
    {children}
    <ChevronRightIcon className="ms-auto rtl:rotate-180" />
  </MenubarPrimitive.SubTrigger>
);

export const MenubarSubContent = ({ className, ...props }: ComponentProps<typeof MenubarPrimitive.SubContent>) => (
  <MenubarPrimitive.Portal container={usePortalContainer()}>
    <MenubarPrimitive.SubContent
      data-slot="menubar-sub-content"
      collisionPadding={12}
      className={cn(menuSurface, "origin-(--radix-menubar-content-transform-origin)", className)}
      {...props}
    />
  </MenubarPrimitive.Portal>
);
