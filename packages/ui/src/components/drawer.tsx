"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";
import { useReturnFocus } from "../lib/return-focus";
import { usePortalContainer } from "./utilities";
import { CloseButton } from "./close-button";

/**
 * Drawer — a tall sticker sheet that slides in from an edge of the screen.
 * Only the edge facing the page is rounded; bottom drawers get a pull tab.
 * Same focus rules as Dialog: trapped inside, Escape closes, focus returns.
 */

export const Drawer = DialogPrimitive.Root;
export const DrawerTrigger = DialogPrimitive.Trigger;
export const DrawerClose = DialogPrimitive.Close;

const drawerVariants = cva(
  [
    "fixed z-50 flex flex-col gap-5 overflow-y-auto bg-surface p-7 text-fg shadow-sticker-lift",
    "border-edge outline-none",
    "data-[state=open]:animate-yay-drawer-in data-[state=closed]:animate-yay-drawer-out motion-reduce:animate-none!",
  ],
  {
    variants: {
      side: {
        right:
          "inset-y-0 end-0 h-full w-[min(26rem,calc(100%-2.5rem))] rounded-s-card border-s-4 [--yay-drawer-from:100%_0] rtl:[--yay-drawer-from:-100%_0]",
        left:
          "inset-y-0 start-0 h-full w-[min(26rem,calc(100%-2.5rem))] rounded-e-card border-e-4 [--yay-drawer-from:-100%_0] rtl:[--yay-drawer-from:100%_0]",
        bottom:
          "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-card border-t-4 pt-9 [--yay-drawer-from:0_100%]",
        top: "inset-x-0 top-0 max-h-[85dvh] rounded-b-card border-b-4 [--yay-drawer-from:0_-100%]",
      },
    },
    defaultVariants: { side: "right" },
  },
);

export interface DrawerContentProps
  extends React.ComponentProps<typeof DialogPrimitive.Content>,
    VariantProps<typeof drawerVariants> {
  hideClose?: boolean;
  closeLabel?: string;
}

export function DrawerContent({
  className,
  children,
  side = "right",
  hideClose = false,
  closeLabel = "Close",
  ...props
}: DrawerContentProps) {
  const focus = useReturnFocus(props.onOpenAutoFocus, props.onCloseAutoFocus);
  return (
    <DialogPrimitive.Portal container={usePortalContainer()}>
      <DialogPrimitive.Overlay
        data-slot="drawer-overlay"
        className="fixed inset-0 z-50 bg-[rgb(var(--yay-shadow-ink)/0.45)] data-[state=open]:animate-yay-fade-in data-[state=closed]:animate-yay-fade-out motion-reduce:animate-none!"
      />
      <DialogPrimitive.Content
        data-slot="drawer-content"
        data-side={side}
        className={cn(drawerVariants({ side }), className)}
        {...props}
        onOpenAutoFocus={focus.onOpenAutoFocus}
        onCloseAutoFocus={focus.onCloseAutoFocus}
      >
        {side === "bottom" ? (
          <span aria-hidden="true" className="absolute left-1/2 top-3 h-1.5 w-14 -translate-x-1/2 rounded-pill bg-line" />
        ) : null}
        {children}
        {hideClose ? null : (
          <DialogPrimitive.Close asChild>
            <CloseButton aria-label={closeLabel} className="absolute end-4 top-4" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="drawer-header" className={cn("flex flex-col gap-2 pe-12", className)} {...props} />;
}

export function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

export function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="drawer-title"
      className={cn("font-display text-2xl font-extrabold leading-tight tracking-[-0.025em]", className)}
      {...props}
    />
  );
}

export function DrawerDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="drawer-description"
      className={cn("leading-relaxed text-fg-muted", className)}
      {...props}
    />
  );
}
