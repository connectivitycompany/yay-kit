"use client";

import { useId, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { useLocale } from "./i18n";
import { Textarea } from "./input";

/* ==========================================================================
   ItemOptions — pick size, extras and how many, with the price adding up
   ========================================================================== */

export interface OptionChoice {
  id: string;
  label: string;
  /** Extra cost on top of the base price. */
  price?: number;
  soldOut?: boolean;
}

export interface OptionGroup {
  id: string;
  label: string;
  /** "one" = pick exactly one (radio), "many" = pick any (checkboxes). */
  type: "one" | "many";
  required?: boolean;
  /** For "many": the most you can pick. */
  max?: number;
  choices: OptionChoice[];
}

export type OptionSelections = Record<string, string[]>;

export interface ItemOptionsResult {
  quantity: number;
  selections: OptionSelections;
  note?: string;
  unitPrice: number;
  total: number;
}

/** Unit price × quantity for a set of picks. */
export const optionsTotal = (basePrice: number, groups: OptionGroup[], selections: OptionSelections, quantity = 1) => {
  const extras = groups.reduce((sum, g) => sum + (selections[g.id] ?? []).reduce((s, id) => s + (g.choices.find((c) => c.id === id)?.price ?? 0), 0), 0);
  const unitPrice = Math.round((basePrice + extras) * 100) / 100;
  return { unitPrice, total: Math.round(unitPrice * quantity * 100) / 100 };
};

/** Required groups that still need a choice. */
export const missingGroups = (groups: OptionGroup[], selections: OptionSelections) => groups.filter((g) => g.required && !(selections[g.id]?.length));

export interface ItemOptionsProps extends Omit<ComponentProps<"div">, "onSubmit"> {
  name: string;
  description?: ReactNode;
  basePrice: number;
  groups?: OptionGroup[];
  currency?: string;
  locale?: string;
  /** A photo or illustration at the top. */
  media?: ReactNode;
  /** Starting picks (e.g. the default size). */
  defaultSelections?: OptionSelections;
  /** Show a "notes for the kitchen" box. */
  allowNote?: boolean;
  noteLabel?: string;
  maxQuantity?: number;
  /** Hide the name/description when a sheet or dialog title already shows them. */
  showHeading?: boolean;
  onAdd: (result: ItemOptionsResult) => void;
  /** Button words; gets the quantity and formatted total. */
  addLabel?: (quantity: number, total: string) => string;
}

/**
 * ItemOptions — choose a size, extras and how many; the price adds up as you
 * go. Groups are real radio groups or checkbox groups; required ones say so,
 * and the add button tells you what's still missing.
 */
export const ItemOptions = ({
  name,
  description,
  basePrice,
  groups = [],
  currency = "USD",
  locale: localeProp,
  media,
  defaultSelections,
  allowNote = true,
  noteLabel = "Anything we should know?",
  maxQuantity = 20,
  showHeading = true,
  onAdd,
  addLabel = (q, t) => `Add ${q} · ${t}`,
  className,
  ...props
}: ItemOptionsProps) => {
  const locale = useLocale(localeProp);
  const money = useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency]);
  const [sel, setSel] = useState<OptionSelections>(() => defaultSelections ?? {});
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const id = useId();
  const { unitPrice, total } = optionsTotal(basePrice, groups, sel, qty);
  const missing = missingGroups(groups, sel);

  const toggle = (g: OptionGroup, cid: string) =>
    setSel((s) => {
      const cur = s[g.id] ?? [];
      if (g.type === "one") return { ...s, [g.id]: [cid] };
      if (cur.includes(cid)) return { ...s, [g.id]: cur.filter((x) => x !== cid) };
      if (g.max && cur.length >= g.max) return s;
      return { ...s, [g.id]: [...cur, cid] };
    });

  return (
    <div data-slot="item-options" className={cn("flex flex-col gap-5", className)} {...props}>
      {media ? <div className="overflow-hidden rounded-[calc(18px*var(--yay-radius-scale,1))]">{media}</div> : null}
      <div>
        {showHeading ? <h3 className="m-0 font-display text-2xl font-extrabold tracking-[-0.02em]">{name}</h3> : null}
        {showHeading && description ? <p className="m-0 mt-1 text-fg-muted">{description}</p> : null}
        <p className={cn("m-0 font-semibold tabular-nums", showHeading && "mt-2")}>{money.format(basePrice)}</p>
      </div>

      {groups.map((g) => {
        const cur = sel[g.id] ?? [];
        const full = g.type === "many" && g.max !== undefined && cur.length >= g.max;
        const flagged = tried && g.required && !cur.length;
        return (
          <fieldset key={g.id} className="m-0 flex flex-col gap-2 border-0 p-0" aria-describedby={`${id}-${g.id}-hint`} aria-invalid={flagged || undefined}>
            <legend className="mb-2 flex w-full items-center justify-between gap-3">
              <span className="font-display text-base font-extrabold">{g.label}</span>{" "}
              <span id={`${id}-${g.id}-hint`} className={cn("rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 py-0.5 text-xs font-semibold", flagged ? "bg-danger text-on-danger" : "bg-sunken text-fg-muted")}>
                {g.required ? "Required" : "Optional"}
                {g.type === "many" && g.max ? ` · up to ${g.max}` : ""}
              </span>
            </legend>
            {g.choices.map((c) => {
              const on = cur.includes(c.id);
              const disabled = c.soldOut || (!on && full);
              return (
                <label
                  key={c.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-[calc(12px*var(--yay-radius-scale,1))] border-2 px-3 py-2.5 transition-colors",
                    on ? "border-fg bg-sunken" : "border-line hover:border-fg-muted/60",
                    disabled && "cursor-not-allowed opacity-50",
                    "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-dashed has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
                  )}
                >
                  <input
                    type={g.type === "one" ? "radio" : "checkbox"}
                    name={`${id}-${g.id}`}
                    checked={on}
                    disabled={disabled}
                    onChange={() => toggle(g, c.id)}
                    className="size-[18px] shrink-0 accent-[var(--yay-color-primary)]"
                  />
                  <span className="flex-1 font-semibold min-w-0 wrap-anywhere">{c.label}</span>{" "}
                  {c.soldOut ? <span className="text-sm text-fg-muted min-w-0 wrap-anywhere">Sold out</span> : c.price ? <span className="text-sm tabular-nums text-fg-muted">+{money.format(c.price)}</span> : null}
                </label>
              );
            })}
          </fieldset>
        );
      })}

      {allowNote ? (
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-note`} className="text-sm font-semibold">{noteLabel}</label>
          <Textarea id={`${id}-note`} rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="No onions, please" />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Quantity" className="inline-flex items-center rounded-pill border-2 border-line">
          <button type="button" aria-label="One fewer" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))} className={stepBtn}>−</button>
          <output aria-live="polite" aria-label={`Quantity ${qty}`} className="w-8 text-center font-semibold tabular-nums">{qty}</output>
          <button type="button" aria-label="One more" disabled={qty >= maxQuantity} onClick={() => setQty((q) => Math.min(maxQuantity, q + 1))} className={stepBtn}>+</button>
        </div>
        <Button
          className="flex-1 basis-48"
          size="lg"
          aria-describedby={missing.length && tried ? `${id}-missing` : undefined}
          onClick={() => {
            setTried(true);
            if (missing.length) return;
            onAdd({ quantity: qty, selections: sel, note: note.trim() || undefined, unitPrice, total });
          }}
        >
          {addLabel(qty, money.format(total))}
        </Button>
      </div>
      {tried && missing.length ? (
        <p id={`${id}-missing`} role="alert" className="m-0 text-sm font-semibold text-danger">
          Choose {missing.map((g) => g.label.toLowerCase()).join(" and ")} first.
        </p>
      ) : null}
    </div>
  );
};

const stepBtn =
  "grid size-9 place-items-center rounded-full text-lg font-bold outline-none hover:bg-sunken disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-focus";

/* ==========================================================================
   OrderTracker — where your order is, step by step
   ========================================================================== */

export interface OrderStep {
  id: string;
  label: string;
  description?: string;
  /** When it happened, e.g. "12:04". */
  time?: string;
  icon?: ReactNode;
}

export interface OrderTrackerProps extends ComponentProps<"section"> {
  steps: OrderStep[];
  /** Index of the step happening now. */
  current: number;
  /** "cancelled" greys everything after the current step. */
  status?: "active" | "done" | "cancelled";
  /** Big line at the top, e.g. "Ready in about 8 minutes". */
  headline?: ReactNode;
  label?: string;
  orientation?: "vertical" | "horizontal";
}

/**
 * OrderTracker — "Received → Preparing → Ready". The current step is marked
 * with aria-current and announced when it changes; finished steps get a tick.
 */
export const OrderTracker = ({ steps, current, status = "active", headline, label = "Order status", orientation = "vertical", className, ...props }: OrderTrackerProps) => {
  const cur = Math.max(0, Math.min(steps.length - 1, current));
  const done = status === "done";
  const announce = status === "cancelled" ? `Cancelled at: ${steps[cur]?.label}` : done ? `${steps[steps.length - 1]?.label}` : `Now: ${steps[cur]?.label}`;
  const horizontal = orientation === "horizontal";
  return (
    <section aria-label={label} data-slot="order-tracker" className={cn("flex flex-col gap-5", className)} {...props}>
      {headline ? <p className="m-0 font-display text-2xl font-extrabold leading-tight tracking-[-0.02em]">{headline}</p> : null}
      <ol className={cn("m-0 flex list-none p-0", horizontal ? "items-start" : "flex-col")}>
        {steps.map((s, i) => {
          const state = done || i < cur ? "done" : i === cur ? (status === "cancelled" ? "stopped" : "now") : "later";
          const last = i === steps.length - 1;
          return (
            <li key={s.id} aria-current={state === "now" ? "step" : undefined} className={cn("relative flex", horizontal ? "flex-1 flex-col items-center gap-2 text-center" : "gap-4 pb-6 last:pb-0")}>
              {!last ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute",
                    horizontal ? "start-1/2 top-4 h-1 w-full" : "start-4 top-9 bottom-1 w-1 -translate-x-1/2 rtl:translate-x-1/2",
                    state === "done" ? "bg-success" : "bg-line",
                  )}
                />
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-bold",
                  state === "done" && "border-success bg-success text-on-success",
                  state === "now" && "border-primary bg-primary text-on-primary ring-4 ring-primary/25 motion-safe:animate-[yay-breathe_2.4s_ease-in-out_infinite]",
                  state === "stopped" && "border-danger bg-danger text-on-danger",
                  state === "later" && "border-line bg-surface text-fg-muted",
                )}
              >
                {state === "done" ? "✓" : state === "stopped" ? "✕" : (s.icon ?? i + 1)}
              </span>
              <div className={cn("min-w-0", !horizontal && "pt-1")}>
                <p className={cn("m-0 font-semibold", horizontal && "max-sm:text-xs", state === "later" && "text-fg-muted")}>
                  {s.label}
                  <span className="sr-only">{state === "done" ? " (done)" : state === "now" ? " (now)" : state === "stopped" ? " (stopped)" : ""}</span>
                </p>
                {s.description && (state === "now" || state === "stopped" || !horizontal) ? <p className="m-0 text-sm text-fg-muted">{s.description}</p> : null}
                {s.time ? <p className="m-0 text-xs tabular-nums text-fg-muted">{s.time}</p> : null}
              </div>
            </li>
          );
        })}
      </ol>
      <span role="status" className="sr-only">{announce}</span>
    </section>
  );
};
