"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { Input } from "./input";

/**
 * PasswordInput — a password box with a show/hide eye.
 * The eye is a real toggle button (aria-pressed) placed after the input,
 * so keyboard users reach it with Tab. Works inside <Field>.
 */

export interface PasswordInputProps extends Omit<React.ComponentProps<"input">, "type"> {
  /** Start with the password visible. */
  defaultVisible?: boolean;
  visible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  showLabel?: string;
  hideLabel?: string;
}

export function PasswordInput({
  className,
  defaultVisible = false,
  visible: visibleProp,
  onVisibleChange,
  showLabel = "Show password",
  hideLabel = "Hide password",
  disabled,
  ...props
}: PasswordInputProps) {
  const [inner, setInner] = React.useState(defaultVisible);
  const visible = visibleProp ?? inner;

  function handleToggle() {
    const next = !visible;
    if (visibleProp === undefined) setInner(next);
    onVisibleChange?.(next);
  }

  return (
    <div data-slot="password-input" className={cn("relative w-full", className)}>
      <Input
        type={visible ? "text" : "password"}
        autoComplete="current-password"
        spellCheck={false}
        autoCapitalize="none"
        disabled={disabled}
        className="pe-12"
        {...props}
      />
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        aria-label={visible ? hideLabel : showLabel}
        aria-pressed={visible}
        className={cn(
          "absolute end-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-[9px] text-fg-muted",
          "transition-[background-color,color] duration-150 hover:bg-fg/8 hover:text-fg",
          "aria-pressed:bg-accent aria-pressed:text-on-accent",
          "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
          "disabled:pointer-events-none disabled:opacity-40",
        )}
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3l18 18M10.6 5.6A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.7M6.6 6.6C3.9 8.4 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  );
}
