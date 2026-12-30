"use client";

import { useMemo, useState, type ComponentProps } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { useLocale } from "./i18n";
import { Popover, PopoverTrigger } from "./popover";
import { usePortalContainer } from "./utilities";
import { floatingSurface } from "../lib/surfaces";
import { Calendar, type DateRange } from "./calendar";
import { useFieldControl } from "./field";
import { addDays, isSameDay, startOfDay } from "../lib/dates";

/**
 * DatePicker — a paper-slot button that opens a Calendar in a popover.
 * Shows the date in the reader's own format; works inside <Field>.
 *
 *   <Field label="Delivery date">
 *     <DatePicker value={date} onValueChange={setDate} min={new Date()} />
 *   </Field>
 *
 *   <DatePicker mode="range" value={range} onValueChange={setRange} />
 */

interface BaseProps extends Omit<ComponentProps<"button">, "value" | "defaultValue" | "onChange"> {
  locale?: string;
  min?: Date;
  max?: Date;
  isDateDisabled?: (date: Date) => boolean;
  placeholder?: string;
  formatOptions?: Intl.DateTimeFormatOptions;
}

export interface DatePickerSingleProps extends BaseProps {
  mode?: "single";
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
}

export interface DateRangePreset {
  label: string;
  /** Called when picked, so "Last 7 days" is always relative to today. */
  range: () => DateRange;
}

export interface DatePickerRangeProps extends BaseProps {
  mode: "range";
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
  /** Quick picks shown beside the calendar. */
  presets?: DateRangePreset[];
}

export type DatePickerProps = DatePickerSingleProps | DatePickerRangeProps;

export const DatePicker = (props: DatePickerProps) => {
  const {
    mode = "single",
    value: valueProp,
    defaultValue,
    onValueChange,
    locale: localeProp,
    min,
    max,
    isDateDisabled,
    placeholder,
    formatOptions = { dateStyle: "medium" },
    presets,
    className,
    ...rest
  } = props as BaseProps & {
    presets?: DateRangePreset[];
    mode?: "single" | "range";
    value?: Date | null | DateRange;
    defaultValue?: Date | null | DateRange;
    onValueChange?: (v: never) => void;
  };

  const controlProps = useFieldControl(rest) as ComponentProps<"button">;
  const [open, setOpen] = useState(false);
  const locale = useLocale(localeProp);

  const [inner, setInner] = useState(defaultValue ?? (mode === "range" ? { from: null, to: null } : null));
  const value = valueProp !== undefined ? valueProp : inner;
  const fmt = new Intl.DateTimeFormat(locale, formatOptions);

  let shown: string | null = null;
  if (mode === "single" && value) shown = fmt.format(value as Date);
  if (mode === "range") {
    const r = value as DateRange;
    if (r?.from && r.to) shown = fmt.formatRange(r.from, r.to);
    else if (r?.from) shown = `${fmt.format(r.from)} – …`;
  }

  const handleChange = (v: Date | null | DateRange) => {
    if (valueProp === undefined) setInner(v);
    (onValueChange as ((x: typeof v) => void) | undefined)?.(v);
    if (mode === "single" || (v as DateRange)?.to) setOpen(false);
  };

  const calendarProps = { locale, min, max, isDateDisabled, autoFocus: true };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="date-picker"
          {...controlProps}
          className={cn(
            "flex h-11 w-full min-w-0 items-center justify-between gap-2 rounded-sticker border-2 border-line bg-surface ps-3.5 pe-1.5 text-start text-base",
            "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)]",
            "transition-[border-color] duration-(--yay-duration-base) hover:border-fg-muted/60 data-[state=open]:border-fg",
            "outline-none focus-visible:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
            "aria-invalid:border-danger aria-invalid:bg-danger/5 disabled:cursor-not-allowed disabled:opacity-55",
            className,
          )}
        >
          <span className={cn("min-w-0 truncate", shown ? "text-fg" : "text-fg-muted")}>
            {shown ?? placeholder ?? (mode === "range" ? "Pick dates" : "Pick a date")}
          </span>
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-[9px] border-2 border-edge bg-accent text-on-accent shadow-sticker">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="5" width="16" height="15" rx="3" />
              <path d="M4 10h16M9 3v4M15 3v4" />
            </svg>
          </span>
        </button>
      </PopoverTrigger>
      <PopoverPrimitive.Portal container={usePortalContainer()}>
        <PopoverPrimitive.Content
          sideOffset={8}
          align="start"
          collisionPadding={12}
          onOpenAutoFocus={(e) => e.preventDefault()}
          className={cn(floatingSurface, "origin-(--radix-popover-content-transform-origin) border-0 bg-transparent shadow-none")}
        >
          {mode === "range" ? (
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              {presets?.length ? (
                <ul aria-label="Quick ranges" className="yay-popup m-0 flex list-none flex-wrap gap-1.5 rounded-card border-4 border-edge bg-surface p-2 shadow-sticker-lift sm:w-40 sm:flex-col sm:flex-nowrap">
                  {presets.map((p) => {
                    const r = p.range();
                    const cur = value as DateRange;
                    const on = !!cur?.from && !!cur.to && isSameDay(cur.from, r.from) && isSameDay(cur.to, r.to);
                    return (
                      <li key={p.label}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => handleChange(p.range())}
                          className={cn(
                            "w-full wrap-anywhere rounded-[10px] px-2.5 py-1.5 text-start text-sm font-semibold transition-[background-color,rotate] duration-(--yay-duration-base) ease-pop",
                            "hover:bg-fg/6 aria-pressed:-rotate-1 aria-pressed:bg-accent aria-pressed:text-on-accent",
                            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
                          )}
                        >
                          {p.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
              <Calendar
                mode="range"
                {...calendarProps}
                value={value as DateRange}
                onValueChange={handleChange}
                className="yay-popup shadow-sticker-lift"
              />
            </div>
          ) : (
            <Calendar
              mode="single"
              {...calendarProps}
              value={value as Date | null}
              onValueChange={handleChange}
              className="yay-popup shadow-sticker-lift"
            />
          )}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </Popover>
  );
};

/** Ready-made quick ranges. Pass `labels` to translate them. */
export const defaultRangePresets = (labels: Partial<Record<"today" | "last7" | "last30" | "thisMonth" | "lastMonth", string>> = {}): DateRangePreset[] => {
  const t = {
    today: "Today",
    last7: "Last 7 days",
    last30: "Last 30 days",
    thisMonth: "This month",
    lastMonth: "Last month",
    ...labels,
  };
  const today = () => startOfDay(new Date());
  return [
    { label: t.today, range: () => ({ from: today(), to: today() }) },
    { label: t.last7, range: () => ({ from: addDays(today(), -6), to: today() }) },
    { label: t.last30, range: () => ({ from: addDays(today(), -29), to: today() }) },
    {
      label: t.thisMonth,
      range: () => {
        const d = today();
        return { from: new Date(d.getFullYear(), d.getMonth(), 1), to: new Date(d.getFullYear(), d.getMonth() + 1, 0) };
      },
    },
    {
      label: t.lastMonth,
      range: () => {
        const d = today();
        return { from: new Date(d.getFullYear(), d.getMonth() - 1, 1), to: new Date(d.getFullYear(), d.getMonth(), 0) };
      },
    },
  ];
};

export type DateRangePickerProps = Omit<DatePickerRangeProps, "mode">;

/** DatePicker in range mode with quick presets ("Last 7 days", …) beside the calendar. */
export const DateRangePicker = ({ presets, ...props }: DateRangePickerProps) => {
  const fallback = useMemo(() => defaultRangePresets(), []);
  return <DatePicker mode="range" presets={presets ?? fallback} {...props} />;
};
