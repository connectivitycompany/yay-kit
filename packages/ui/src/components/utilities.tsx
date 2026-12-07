"use client";

import * as React from "react";
import { Portal as PortalPrimitive } from "radix-ui";
import { cn } from "../lib/cn";

/**
 * Utilities — EnvironmentProvider, Portal, Presence, Show, For, ClientOnly,
 * Theme, Checkmark and Radiomark.
 */

/* ---- Environment -------------------------------------------------------------- */

interface EnvironmentValue {
  /** Where overlays (menus, dialogs, tooltips…) are portalled. */
  portalContainer: HTMLElement | null;
  getDocument: () => Document;
  getWindow: () => Window & typeof globalThis;
}

const EnvironmentContext = React.createContext<EnvironmentValue | null>(null);

export interface EnvironmentProviderProps {
  /** Render overlays into this element (e.g. a node inside an iframe or a shadow root). */
  portalContainer?: HTMLElement | null;
  /** The document/window the components live in. Defaults to the portal container's. */
  ownerDocument?: Document;
  children: React.ReactNode;
}

/**
 * EnvironmentProvider — makes YaYKit work inside iframes, shadow DOM or
 * micro-frontends: every overlay portals into `portalContainer`, and code that
 * needs `document`/`window` uses the right one.
 */
export function EnvironmentProvider({ portalContainer = null, ownerDocument, children }: EnvironmentProviderProps) {
  const value = React.useMemo<EnvironmentValue>(() => {
    const doc = () => ownerDocument ?? portalContainer?.ownerDocument ?? document;
    return {
      portalContainer,
      getDocument: doc,
      getWindow: () => (doc().defaultView ?? window) as Window & typeof globalThis,
    };
  }, [portalContainer, ownerDocument]);
  return <EnvironmentContext.Provider value={value}>{children}</EnvironmentContext.Provider>;
}

export function useEnvironment(): EnvironmentValue {
  return (
    React.useContext(EnvironmentContext) ?? {
      portalContainer: null,
      getDocument: () => document,
      getWindow: () => window,
    }
  );
}

/** The container overlays should portal into (undefined = document.body). */
export function usePortalContainer() {
  return React.useContext(EnvironmentContext)?.portalContainer ?? undefined;
}

/* ---- Portal -------------------------------------------------------------------- */

/** Portal — renders children at the end of the page (or the Environment's container). */
export function Portal({ container, ...props }: React.ComponentProps<typeof PortalPrimitive.Root>) {
  const envContainer = usePortalContainer();
  return <PortalPrimitive.Root container={container ?? envContainer} {...props} />;
}

/* ---- Presence ---------------------------------------------------------------- */

export interface PresenceProps {
  present: boolean;
  /** One element. It gets data-state="open" | "closed" so CSS can animate it. */
  children: React.ReactElement<{ "data-state"?: string; onAnimationEnd?: React.AnimationEventHandler }>;
}

/**
 * Presence — keeps an element on the page until its exit animation finishes.
 * Style `[data-state=closed]` with an animation; without one it unmounts at once.
 */
export function Presence({ present, children }: PresenceProps) {
  const [mounted, setMounted] = React.useState(present);
  const ref = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (present) {
      setMounted(true);
      return;
    }
    const el = ref.current;
    const hasAnimation = el && getComputedStyle(el).animationName !== "none" && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!hasAnimation) setMounted(false);
  }, [present]);

  if (!mounted) return null;
  return React.cloneElement(children, {
    "data-state": present ? "open" : "closed",
    // @ts-expect-error ref passes through to the child element
    ref: (node: HTMLElement | null) => {
      ref.current = node;
    },
    onAnimationEnd: (e: React.AnimationEvent) => {
      children.props.onAnimationEnd?.(e);
      if (!present && e.target === e.currentTarget) setMounted(false);
    },
  });
}

/* ---- Show / For ---------------------------------------------------------------- */

/** Show — renders children only when `when` is truthy (else the fallback). */
export function Show<T>({
  when,
  fallback = null,
  children,
}: {
  when: T | null | undefined | false;
  fallback?: React.ReactNode;
  children: React.ReactNode | ((value: NonNullable<T>) => React.ReactNode);
}) {
  if (!when) return <>{fallback}</>;
  return <>{typeof children === "function" ? children(when as NonNullable<T>) : children}</>;
}

/** For — renders a list, with a fallback when it's empty. */
export function For<T>({
  each,
  fallback = null,
  children,
}: {
  each: readonly T[] | null | undefined;
  fallback?: React.ReactNode;
  children: (item: T, index: number) => React.ReactNode;
}) {
  if (!each || each.length === 0) return <>{fallback}</>;
  return <>{each.map((item, i) => children(item, i))}</>;
}

/* ---- ClientOnly ------------------------------------------------------------------ */

const subscribe = () => () => {};

/** ClientOnly — renders children only in the browser (never during server rendering). */
export function ClientOnly({ children, fallback = null }: { children: React.ReactNode | (() => React.ReactNode); fallback?: React.ReactNode }) {
  const isClient = React.useSyncExternalStore(subscribe, () => true, () => false);
  if (!isClient) return <>{fallback}</>;
  return <>{typeof children === "function" ? children() : children}</>;
}

/* ---- Theme ------------------------------------------------------------------------ */

export interface ThemeProps extends React.ComponentProps<"div"> {
  /** Force light or dark for everything inside. */
  appearance: "light" | "dark";
  /** Paint the canvas colour behind the content (default true). */
  withBackground?: boolean;
}

/** Theme — switches part of the page to light or dark, including portalled overlays opened from inside. */
export function Theme({ appearance, withBackground = true, className, style, children, ...props }: ThemeProps) {
  // overlays opened inside portal into this element, so they wear the same theme
  const [node, setNode] = React.useState<HTMLDivElement | null>(null);
  return (
    <div
      ref={setNode}
      data-slot="theme"
      data-theme={appearance}
      className={cn(withBackground && "bg-canvas text-fg", className)}
      style={{ colorScheme: appearance, ...style }}
      {...props}
    >
      <EnvironmentProvider portalContainer={node}>{children}</EnvironmentProvider>
    </div>
  );
}

/* ---- Checkmark / Radiomark ------------------------------------------------------------- */

export interface MarkProps extends React.ComponentProps<"span"> {
  checked?: boolean;
  indeterminate?: boolean;
  size?: "sm" | "md";
}

/** Checkmark — just the checkbox mark, for custom controls (it's decorative). */
export function Checkmark({ checked = false, indeterminate = false, size = "md", className, ...props }: MarkProps) {
  const on = checked || indeterminate;
  return (
    <span
      aria-hidden="true"
      data-slot="checkmark"
      data-state={indeterminate ? "indeterminate" : checked ? "checked" : "unchecked"}
      className={cn(
        "grid shrink-0 place-items-center rounded-[7px] border-[2.5px] border-edge transition-colors",
        size === "sm" ? "size-5" : "size-6",
        on ? "bg-primary text-on-primary shadow-sticker" : "bg-surface [box-shadow:inset_0_0_0_2px_var(--yay-color-line),var(--yay-shadow-sticker)]",
        indeterminate && "bg-accent text-on-accent",
        className,
      )}
      {...props}
    >
      {on ? (
        <svg viewBox="0 0 24 24" className="size-3.5 animate-yay-stamp motion-reduce:animate-none" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
          <path d={indeterminate ? "M6 12h12" : "M5 12.5l4.5 4.5L19 7.5"} />
        </svg>
      ) : null}
    </span>
  );
}

/** Radiomark — just the radio dot, for custom controls (decorative). */
export function Radiomark({ checked = false, size = "md", className, ...props }: Omit<MarkProps, "indeterminate">) {
  return (
    <span
      aria-hidden="true"
      data-slot="radiomark"
      data-state={checked ? "checked" : "unchecked"}
      className={cn(
        "grid shrink-0 place-items-center rounded-full border-[2.5px] border-edge bg-surface",
        size === "sm" ? "size-5" : "size-6",
        checked ? "shadow-sticker" : "[box-shadow:inset_0_0_0_2px_var(--yay-color-line),var(--yay-shadow-sticker)]",
        className,
      )}
      {...props}
    >
      {checked ? <span className={cn("rounded-full bg-primary animate-yay-stamp motion-reduce:animate-none", size === "sm" ? "size-2.5" : "size-3")} /> : null}
    </span>
  );
}
