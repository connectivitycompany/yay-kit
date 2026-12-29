"use client";

import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { cn } from "../lib/cn";
import { useLocale } from "./i18n";
import { daysInMonth } from "../lib/dates";
import { useFieldControl, useFieldLabelId } from "./field";

/**
 * DateInput — type a date in segments (day / month / year), in the order the
 * reader's locale uses. Each segment is a spinbutton: type digits (it jumps on
 * when a segment is full), or use ArrowUp/Down. Backspace clears a segment.
 *
 * `onValueChange` gets a Date once every segment is filled and valid, else null.
 */

type Part = "day" | "month" | "year";

export interface DateInputProps extends Omit<ComponentProps<"div">, "defaultValue" | "onChange"> {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
  locale?: string;
  disabled?: boolean;
  segmentLabels?: Partial<Record<Part, string>>;
  id?: string;
  "aria-describedby"?: string;
}

const LIMITS: Record<Part, { min: number; max: number; len: number }> = {
  day: { min: 1, max: 31, len: 2 },
  month: { min: 1, max: 12, len: 2 },
  year: { min: 1, max: 9999, len: 4 },
};

const partsOrder = (locale: string): { order: Part[]; sep: string } => {
  const parts = new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(
    new Date(2026, 10, 27),
  );
  const order = parts.filter((p) => p.type === "day" || p.type === "month" || p.type === "year").map((p) => p.type as Part);
  const sep = parts.find((p) => p.type === "literal")?.value.trim() || "/";
  return { order, sep };
};

export const DateInput = ({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  locale: localeProp,
  disabled: disabledProp,
  segmentLabels,
  className,
  id: idProp,
  "aria-describedby": describedByProp,
  ...props
}: DateInputProps) => {
  const field = useFieldControl({ id: idProp, disabled: disabledProp, "aria-describedby": describedByProp }) as {
    id?: string;
    disabled?: boolean;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
  };
  const labelId = useFieldLabelId();
  const locale = useLocale(localeProp);
  const { order, sep } = useMemo(() => partsOrder(locale), [locale]);

  const toSegs = (d: Date | null) =>
    d ? { day: String(d.getDate()), month: String(d.getMonth() + 1), year: String(d.getFullYear()) } : { day: "", month: "", year: "" };
  const [segs, setSegs] = useState<Record<Part, string>>(() => toSegs(valueProp ?? defaultValue));
  const refs = useRef<Partial<Record<Part, HTMLSpanElement | null>>>({});

  // follow controlled value changes from outside
  const valueKey = valueProp ? valueProp.toDateString() : valueProp === null ? "null" : "u";
  useEffect(() => {
    if (valueProp !== undefined) setSegs(toSegs(valueProp));
  }, [valueKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const names: Record<Part, string> = { day: "Day", month: "Month", year: "Year", ...segmentLabels };

  const emit = (next: Record<Part, string>) => {
    setSegs(next);
    const d = Number(next.day), m = Number(next.month), y = Number(next.year);
    const complete =
      d >= 1 && m >= 1 && m <= 12 && next.year.length === 4 && d <= daysInMonth(y, m - 1);
    onValueChange?.(complete ? new Date(y, m - 1, d) : null);
  };

  const focusNext = (part: Part, dir: 1 | -1) => {
    const i = order.indexOf(part) + dir;
    const target = order[i];
    if (target) refs.current[target]?.focus();
  };

  const handleKeyDown = (part: Part, e: ReactKeyboardEvent<HTMLSpanElement>) => {
    if (field.disabled) return;
    const { min, max, len } = LIMITS[part];
    const cur = segs[part] ? Number(segs[part]) : null;
    if (/^\d$/.test(e.key)) {
      e.preventDefault();
      let next = (segs[part].length >= len ? "" : segs[part]) + e.key;
      if (Number(next) > max) next = e.key;
      emit({ ...segs, [part]: next });
      // jump on when the segment can't take another digit
      if (next.length >= len || Number(next + "0") > max) focusNext(part, 1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const delta = e.key === "ArrowUp" ? 1 : -1;
      const base = cur ?? (part === "year" ? new Date().getFullYear() : delta > 0 ? min - 1 : max + 1);
      let n = base + delta;
      if (n > max) n = min;
      if (n < min) n = max;
      emit({ ...segs, [part]: String(n) });
    } else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      if (segs[part]) emit({ ...segs, [part]: segs[part].slice(0, -1) });
      else focusNext(part, -1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusNext(part, -1);
    } else if (e.key === "ArrowRight" || e.key === sep) {
      e.preventDefault();
      focusNext(part, 1);
    }
  };

  return (
    <div
      data-slot="date-input"
      role="group"
      aria-labelledby={props["aria-label"] ? undefined : labelId}
      aria-describedby={field["aria-describedby"]}
      data-disabled={field.disabled ? "" : undefined}
      className={cn(
        "inline-flex h-11 w-fit min-w-0 items-center gap-0.5 rounded-sticker border-2 border-line bg-surface px-2.5",
        "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)]",
        "transition-[border-color] duration-(--yay-duration-base) hover:border-fg-muted/60",
        "has-[[role=spinbutton]:focus-visible]:border-fg",
        "data-disabled:cursor-not-allowed data-disabled:opacity-55",
        field["aria-invalid"] && "border-danger bg-danger/5",
        className,
      )}
      {...props}
    >
      {order.map((part, i) => {
        const { min, max, len } = LIMITS[part];
        const v = segs[part];
        const placeholder = part === "year" ? "yyyy" : part === "month" ? "mm" : "dd";
        return (
          <Fragment key={part}>
            {i > 0 ? <span aria-hidden="true" className="px-0.5 text-fg-muted">{sep}</span> : null}
            <span
              ref={(el) => {
                refs.current[part] = el;
              }}
              id={i === 0 ? field.id : undefined}
              role="spinbutton"
              tabIndex={field.disabled ? -1 : 0}
              aria-label={names[part]}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={v ? Number(v) : undefined}
              aria-valuetext={v ? v : "Empty"}
              aria-invalid={field["aria-invalid"]}
              aria-disabled={field.disabled || undefined}
              inputMode="numeric"
              onKeyDown={(e) => handleKeyDown(part, e)}
              className={cn(
                "inline-grid h-8 place-items-center rounded-[8px] px-1 text-center font-display font-bold tabular-nums caret-transparent",
                part === "year" ? "min-w-[4.5ch]" : "min-w-[2.75ch]",
                v ? "text-fg" : "text-fg-muted",
                "outline-none focus-visible:-rotate-2 focus-visible:bg-accent focus-visible:text-on-accent focus-visible:shadow-sticker motion-reduce:focus-visible:rotate-0",
                "transition-[background-color,rotate] duration-(--yay-duration-base) ease-pop",
              )}
            >
              {v ? v.padStart(part === "year" ? 1 : Math.min(len, 2), part === "year" ? "" : "0") : placeholder}
            </span>
          </Fragment>
        );
      })}
    </div>
  );
};
