"use client";

import * as React from "react";
import { Toast as ToastPrimitive } from "radix-ui";
import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";
import { AlertIcon, CheckIcon, CloseIcon, SparkIcon } from "../lib/icons";
import { buttonVariants } from "./button";

/**
 * Toast — little stickers slapped onto the corner of the screen.
 *
 *   // once, near the root (e.g. app/layout.tsx)
 *   <Toaster />
 *
 *   // anywhere on the client
 *   toast("Saved");
 *   toast.success("Yay! Pack published", { description: "12 stickers are live." });
 *   toast.danger("Upload failed", { action: { label: "Retry", onClick: retry } });
 *
 * Announced politely to screen readers, pauses while hovered or focused,
 * swipe right (or press Escape when focused) to dismiss. F8 jumps to the toast area.
 */

export type ToastTone = "paper" | "success" | "danger" | "sunny";

export interface ToastOptions {
  description?: React.ReactNode;
  tone?: ToastTone;
  /** ms before auto-dismiss. Default 5000. */
  duration?: number;
  action?: { label: string; onClick: () => void; altText?: string };
}

interface ToastRecord extends ToastOptions {
  id: number;
  title: React.ReactNode;
  open: boolean;
}

/* ---- tiny external store ------------------------------------------------ */

const MAX_TOASTS = 4;
const REMOVE_AFTER_CLOSE_MS = 400;

let records: ToastRecord[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emptyRecords: ToastRecord[] = [];

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function add(title: React.ReactNode, options: ToastOptions = {}) {
  const id = nextId++;
  records = [...records, { id, title, open: true, ...options }].slice(-MAX_TOASTS);
  emit();
  return id;
}

function dismiss(id?: number) {
  records = records.map((r) => (id === undefined || r.id === id ? { ...r, open: false } : r));
  emit();
  setTimeout(() => {
    records = records.filter((r) => r.open);
    emit();
  }, REMOVE_AFTER_CLOSE_MS);
}

type ToastFn = ((title: React.ReactNode, options?: ToastOptions) => number) & {
  success: (title: React.ReactNode, options?: Omit<ToastOptions, "tone">) => number;
  danger: (title: React.ReactNode, options?: Omit<ToastOptions, "tone">) => number;
  sunny: (title: React.ReactNode, options?: Omit<ToastOptions, "tone">) => number;
  dismiss: (id?: number) => void;
};

export const toast: ToastFn = Object.assign(add, {
  success: (title: React.ReactNode, options?: Omit<ToastOptions, "tone">) =>
    add(title, { ...options, tone: "success" }),
  danger: (title: React.ReactNode, options?: Omit<ToastOptions, "tone">) =>
    add(title, { ...options, tone: "danger" }),
  sunny: (title: React.ReactNode, options?: Omit<ToastOptions, "tone">) =>
    add(title, { ...options, tone: "sunny" }),
  dismiss,
});

/* ---- view ---------------------------------------------------------------- */

const toastVariants = cva(
  [
    "group pointer-events-auto relative grid w-full grid-cols-[auto_1fr_auto] items-start gap-x-3 gap-y-1 p-4 pe-3",
    "rounded-[18px] border-[3px] border-edge shadow-sticker-lift",
    // alternate tilt so a stack looks hand-placed
    "even:rotate-[1deg] odd:-rotate-[0.8deg] motion-reduce:rotate-0",
    "data-[state=open]:animate-yay-pop-in data-[state=closed]:animate-yay-pop-out",
    "data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=move]:transition-none",
    "data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-[translate] data-[swipe=cancel]:duration-200",
    "data-[swipe=end]:animate-yay-swipe-out",
    "motion-reduce:animate-none",
  ],
  {
    variants: {
      tone: {
        paper: "bg-surface text-fg",
        success: "bg-success text-on-success",
        danger: "bg-danger text-on-danger",
        sunny: "bg-accent text-on-accent",
      },
    },
    defaultVariants: { tone: "paper" },
  },
);

const toneIcon: Record<ToastTone, React.ReactNode> = {
  paper: <SparkIcon className="size-5 text-primary" />,
  success: <CheckIcon className="size-5" />,
  danger: <AlertIcon className="size-5" />,
  sunny: <SparkIcon className="size-5" />,
};

export interface ToasterProps {
  /** Screen-reader label for the region; {hotkey} becomes the shortcut (F8). */
  label?: string;
  /** What each toast is announced as ("Notification"). */
  toastLabel?: string;
  className?: string;
}

export function Toaster({ label = "Notifications ({hotkey})", toastLabel = "Notification", className }: ToasterProps) {
  const items = React.useSyncExternalStore(
    subscribe,
    () => records,
    () => emptyRecords,
  );

  return (
    <ToastPrimitive.Provider swipeDirection="right" label={toastLabel}>
      {items.map((t) => (
        <ToastPrimitive.Root
          key={t.id}
          data-tone={t.tone ?? "paper"}
          open={t.open}
          duration={t.duration ?? 5000}
          onOpenChange={(open) => {
            if (!open) dismiss(t.id);
          }}
          className={toastVariants({ tone: t.tone })}
        >
          <span className="mt-0.5 grid size-8 place-items-center rounded-full border-2 border-edge bg-surface/25 shadow-[0_0_0_1px_var(--yay-color-cutline)] group-data-[tone=paper]:bg-sunken">
            {toneIcon[t.tone ?? "paper"]}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5 pt-1">
            <ToastPrimitive.Title className="font-display text-base font-extrabold leading-tight">
              {t.title}
            </ToastPrimitive.Title>
            {t.description ? (
              <ToastPrimitive.Description className="text-sm leading-snug opacity-85">
                {t.description}
              </ToastPrimitive.Description>
            ) : null}
            {t.action ? (
              <ToastPrimitive.Action asChild altText={t.action.altText ?? t.action.label}>
                <button
                  type="button"
                  onClick={t.action.onClick}
                  className={cn(
                    buttonVariants({ variant: "paper", size: "sm", tilt: "right" }),
                    "mt-2 w-fit text-fg",
                  )}
                >
                  {t.action.label}
                </button>
              </ToastPrimitive.Action>
            ) : null}
          </div>
          <ToastPrimitive.Close
            aria-label="Dismiss"
            className={cn(
              "grid size-8 place-items-center rounded-full opacity-70 transition-[opacity,background-color]",
              "hover:bg-current/10 hover:opacity-100",
              "outline-none focus-visible:opacity-100 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
            )}
          >
            <CloseIcon className="size-4" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Root>
      ))}
      <ToastPrimitive.Viewport
        label={label}
        className={cn(
          "fixed bottom-0 end-0 z-[60] m-0 flex w-full max-w-[400px] list-none flex-col gap-3 p-5 outline-none",
          className,
        )}
      />
    </ToastPrimitive.Provider>
  );
}
