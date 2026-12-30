"use client";

import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { usePortalContainer } from "./utilities";

/* ==========================================================================
   CheckboxMatrix — rows × columns of checkboxes (roles × permissions,
   notification types × channels…)
   ========================================================================== */

export interface MatrixRow { id: string; label: string; description?: string }
export interface MatrixColumn { id: string; label: string; description?: string }

export interface CheckboxMatrixProps extends Omit<ComponentProps<"table">, "onChange"> {
  rows: MatrixRow[];
  columns: MatrixColumn[];
  /** Ticked columns per row: { rowId: [columnId, …] }. */
  value: Record<string, string[]>;
  onValueChange: (value: Record<string, string[]>) => void;
  /** Names the table, e.g. "What each role can do". */
  caption: string;
  /** Heading of the first column. */
  rowHeader?: string;
  /** Cells that can't change (e.g. owners can always do everything). */
  isLocked?: (rowId: string, columnId: string) => boolean;
}

/**
 * CheckboxMatrix — a real table with a caption and headers, one checkbox per
 * cell, each named by its row and column ("Delete projects: Editor"). Locked
 * cells stay ticked and say why with a lock. On phones it scrolls sideways
 * with the row names pinned.
 */
export const CheckboxMatrix = ({ rows, columns, value, onValueChange, caption, rowHeader = "", isLocked, className, ...props }: CheckboxMatrixProps) => {
  const toggle = (r: string, c: string) => {
    const cur = value[r] ?? [];
    onValueChange({ ...value, [r]: cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c] });
  };
  return (
    <div className="relative overflow-x-auto rounded-card border-2 border-line bg-surface">
      <table data-slot="checkbox-matrix" className={cn("w-full border-collapse text-sm text-fg", className)} {...props}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-line">
            <th scope="col" className="sticky start-0 bg-surface px-4 py-3 text-start font-semibold">{rowHeader || <span className="sr-only">Item</span>}</th>
            {columns.map((c) => (
              <th key={c.id} scope="col" className="min-w-24 px-3 py-3 text-center font-semibold">
                {c.label}
                {c.description ? <span className="block text-xs font-normal text-fg-muted">{c.description}</span> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-line last:border-0 hover:bg-sunken/40">
              <th scope="row" className="sticky start-0 bg-surface px-4 py-3 text-start font-normal">
                <span className="block font-semibold">{r.label}</span>
                {r.description ? <span className="block text-xs text-fg-muted min-w-0 wrap-anywhere">{r.description}</span> : null}
              </th>
              {columns.map((c) => {
                const locked = isLocked?.(r.id, c.id) ?? false;
                const on = locked || (value[r.id] ?? []).includes(c.id);
                return (
                  <td key={c.id} className="px-3 py-3 text-center">
                    <span className="relative inline-grid place-items-center">
                      <input
                        type="checkbox"
                        checked={on}
                        disabled={locked}
                        onChange={() => toggle(r.id, c.id)}
                        aria-label={`${r.label}: ${c.label}${locked ? " (always on)" : ""}`}
                        className="size-5 cursor-pointer accent-[var(--yay-color-primary)] disabled:cursor-not-allowed disabled:opacity-60"
                      />
                      {locked ? <span aria-hidden="true" className="absolute -end-3 -top-2 text-[10px]">🔒</span> : null}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/* ==========================================================================
   PlanPicker — monthly / yearly and the plans
   ========================================================================== */

export interface Plan {
  id: string;
  name: string;
  /** Price per month for each billing interval. */
  price: { monthly: number; yearly: number };
  description?: string;
  features: string[];
  popular?: boolean;
}

export interface PlanPickerProps extends Omit<ComponentProps<"fieldset">, "onChange"> {
  plans: Plan[];
  value: string;
  onValueChange: (id: string) => void;
  interval: "monthly" | "yearly";
  onIntervalChange: (i: "monthly" | "yearly") => void;
  /** The plan you're on now, marked "Current". */
  current?: string;
  currency?: string;
  locale?: string;
  legend?: string;
}

/**
 * PlanPicker — a monthly/yearly switch (with how much yearly saves) and the
 * plans as radio cards: price per month, what's included, "Popular" and
 * "Current" marked in words.
 */
export const PlanPicker = ({ plans, value, onValueChange, interval, onIntervalChange, current, currency = "USD", locale, legend = "Choose a plan", className, ...props }: PlanPickerProps) => {
  const name = useId();
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  const paid = plans.filter((p) => p.price.monthly > 0);
  const save = paid.length ? Math.round(Math.max(...paid.map((p) => (1 - p.price.yearly / p.price.monthly) * 100))) : 0;
  return (
    <fieldset data-slot="plan-picker" className={cn("m-0 flex min-w-0 flex-col gap-4 border-0 p-0 text-fg", className)} {...props}>
      <legend className="sr-only">{legend}</legend>
      <div role="radiogroup" aria-label="Billing" className="inline-flex max-w-full self-start rounded-pill bg-sunken p-1">
        {(["monthly", "yearly"] as const).map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={interval === i}
            onClick={() => onIntervalChange(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                onIntervalChange(i === "monthly" ? "yearly" : "monthly");
                (e.currentTarget.parentElement?.querySelector(`[aria-checked="false"]`) as HTMLElement | null)?.focus();
              }
            }}
            tabIndex={interval === i ? 0 : -1}
            className="rounded-[min(var(--yay-radius-pill),1.375rem)] px-4 py-1.5 text-sm font-semibold outline-none aria-checked:bg-surface aria-checked:shadow-sticker focus-visible:outline-2 focus-visible:outline-focus min-w-0 wrap-anywhere"
          >
            {i === "monthly" ? "Monthly" : "Yearly"}
            {i === "yearly" && save > 0 ? <>{" "}<span className="ms-1.5 inline-block max-w-full wrap-anywhere rounded-[min(var(--yay-radius-pill),0.875rem)] bg-success px-1.5 text-xs text-on-success">Save {save}%</span></> : null}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]">
        {plans.map((p) => {
          const per = p.price[interval];
          const on = value === p.id;
          return (
            <label
              key={p.id}
              className={cn(
                "relative flex cursor-pointer flex-col gap-3 rounded-card border-2 bg-surface p-5 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-dashed has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
                on ? "border-fg shadow-sticker" : "border-line hover:border-fg",
              )}
            >
              <input type="radio" name={name} value={p.id} checked={on} onChange={() => onValueChange(p.id)} className="sr-only" />
              <span className="flex items-center gap-2">
                <span className="font-display text-lg font-extrabold min-w-0 wrap-anywhere">{p.name}</span>
                {p.popular ? <span className="rounded-[min(var(--yay-radius-pill),0.875rem)] bg-accent px-2 py-0.5 text-xs font-bold text-on-accent min-w-0 wrap-anywhere">Popular</span> : null}
                {current === p.id ? <span className="rounded-[min(var(--yay-radius-pill),0.875rem)] bg-sunken px-2 py-0.5 text-xs font-bold min-w-0 wrap-anywhere">Current</span> : null}
                <span aria-hidden="true" className={cn("ms-auto grid size-5 place-items-center rounded-full border-2 text-[10px] font-bold", on ? "border-fg bg-fg text-surface" : "border-line")}>{on ? "✓" : ""}</span>
              </span>
              <span>
                <span className="font-display text-3xl font-extrabold tabular-nums min-w-0 wrap-anywhere">{per ? money(per) : "Free"}</span>
                {per ? <span className="text-sm text-fg-muted min-w-0 wrap-anywhere"> / month</span> : null}
                {per && interval === "yearly" ? <span className="block text-xs text-fg-muted min-w-0 wrap-anywhere">{money(per * 12)} billed yearly</span> : null}
              </span>
              {p.description ? <span className="text-sm text-fg-muted min-w-0 wrap-anywhere">{p.description}</span> : null}
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
                {p.features.map((f) => <li key={f} className="flex gap-2 min-w-0 wrap-anywhere"><span aria-hidden="true" className="text-success">✓</span>{f}</li>)}
              </ul>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};

/* ==========================================================================
   Tour — a guided tour that points at parts of the page
   ========================================================================== */

export interface TourStep {
  /** CSS selector of the element to point at. */
  target: string;
  title: string;
  body: ReactNode;
}

export interface TourProps {
  steps: TourStep[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called when the last step's “Done” is pressed. */
  onFinish?: () => void;
}

/**
 * Tour — dims the page, outlines one element at a time and explains it in a
 * small card with Back / Next / Skip and “Step 2 of 4”. Focus moves to the
 * card at each step and Tab stays inside it; Esc ends the tour and focus goes
 * back where it was. If a step's element isn't on the page, or it's hidden, the
 * card shows in the middle.
 */
export const Tour = ({ steps, open, onOpenChange, onFinish }: TourProps) => {
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const container = usePortalContainer();
  const titleId = useId();
  const step = steps[i];

  // remember where focus was *before* the card takes it, and give it back on close
  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    if (open && !wasOpen.current) {
      returnTo.current = document.activeElement as HTMLElement | null;
      setI(0);
    } else if (!open && wasOpen.current) {
      returnTo.current?.focus?.();
    }
    wasOpen.current = open;
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !step) return;
    const el = document.querySelector(step.target) as HTMLElement | null;
    if (!el || el.getClientRects().length === 0) {
      // missing or hidden (e.g. a sidebar on phones): show the card in the middle
      card.current?.focus();
      setRect(null);
      return;
    }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    const measure = () => setRect(el.getBoundingClientRect());
    measure();
    const t = setTimeout(measure, 350);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    card.current?.focus();
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, i, step]);

  if (!open || !step || typeof document === "undefined") return null;
  const last = i === steps.length - 1;
  const close = () => onOpenChange(false);
  const pad = 8;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardW = Math.min(340, vw - 24);
  const below = rect ? rect.bottom + 16 + 200 < vh : true;
  const top = rect ? (below ? rect.bottom + pad + 12 : Math.max(12, rect.top - pad - 12 - 200)) : vh / 2 - 100;
  const left = rect ? Math.min(Math.max(12, rect.left + rect.width / 2 - cardW / 2), vw - cardW - 12) : vw / 2 - cardW / 2;

  return createPortal(
    <div data-slot="tour" className="fixed inset-0 z-[60]">
      {rect ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-[14px] outline-3 outline-dashed outline-focus transition-[top,left,width,height] duration-300 motion-reduce:transition-none"
          style={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2, boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.5)" }}
        />
      ) : (
        <div aria-hidden="true" className="fixed inset-0 bg-black/50" />
      )}
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === "Escape") { e.preventDefault(); close(); }
          if (e.key === "Tab") {
            // keep focus inside the card
            const f = [...card.current!.querySelectorAll<HTMLElement>("button")];
            if (!f.length) return;
            const first = f[0]!;
            const lastBtn = f[f.length - 1]!;
            if (e.shiftKey && (document.activeElement === first || document.activeElement === card.current)) { e.preventDefault(); lastBtn.focus(); }
            else if (!e.shiftKey && document.activeElement === lastBtn) { e.preventDefault(); first.focus(); }
          }
          if (e.key === "ArrowRight" && !last) setI(i + 1);
          if (e.key === "ArrowLeft" && i > 0) setI(i - 1);
        }}
        className="yay-popup fixed flex flex-col gap-3 rounded-card border-2 border-line bg-surface p-5 text-fg shadow-sticker-lift outline-none"
        style={{ top, left, width: cardW }}
      >
        <p className="m-0 text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">Step {i + 1} of {steps.length}</p>
        <h2 id={titleId} className="m-0 font-display text-lg font-extrabold">{step.title}</h2>
        <div className="text-sm leading-relaxed text-fg-muted">{step.body}</div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={close}>Skip tour</Button>
          <span className="flex-1" />
          {i > 0 ? <Button size="sm" variant="paper" onClick={() => setI(i - 1)}>Back</Button> : null}
          <Button size="sm" onClick={() => (last ? (close(), onFinish?.()) : setI(i + 1))}>{last ? "Done" : "Next"}</Button>
        </div>
      </div>
    </div>,
    container ?? document.body,
  );
};
