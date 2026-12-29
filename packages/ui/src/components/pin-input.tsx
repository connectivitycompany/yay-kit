"use client";

import { Fragment, useRef, useState, type ComponentProps, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cn } from "../lib/cn";
import { useFieldControl, useFieldLabelId } from "./field";

/**
 * PinInput — one slot per character for codes and PINs. Each filled slot
 * turns into a little sticker.
 *
 * Typing moves forward, Backspace moves back, arrows move freely, and pasting
 * a whole code fills every slot. `onComplete` fires when the last slot fills.
 * The first slot has autocomplete="one-time-code", so phones can fill SMS codes.
 */

export interface PinInputProps
  extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  /** "numeric" accepts 0–9 only; "alphanumeric" accepts letters too. */
  type?: "numeric" | "alphanumeric";
  /** Hide characters like a password. */
  mask?: boolean;
  disabled?: boolean;
  /** Accessible name for slot n of total, for translation. */
  slotLabel?: (index: number, total: number) => string;
  /** Put a gap after this many slots (e.g. 3 for 123 456). */
  groupSize?: number;
  autoFocus?: boolean;
  id?: string;
  "aria-describedby"?: string;
}

export const PinInput = ({
  length = 6,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onComplete,
  type = "numeric",
  mask = false,
  disabled: disabledProp,
  slotLabel = (i, n) => `Character ${i + 1} of ${n}`,
  groupSize,
  autoFocus,
  className,
  id: idProp,
  "aria-describedby": describedByProp,
  ...props
}: PinInputProps) => {
  const field = useFieldControl({ id: idProp, disabled: disabledProp, "aria-describedby": describedByProp }) as {
    id?: string;
    disabled?: boolean;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
  };
  const disabled = Boolean(field.disabled);
  const labelId = useFieldLabelId();
  const [inner, setInner] = useState(defaultValue.slice(0, length));
  const value = (valueProp ?? inner).slice(0, length);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const pattern = type === "numeric" ? /[0-9]/ : /[0-9a-zA-Z]/;

  const isComplete = (code: string) => code.length === length && !code.includes(" ");

  const update = (next: string) => {
    const clipped = next.slice(0, length);
    if (valueProp === undefined) setInner(clipped);
    onValueChange?.(clipped);
    if (isComplete(clipped)) onComplete?.(clipped);
    return clipped;
  };

  const finish = () => {
    refs.current.forEach((el) => el?.blur());
  };

  const focusSlot = (i: number) => {
    const el = refs.current[Math.max(0, Math.min(length - 1, i))];
    el?.focus();
    el?.select();
  };

  const setChar = (i: number, ch: string) => {
    const chars = value.padEnd(length, " ").split("");
    chars[i] = ch;
    return update(chars.join("").replace(/\s+$/, ""));
  };

  const handleChange = (i: number, raw: string) => {
    const chars = raw.split("").filter((c) => pattern.test(c));
    if (chars.length === 0) return;
    if (chars.length > 1) {
      // autofill or IME delivered several characters at once
      handlePasteText(i, chars.join(""));
      return;
    }
    const next = setChar(i, type === "alphanumeric" ? chars[0]!.toUpperCase() : chars[0]!);
    if (i === length - 1 && isComplete(next)) finish();
    else focusSlot(i + 1);
  };

  const handlePasteText = (start: number, text: string) => {
    const clean = text
      .split("")
      .filter((c) => pattern.test(c))
      .map((c) => (type === "alphanumeric" ? c.toUpperCase() : c))
      .join("");
    if (!clean) return;
    const chars = value.padEnd(length, " ").split("");
    for (let k = 0; k < clean.length && start + k < length; k++) chars[start + k] = clean[k]!;
    const next = update(chars.join("").replace(/\s+$/, ""));
    if (isComplete(next)) finish();
    else focusSlot(Math.min(length - 1, start + clean.length));
  };

  const handleKeyDown = (i: number, e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (value[i] && value[i] !== " ") setChar(i, " ");
      else if (i > 0) {
        setChar(i - 1, " ");
        focusSlot(i - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusSlot(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusSlot(i + 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusSlot(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusSlot(length - 1);
    }
  };

  return (
    <div
      data-slot="pin-input"
      role="group"
      aria-labelledby={props["aria-label"] ? undefined : labelId}
      dir="ltr"
      className={cn("flex max-w-full items-center gap-2", className)}
      {...props}
    >
      {Array.from({ length }, (_, i) => {
        const ch = value[i] && value[i] !== " " ? value[i] : "";
        return (
          <Fragment key={i}>
            {groupSize && i > 0 && i % groupSize === 0 ? (
              <span aria-hidden="true" className="w-2 border-t-2 border-dashed border-line" />
            ) : null}
            <input
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={i === 0 ? field.id : undefined}
              aria-label={slotLabel(i, length)}
              aria-describedby={field["aria-describedby"]}
              aria-invalid={field["aria-invalid"]}
              type={mask ? "password" : "text"}
              inputMode={type === "numeric" ? "numeric" : "text"}
              autoComplete={i === 0 ? "one-time-code" : "off"}
              autoFocus={autoFocus && i === 0}
              maxLength={length}
              disabled={disabled}
              value={ch}
              data-filled={ch ? "" : undefined}
              onChange={(e) => handleChange(i, e.target.value.replace(ch, "") || e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onFocus={(e) => e.target.select()}
              onPaste={(e) => {
                e.preventDefault();
                handlePasteText(i, e.clipboardData.getData("text"));
              }}
              data-fx=""
              className={cn(
                ch && !mask && "yay-pin-char",
                "h-12 w-12 min-w-0 shrink rounded-[12px] border-2 border-line bg-surface text-center font-display text-xl font-extrabold text-fg caret-transparent selection:bg-transparent selection:text-fg",
                "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)]",
                "transition-[border-color,box-shadow,rotate] duration-(--yay-duration-base) ease-pop",
                "data-filled:border-edge data-filled:border-[3px] data-filled:shadow-sticker",
                i % 2 ? "pointer-fine:data-filled:rotate-[1.5deg]" : "pointer-fine:data-filled:-rotate-[1.5deg]",
                "motion-reduce:data-filled:rotate-0",
                "outline-none focus-visible:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
                "aria-invalid:border-danger",
                "disabled:cursor-not-allowed disabled:opacity-55",
              )}
            />
          </Fragment>
        );
      })}
    </div>
  );
};
