"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { useReturnFocus } from "../lib/return-focus";
import { usePortalContainer } from "./utilities";
import { CloseButton } from "./close-button";

/**
 * Dialog — a big sticker slapped onto a dimmed page.
 * The close button is a small round sticker overlapping the corner.
 * Focus is trapped inside, Escape and outside-click close, focus returns to the trigger.
 */

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogPortal = DialogPrimitive.Portal;

export function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-[rgb(var(--yay-shadow-ink)/0.5)]",
        "data-[state=open]:animate-yay-fade-in data-[state=closed]:animate-yay-fade-out motion-reduce:animate-none!",
        className,
      )}
      {...props}
    />
  );
}

export interface DialogContentProps extends React.ComponentProps<typeof DialogPrimitive.Content> {
  /** Hide the corner close sticker (e.g. when the footer already has one). */
  hideClose?: boolean;
  closeLabel?: string;
}

export function DialogContent({
  className,
  children,
  hideClose = false,
  closeLabel = "Close",
  ...props
}: DialogContentProps) {
  const focus = useReturnFocus(props.onOpenAutoFocus, props.onCloseAutoFocus);
  return (
    <DialogPortal container={usePortalContainer()}>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
          "flex max-h-[calc(100dvh-3rem)] w-[calc(100%-2.5rem)] max-w-lg flex-col gap-5 overflow-y-auto",
          "rounded-card border-4 border-edge bg-surface p-7 text-fg shadow-sticker-lift",
          "data-[state=open]:animate-yay-pop-in data-[state=closed]:animate-yay-pop-out motion-reduce:animate-none!",
          "outline-none",
          className,
        )}
        {...props}
        onOpenAutoFocus={focus.onOpenAutoFocus}
        onCloseAutoFocus={focus.onCloseAutoFocus}
      >
        {children}
        {hideClose ? null : (
          <DialogPrimitive.Close asChild>
            <CloseButton aria-label={closeLabel} className="absolute end-3 top-3" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

export function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="dialog-header" className={cn("flex flex-col gap-2 pe-10", className)} {...props} />
  );
}

export function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("mt-1 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

export function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("font-display text-2xl font-extrabold leading-tight tracking-[-0.025em]", className)}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("leading-relaxed text-fg-muted", className)}
      {...props}
    />
  );
}
