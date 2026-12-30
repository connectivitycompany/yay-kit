"use client";

import { useEffect, useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./button";

/* ==========================================================================
   OnboardingChecklist — "3 of 5 done" setup steps
   ========================================================================== */

export interface ChecklistStep {
  id: string;
  title: string;
  description?: string;
  done: boolean;
  /** The button that does the step. */
  action?: { label: string; onClick: () => void };
}

export interface OnboardingChecklistProps extends ComponentProps<"section"> {
  steps: ChecklistStep[];
  title?: string;
  /** Lets people hide the whole checklist. */
  onDismiss?: () => void;
  /** Shown when every step is done. */
  doneMessage?: ReactNode;
}

/**
 * OnboardingChecklist — the next setup steps with progress. The first step
 * that isn't done is open; finished steps collapse to a tick. Progress is a
 * real progressbar with “3 of 5 done”.
 */
export const OnboardingChecklist = ({ steps, title = "Get set up", onDismiss, doneMessage = "You're all set!", className, ...props }: OnboardingChecklistProps) => {
  const done = steps.filter((s) => s.done).length;
  const nextId = steps.find((s) => !s.done)?.id;
  const [open, setOpen] = useState<string | null>(nextId ?? null);
  useEffect(() => setOpen(nextId ?? null), [nextId]);
  const id = useId();
  const all = done === steps.length;

  return (
    <section aria-labelledby={id} data-slot="onboarding-checklist" className={cn("flex flex-col gap-4 rounded-card border-2 border-line bg-surface p-5 text-fg", className)} {...props}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 id={id} className="m-0 font-display text-lg font-extrabold">{title}</h3>
          <p className="m-0 text-sm text-fg-muted">{all ? doneMessage : `${done} of ${steps.length} done`}</p>
        </div>
        {onDismiss ? (
          <button type="button" onClick={onDismiss} aria-label={`Hide “${title}”`} className="grid size-8 place-items-center rounded-full text-fg-muted outline-none hover:bg-sunken hover:text-fg focus-visible:outline-2 focus-visible:outline-focus">
            <span aria-hidden="true">✕</span>
          </button>
        ) : null}
      </div>
      <div role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done} aria-valuetext={`${done} of ${steps.length} done`} className="h-2 overflow-hidden rounded-pill bg-sunken">
        <div className="h-full rounded-pill bg-success transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(done / steps.length) * 100}%` }} />
      </div>
      <ol className="m-0 flex list-none flex-col gap-1 p-0">
        {steps.map((s) => {
          const expanded = open === s.id && !s.done;
          return (
            <li key={s.id} className={cn("rounded-[calc(12px*var(--yay-radius-scale,1))]", expanded && "bg-sunken")}>
              <button
                type="button"
                aria-expanded={s.done ? undefined : expanded}
                disabled={s.done}
                onClick={() => setOpen(expanded ? null : s.id)}
                className="flex w-full items-center gap-3 rounded-[inherit] px-3 py-2.5 text-start outline-none hover:bg-sunken disabled:cursor-default disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-focus"
              >
                <span aria-hidden="true" className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2 text-xs font-bold", s.done ? "border-success bg-success text-on-success" : "border-line")}>
                  {s.done ? "✓" : ""}
                </span>
                <span className={cn("flex-1 font-semibold min-w-0 wrap-anywhere", s.done && "text-fg-muted line-through decoration-2 min-w-0 wrap-anywhere")}>
                  {s.title}
                  <span className="sr-only">{s.done ? " (done)" : ""}</span>
                </span>
              </button>
              {expanded && (s.description || s.action) ? (
                <div className="flex flex-col gap-3 px-3 pb-3 ps-12">
                  {s.description ? <p className="m-0 text-sm text-fg-muted">{s.description}</p> : null}
                  {s.action ? <Button size="sm" className="self-start" onClick={s.action.onClick}>{s.action.label}</Button> : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
};

/* ==========================================================================
   BentoCard — a tile for bento dashboards and feature grids
   ========================================================================== */

const bentoTone = {
  paper: "bg-surface text-fg border-line",
  ink: "bg-[#1d1a2b] text-[#fff6e9] border-[#1d1a2b]",
  primary: "bg-primary text-on-primary border-primary",
  accent: "bg-accent text-on-accent border-accent",
  sunken: "bg-sunken text-fg border-line",
} as const;

export interface BentoCardProps extends Omit<ComponentProps<"div">, "title"> {
  /** Small label on top. */
  eyebrow?: ReactNode;
  title?: ReactNode;
  /** A big number or word. */
  value?: ReactNode;
  /** A line under the value ("+12% this week"). */
  caption?: ReactNode;
  tone?: keyof typeof bentoTone;
  /** Columns / rows to span in a CSS grid (e.g. 2). */
  colSpan?: 1 | 2 | 3;
  rowSpan?: 1 | 2;
  /** Makes the whole tile a link. */
  href?: string;
}

/**
 * BentoCard — a tile with an eyebrow, a big value, a caption and anything
 * else (a chart, a list, a quote). Use several in a grid; colSpan/rowSpan
 * make bigger tiles. With href the whole tile is one link.
 */
export const BentoCard = ({ eyebrow, title, value, caption, tone = "paper", colSpan = 1, rowSpan = 1, href, className, children, ...props }: BentoCardProps) => {
  const body = (
    <>
      {eyebrow ? <p className="m-0 text-xs font-bold uppercase tracking-[0.08em] opacity-90">{eyebrow}</p> : null}
      {title ? <h3 className="m-0 font-display text-lg font-extrabold leading-snug">{title}</h3> : null}
      {value !== undefined ? <p className="m-0 font-display text-4xl font-extrabold leading-none tracking-[-0.03em] tabular-nums">{value}</p> : null}
      {caption ? <p className="m-0 text-sm opacity-80">{caption}</p> : null}
      {children ? <div className="mt-auto min-w-0">{children}</div> : null}
    </>
  );
  return (
    <div
      data-slot="bento-card"
      className={cn(
        "group relative flex min-w-0 flex-col gap-2 overflow-hidden rounded-card border-2 p-5 transition-[translate,box-shadow] duration-300 ease-pop motion-reduce:transition-none",
        bentoTone[tone],
        colSpan === 2 && "sm:col-span-2",
        colSpan === 3 && "sm:col-span-2 lg:col-span-3",
        rowSpan === 2 && "sm:row-span-2",
        href && "transition-[box-shadow] hover:shadow-sticker-lift focus-within:outline-3 focus-within:outline-dashed focus-within:outline-offset-2 focus-within:outline-focus",
        className,
      )}
      {...props}
    >
      {body}
      {href ? (
        <a href={href} className="absolute inset-0 rounded-[inherit] outline-none">
          <span className="sr-only">{typeof title === "string" ? title : typeof eyebrow === "string" ? eyebrow : "Open"}</span>
        </a>
      ) : null}
    </div>
  );
};
