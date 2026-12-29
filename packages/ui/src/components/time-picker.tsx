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
import { useFieldControl, useFieldLabelId } from "./field";

/**
 * TimePicker — type a time in segments (hour : minute, plus AM/PM where the
 * reader's locale uses a 12-hour clock). Each segment is a spinbutton: type
 * digits, or ArrowUp/Down (minutes move by `minuteStep`).
 *
 * The value is always 24-hour "HH:mm" (e.g. "14:05"), the same as <input type="time">,
 * so it drops straight into forms. Pass `name` to include a hidden input.
 */

type Part = "hour" | "minute" | "period";

export interface TimePickerProps extends Omit<ComponentProps<"div">, "defaultValue" | "onChange"> {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  locale?: string;
  /** Force a clock; by default it follows the locale. */
  hourCycle?: 12 | 24;
  minuteStep?: number;
  disabled?: boolean;
  name?: string;
  id?: string;
  "aria-describedby"?: string;
  segmentLabels?: Partial<Record<Part, string>>;
}

const localeCycle = (locale: string): { h12: boolean; am: string; pm: string } => {
  const f = new Intl.DateTimeFormat(locale, { hour: "numeric" });
  const h12 = f.resolvedOptions().hourCycle === "h12" || f.resolvedOptions().hourCycle === "h11";
  const p = (h: number) =>
    new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true }).formatToParts(new Date(2026, 0, 1, h)).find((x) => x.type === "dayPeriod")?.value ?? (h < 12 ? "AM" : "PM");
  return { h12, am: p(9), pm: p(15) };
};

const parse = (v?: string | null) => {
  const m = v?.match(/^(\d{1,2}):(\d{2})$/);
  return m ? { h: Number(m[1]), m: Number(m[2]) } : null;
};
const pad = (n: number) => String(n).padStart(2, "0");

export const TimePicker = ({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  locale: localeProp,
  hourCycle,
  minuteStep = 1,
  disabled: disabledProp,
  name,
  id: idProp,
  "aria-describedby": describedByProp,
  segmentLabels,
  className,
  ...props
}: TimePickerProps) => {
  const field = useFieldControl({ id: idProp, disabled: disabledProp, "aria-describedby": describedByProp }) as {
    id?: string;
    disabled?: boolean;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
  };
  const labelId = useFieldLabelId();
  const locale = useLocale(localeProp);
  const cyc = useMemo(() => localeCycle(locale), [locale]);
  const h12 = hourCycle ? hourCycle === 12 : cyc.h12;
  const names: Record<Part, string> = { hour: "Hours", minute: "Minutes", period: "AM/PM", ...segmentLabels };

  // segments hold what the person typed; hour is in display form (1–12 or 0–23)
  const toSegs = (v?: string | null) => {
    const t = parse(v);
    if (!t) return { hour: "", minute: "", period: "" as "" | "am" | "pm" };
    return {
      hour: String(h12 ? t.h % 12 || 12 : t.h),
      minute: pad(t.m),
      period: (t.h < 12 ? "am" : "pm") as "am" | "pm",
    };
  };
  const [segs, setSegs] = useState(() => toSegs(valueProp ?? defaultValue));
  const [out, setOut] = useState<string | null>(valueProp ?? defaultValue);
  useEffect(() => {
    if (valueProp !== undefined) {
      segsRef.current = toSegs(valueProp);
      setSegs(segsRef.current);
      setOut(valueProp);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueProp, h12]);
  const refs = useRef<Partial<Record<Part, HTMLSpanElement | null>>>({});
  const order: Part[] = h12 ? ["hour", "minute", "period"] : ["hour", "minute"];

  const segsRef = useRef(segs);
  const emit = (next: typeof segs) => {
    segsRef.current = next;
    setSegs(next);
    let v: string | null = null;
    if (next.hour && next.minute.length === 2 && (!h12 || next.period)) {
      let h = Number(next.hour);
      if (h12) h = (h % 12) + (next.period === "pm" ? 12 : 0);
      v = `${pad(h)}:${next.minute}`;
    }
    setOut(v);
    onValueChange?.(v);
  };

  const focus = (p: Part, d: 1 | -1) => {
    const t = order[order.indexOf(p) + d];
    if (t) refs.current[t]?.focus();
  };

  const onKey = (part: Part, e: ReactKeyboardEvent) => {
    if (field.disabled) return;
    const segs = segsRef.current; // always the latest, even between fast keystrokes
    const k = e.key;
    if (k === "ArrowLeft" || k === "ArrowRight") {
      e.preventDefault();
      const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
      focus(part, (k === "ArrowRight") !== rtl ? 1 : -1);
      return;
    }
    if (part === "period") {
      const lower = k.toLowerCase();
      if (lower === cyc.am[0]?.toLowerCase() || lower === "a") emit({ ...segs, period: "am" });
      else if (lower === cyc.pm[0]?.toLowerCase() || lower === "p") emit({ ...segs, period: "pm" });
      else if (k === "ArrowUp" || k === "ArrowDown") emit({ ...segs, period: segs.period === "am" ? "pm" : "am" });
      else if (k === "Backspace" || k === "Delete") emit({ ...segs, period: "" });
      else return;
      e.preventDefault();
      return;
    }
    const [min, max] = part === "hour" ? (h12 ? [1, 12] : [0, 23]) : [0, 59];
    const cur = segs[part] === "" ? null : Number(segs[part]);
    if (/^\d$/.test(k)) {
      e.preventDefault();
      let next = (segs[part].length >= 2 ? "" : segs[part]) + k;
      if (Number(next) > max) next = k;
      const full = next.length >= 2 || Number(next + "0") > max;
      if (part === "minute" && full) next = pad(Number(next));
      emit({ ...segs, [part]: next });
      if (full) focus(part, 1);
    } else if (k === "ArrowUp" || k === "ArrowDown") {
      e.preventDefault();
      const d = k === "ArrowUp" ? 1 : -1;
      const step = part === "minute" ? minuteStep : 1;
      let n = cur === null ? (d > 0 ? min : max - ((max + 1 - min) % step === 0 ? step - 1 : 0)) : cur + d * step;
      if (part === "minute" && cur !== null && cur % step) n = d > 0 ? Math.ceil(cur / step) * step : Math.floor(cur / step) * step;
      if (n > max) n = min;
      if (n < min) n = part === "minute" ? Math.floor(max / step) * step : max;
      const next = { ...segs, [part]: part === "minute" ? pad(n) : String(n) };
      if (h12 && !next.period) next.period = "am";
      emit(next);
    } else if (k === "Backspace" || k === "Delete") {
      e.preventDefault();
      if (segs[part]) emit({ ...segs, [part]: segs[part].slice(0, -1) });
      else focus(part, -1);
    } else if (k === ":" || k === ".") {
      e.preventDefault();
      focus(part, 1);
    }
  };

  const seg = cn(
    "inline-grid h-8 min-w-[2.75ch] place-items-center rounded-[8px] px-1 text-center font-display font-bold tabular-nums caret-transparent",
    "outline-none focus-visible:-rotate-2 focus-visible:bg-accent focus-visible:text-on-accent focus-visible:shadow-sticker motion-reduce:focus-visible:rotate-0",
    "transition-[background-color,rotate] duration-(--yay-duration-base) ease-pop",
  );

  return (
    <div
      data-slot="time-picker"
      role="group"
      aria-labelledby={props["aria-label"] ? undefined : labelId}
      aria-describedby={field["aria-describedby"]}
      data-disabled={field.disabled ? "" : undefined}
      className={cn(
        "inline-flex h-11 w-fit items-center gap-0.5 rounded-sticker border-2 border-line bg-surface ps-2.5 pe-1.5",
        "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)] transition-[border-color] duration-(--yay-duration-base) hover:border-fg-muted/60",
        "has-[[role=spinbutton]:focus-visible]:border-fg data-disabled:cursor-not-allowed data-disabled:opacity-55",
        field["aria-invalid"] && "border-danger bg-danger/5",
        className,
      )}
      {...props}
    >
      {(["hour", "minute"] as const).map((part, i) => {
        const v = segs[part];
        const [min, max] = part === "hour" ? (h12 ? [1, 12] : [0, 23]) : [0, 59];
        return (
          <Fragment key={part}>
            {i ? <span aria-hidden="true" className="font-display font-bold text-fg-muted">:</span> : null}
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
              aria-valuetext={v ? (part === "minute" ? pad(Number(v)) : v) : "Empty"}
              aria-invalid={field["aria-invalid"]}
              aria-disabled={field.disabled || undefined}
              inputMode="numeric"
              onKeyDown={(e) => onKey(part, e)}
              onBlur={() => {
                const cur = segsRef.current;
                if (part === "minute" && cur.minute.length === 1) emit({ ...cur, minute: pad(Number(cur.minute)) });
              }}
              className={cn(seg, v ? "text-fg" : "text-fg-muted/70")}
            >
              {v ? (part === "hour" && !h12 ? pad(Number(v)) : v.length === 1 && part === "minute" ? v : v.padStart(2, "0")) : part === "hour" ? "hh" : "mm"}
            </span>
          </Fragment>
        );
      })}
      {h12 ? (
        <span
          ref={(el) => {
            refs.current.period = el;
          }}
          role="spinbutton"
          tabIndex={field.disabled ? -1 : 0}
          aria-label={names.period}
          aria-valuetext={segs.period ? (segs.period === "am" ? cyc.am : cyc.pm) : "Empty"}
          aria-disabled={field.disabled || undefined}
          onKeyDown={(e) => onKey("period", e)}
          className={cn(seg, "ms-1 min-w-[3.25ch] text-sm uppercase", segs.period ? "text-fg" : "text-fg-muted/70")}
        >
          {segs.period ? (segs.period === "am" ? cyc.am : cyc.pm) : "––"}
        </span>
      ) : null}
      <span aria-hidden="true" className="ms-1.5 grid size-8 shrink-0 place-items-center rounded-[9px] border-2 border-edge bg-accent text-on-accent shadow-sticker">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      </span>
      {name ? <input type="hidden" name={name} value={out ?? ""} /> : null}
    </div>
  );
};
