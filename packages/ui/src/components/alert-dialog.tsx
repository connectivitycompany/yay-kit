"use client";

import type { ComponentProps } from "react";
import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { useReturnFocus } from "../lib/return-focus";
import { usePortalContainer } from "./utilities";
import { AlertIcon } from "../lib/icons";
import { buttonVariants } from "./button";

/**
 * AlertDialog — a dialog that won't go away until you answer.
 * It's taped down with a strip of warning tape: clicking outside does nothing,
 * and focus starts on Cancel so a stray Enter never confirms something destructive.
 *
 *   <AlertDialog>
 *     <AlertDialogTrigger asChild><Button>Delete pack</Button></AlertDialogTrigger>
 *     <AlertDialogContent>
 *       <AlertDialogTitle>Delete “Summer stickers”?</AlertDialogTitle>
 *       <AlertDialogDescription>This can't be undone.</AlertDialogDescription>
 *       <AlertDialogFooter>
 *         <AlertDialogCancel>Keep it</AlertDialogCancel>
 *         <AlertDialogAction onClick={remove}>Delete</AlertDialogAction>
 *       </AlertDialogFooter>
 *     </AlertDialogContent>
 *   </AlertDialog>
 */

export const AlertDialog = AlertDialogPrimitive.Root;
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

export interface AlertDialogContentProps
  extends ComponentProps<typeof AlertDialogPrimitive.Content> {
  tone?: "danger" | "warning";
}

export const AlertDialogContent = ({ className, children, tone = "danger", ...props }: AlertDialogContentProps) => {
  const focus = useReturnFocus(props.onOpenAutoFocus, props.onCloseAutoFocus);
  return (
    <AlertDialogPrimitive.Portal container={usePortalContainer()}>
      <AlertDialogPrimitive.Overlay
        data-slot="alert-dialog-overlay"
        className="fixed inset-0 z-50 bg-[rgb(var(--yay-shadow-ink)/0.55)] data-[state=open]:animate-yay-fade-in data-[state=closed]:animate-yay-fade-out motion-reduce:animate-none!"
      />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        data-tone={tone}
        className={cn(
          "fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
          "grid max-h-[calc(100dvh-3rem)] w-[calc(100%-2.5rem)] max-w-md grid-cols-[auto_1fr] gap-x-4 gap-y-2 overflow-y-auto",
          "yay-popup rounded-card border-4 border-edge bg-surface p-7 pt-9 text-fg shadow-sticker-lift",
          "data-[state=open]:animate-yay-pop-in data-[state=closed]:animate-yay-pop-out motion-reduce:animate-none!",
          "outline-none",
          className,
        )}
        {...props}
        onOpenAutoFocus={focus.onOpenAutoFocus}
        onCloseAutoFocus={focus.onCloseAutoFocus}
      >
        {/* warning tape */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute -top-3 left-1/2 h-6 w-36 -translate-x-1/2 -rotate-2 rounded-[3px]",
            "bg-[repeating-linear-gradient(-45deg,var(--yay-color-fg)_0_8px,transparent_8px_16px)] shadow-[0_1px_3px_rgb(var(--yay-shadow-ink)/0.3)]",
            tone === "danger" ? "bg-danger" : "bg-accent",
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            "row-span-2 mt-0.5 grid size-11 place-items-center rounded-full border-[3px] border-edge shadow-sticker",
            tone === "danger" ? "bg-danger text-on-danger" : "bg-accent text-on-accent",
          )}
        >
          <AlertIcon className="size-5" />
        </span>
        {children}
      </AlertDialogPrimitive.Content>
    </AlertDialogPrimitive.Portal>
  );
};

export const AlertDialogTitle = ({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Title>) => (
  <AlertDialogPrimitive.Title
    data-slot="alert-dialog-title"
    className={cn("pt-1 font-display text-xl font-extrabold leading-tight tracking-[-0.02em]", className)}
    {...props}
  />
);

export const AlertDialogDescription = ({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Description>) => (
  <AlertDialogPrimitive.Description
    data-slot="alert-dialog-description"
    className={cn("leading-relaxed text-fg-muted", className)}
    {...props}
  />
);

export const AlertDialogFooter = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    data-slot="alert-dialog-footer"
    className={cn("col-span-2 mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end", className)}
    {...props}
  />
);

export const AlertDialogCancel = ({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Cancel>) => (
  <AlertDialogPrimitive.Cancel
    data-slot="alert-dialog-cancel"
    className={cn(buttonVariants({ variant: "paper" }), className)}
    {...props}
  />
);

export const AlertDialogAction = ({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Action>) => (
  <AlertDialogPrimitive.Action
    data-slot="alert-dialog-action"
    className={cn(buttonVariants({ variant: "solid" }), className)}
    {...props}
  />
);
