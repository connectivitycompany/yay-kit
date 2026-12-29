"use client";

import { useCallback, useMemo, useState, type ComponentProps, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cn } from "../lib/cn";
import { useLocale } from "./i18n";
import { MinusIcon } from "../lib/icons";
import { useFieldControl } from "./field";

/**
 * NumberInput — type a number, or nudge it with the − / + stickers.
 *
 * Keyboard: ArrowUp/Down step, PageUp/PageDown step ×10, Home/End jump to
 * min/max. The value is clamped and snapped to `step` when the field loses focus.
 * Works inside <Field> like Input.
 */

export interface NumberInputProps
  extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step"> {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Locale-aware display, e.g. { style: "currency", currency: "EUR" }. Shown when not focused. */
  formatOptions?: Intl.NumberFormatOptions;
  locale?: string;
  decrementLabel?: string;
  incrementLabel?: string;
}

const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

export const NumberInput = ({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min = Number.MIN_SAFE_INTEGER,
  max = Number.MAX_SAFE_INTEGER,
  step = 1,
  formatOptions,
  locale,
  decrementLabel = "Decrease",
  incrementLabel = "Increase",
  className,
  disabled,
  readOnly,
  onKeyDown,
  onBlur,
  onFocus,
  ...props
}: NumberInputProps) => {
  const controlProps = useFieldControl({ disabled, ...props });
  // a disabled <Field> disables us too
  const isDisabled = Boolean((controlProps as { disabled?: boolean }).disabled);
  const isControlled = valueProp !== undefined;
  const [inner, setInner] = useState<number | null>(defaultValue);
  const value = isControlled ? valueProp : inner;
  const [draft, setDraft] = useState<string | null>(null);
  const precision = Math.max(decimals(step), decimals(min === Number.MIN_SAFE_INTEGER ? 0 : min));

  const clamp = useCallback(
    (n: number) => {
      const snapped = Math.round((n - (min === Number.MIN_SAFE_INTEGER ? 0 : min)) / step) * step + (min === Number.MIN_SAFE_INTEGER ? 0 : min);
      return Number(Math.min(max, Math.max(min, snapped)).toFixed(precision));
    },
    [min, max, step, precision],
  );

  const commit = (next: number | null) => {
    if (!isControlled) setInner(next);
    onValueChange?.(next);
  };

  const nudge = (by: number) => {
    const base = value ?? (min > Number.MIN_SAFE_INTEGER ? min : 0);
    commit(clamp(base + by));
    setDraft(null);
  };

  const activeLocale = useLocale(locale);
  const formatter = useMemo(
    () => (formatOptions ? new Intl.NumberFormat(activeLocale, formatOptions) : null),
    [formatOptions, activeLocale],
  );
  const [focused, setFocused] = useState(false);
  const shown =
    draft ?? (value === null ? "" : !focused && formatter ? formatter.format(value) : String(value));

  const locked = isDisabled || readOnly;

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || locked) return;
    const map: Record<string, () => void> = {
      ArrowUp: () => nudge(step),
      ArrowDown: () => nudge(-step),
      PageUp: () => nudge(step * 10),
      PageDown: () => nudge(-step * 10),
      Home: () => min > Number.MIN_SAFE_INTEGER && commit(min),
      End: () => max < Number.MAX_SAFE_INTEGER && commit(max),
      Enter: () => handleCommitDraft(),
    };
    const action = map[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  };

  const handleCommitDraft = () => {
    if (draft === null) return;
    const cleaned = draft.replace(/[^\d.,-]/g, "").replace(",", ".");
    const parsed = cleaned === "" || cleaned === "-" ? null : Number(cleaned);
    commit(parsed === null || Number.isNaN(parsed) ? null : clamp(parsed));
    setDraft(null);
  };

  const stepper = cn(
    "grid size-8 shrink-0 place-items-center rounded-[9px] border-2 border-edge bg-surface text-fg shadow-sticker",
    "transition-[scale,background-color] duration-(--yay-duration-base) ease-pop",
    "hover:bg-sunken active:scale-90 motion-reduce:active:scale-100",
    "disabled:pointer-events-none disabled:opacity-40",
    "[&_svg]:size-3.5",
  );

  return (
    <div
      data-slot="number-input"
      data-disabled={isDisabled ? "" : undefined}
      className={cn(
        "flex h-11 w-full min-w-0 items-center gap-1.5 rounded-sticker border-2 border-line bg-surface px-1.5",
        "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)]",
        "transition-[border-color] duration-(--yay-duration-base) hover:border-fg-muted/60",
        "has-[input:focus-visible]:border-fg has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-dashed has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-focus",
        "has-[input[aria-invalid=true]]:border-danger has-[input[aria-invalid=true]]:bg-danger/5",
        "data-disabled:cursor-not-allowed data-disabled:opacity-55",
        className,
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={decrementLabel}
        className={stepper}
        disabled={locked || (value !== null && value <= min)}
        onClick={() => nudge(-step)}
      >
        <MinusIcon />
      </button>
      <input
        {...controlProps}
        type="text"
        inputMode={precision > 0 || min < 0 ? "decimal" : "numeric"}
        role="spinbutton"
        aria-valuenow={value ?? undefined}
        aria-valuemin={min > Number.MIN_SAFE_INTEGER ? min : undefined}
        aria-valuemax={max < Number.MAX_SAFE_INTEGER ? max : undefined}
        aria-valuetext={value !== null && formatter ? formatter.format(value) : undefined}
        autoComplete="off"
        disabled={isDisabled}
        readOnly={readOnly}
        value={shown}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          handleCommitDraft();
          onBlur?.(e);
        }}
        className="h-full min-w-0 flex-1 bg-transparent text-center text-base tabular-nums text-fg outline-none placeholder:text-fg-muted disabled:cursor-not-allowed"
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={incrementLabel}
        className={stepper}
        disabled={locked || (value !== null && value >= max)}
        onClick={() => nudge(step)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden="true">
          <path d="M12 6v12M6 12h12" />
        </svg>
      </button>
    </div>
  );
};
