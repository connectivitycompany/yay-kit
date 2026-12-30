"use client";

import { useId, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { useLocale } from "./i18n";

/* ==========================================================================
   UptimeBars — 90 days of service health
   ========================================================================== */

export type DayHealth = "up" | "degraded" | "down" | "none";
export interface UptimeDay {
  date: Date;
  status: DayHealth;
  /** Minutes of trouble that day. */
  minutesDown?: number;
  note?: string;
}

const healthLabel: Record<DayHealth, string> = { up: "No problems", degraded: "Slow or partly down", down: "Outage", none: "No data" };
const healthCls: Record<DayHealth, string> = {
  up: "bg-success",
  degraded: "bg-accent",
  down: "bg-danger",
  none: "bg-line",
};

/** Percent of minutes that were up (degraded minutes count half). */
export const uptimePercent = (days: UptimeDay[]) => {
  const counted = days.filter((d) => d.status !== "none");
  if (!counted.length) return 100;
  const lost = counted.reduce((s, d) => s + (d.status === "down" ? d.minutesDown ?? 60 : d.status === "degraded" ? (d.minutesDown ?? 60) / 2 : 0), 0);
  return Math.round((1 - lost / (counted.length * 1440)) * 10000) / 100;
};

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

export interface UptimeBarsProps extends ComponentProps<"section"> {
  name: string;
  days: UptimeDay[];
  locale?: string;
}

/**
 * UptimeBars — one bar per day. Focus the strip and use ←/→ to read any day
 * (date, what happened, minutes affected). Problem days also get a shorter,
 * marked bar, so colour isn't the only signal.
 */
export const UptimeBars = ({ name, days, locale: localeProp, className, ...props }: UptimeBarsProps) => {
  const locale = useLocale(localeProp);
  const date = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
  const [active, setActive] = useState<number | null>(null);
  const pct = uptimePercent(days);
  const worst = days.some((d) => d.status === "down") ? "down" : days.some((d) => d.status === "degraded") ? "degraded" : "up";
  const a = active !== null ? days[active] : null;
  const id = useId();
  const today = days.at(-1);

  return (
    <section aria-labelledby={id} data-slot="uptime-bars" className={cn("flex flex-col gap-2", className)} {...props}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 id={id} className="m-0 flex items-center gap-2 font-semibold">
          <span aria-hidden="true" className={cn("size-2.5 rounded-full", healthCls[today?.status ?? "up"])} />
          {name}
          <span className="sr-only">: {healthLabel[today?.status ?? "up"]} today</span>
        </h3>
        <span className="text-sm tabular-nums text-fg-muted min-w-0 wrap-anywhere">{pct}% uptime</span>
      </div>
      <div
        role="img"
        tabIndex={0}
        aria-label={`${name}, last ${days.length} days: ${pct}% uptime. ${worst === "up" ? "No problems." : `${plural(days.filter((d) => d.status === "down").length, "outage")}, ${plural(days.filter((d) => d.status === "degraded").length, "slow day")}.`} Use the arrow keys to read each day.`}
        onKeyDown={(e) => {
          const n = days.length;
          if (e.key === "ArrowRight") setActive((x) => Math.min(n - 1, (x ?? n - 1) + (x === null ? 0 : 1)));
          else if (e.key === "ArrowLeft") setActive((x) => Math.max(0, (x ?? n - 1) - 1));
          else if (e.key === "Home") setActive(0);
          else if (e.key === "End") setActive(n - 1);
          else if (e.key === "Escape") setActive(null);
          else return;
          e.preventDefault();
        }}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className="flex h-9 items-end gap-[2px] rounded-[6px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {days.map((d, i) => (
          <span
            key={i}
            onPointerEnter={() => setActive(i)}
            className={cn(
              "flex-1 rounded-[2px] transition-opacity",
              healthCls[d.status],
              d.status === "up" || d.status === "none" ? "h-full" : "h-3/4",
              active !== null && active !== i && "opacity-40",
            )}
          />
        ))}
      </div>
      <div className="flex justify-between text-xs text-fg-muted" aria-hidden="true">
        <span>{days.length} days ago</span>
        <span>Today</span>
      </div>
      <p role="status" className="m-0 min-h-5 text-sm">
        {a ? (
          <>
            <strong>{date.format(a.date)}</strong>: {healthLabel[a.status]}
            {a.minutesDown ? `, ${a.minutesDown} min` : ""}
            {a.note ? ` — ${a.note}` : ""}
          </>
        ) : null}
      </p>
    </section>
  );
};

/* ==========================================================================
   IncidentTimeline — what went wrong and the updates since
   ========================================================================== */

export type IncidentStage = "investigating" | "identified" | "monitoring" | "resolved";
export interface IncidentUpdate {
  at: Date;
  stage: IncidentStage;
  text: string;
}
export interface Incident {
  id: string;
  title: string;
  impact: "minor" | "major" | "critical";
  updates: IncidentUpdate[];
}

const stageLabel: Record<IncidentStage, string> = { investigating: "Investigating", identified: "Found the cause", monitoring: "Fixed, watching", resolved: "Resolved" };
const impactCls = { minor: "border-accent bg-accent/20", major: "border-chart-1 bg-chart-1/10", critical: "border-danger bg-danger/10" };

export interface IncidentTimelineProps extends ComponentProps<"section"> {
  incidents: Incident[];
  title?: string;
  locale?: string;
}

/** IncidentTimeline — each incident with its updates, newest first. */
export const IncidentTimeline = ({ incidents, title = "Incidents", locale: localeProp, className, ...props }: IncidentTimelineProps) => {
  const locale = useLocale(localeProp);
  const when = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const id = useId();
  return (
    <section aria-labelledby={id} data-slot="incident-timeline" className={cn("flex flex-col gap-4", className)} {...props}>
      <h3 id={id} className="m-0 font-display text-xl font-extrabold">{title}</h3>
      {incidents.length ? (
        <ol className="m-0 flex list-none flex-col gap-4 p-0">
          {incidents.map((inc) => {
            const latest = [...inc.updates].sort((a, b) => b.at.getTime() - a.at.getTime());
            const done = latest[0]?.stage === "resolved";
            return (
              <li key={inc.id} className={cn("rounded-[calc(16px*var(--yay-radius-scale,1))] border-2 border-s-[6px] p-4", done ? "border-line bg-surface" : impactCls[inc.impact])}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="m-0 font-semibold">{inc.title}</h4>
                  <span className="text-xs font-bold uppercase tracking-[0.06em] text-fg-muted min-w-0 wrap-anywhere">{done ? "Resolved" : `${inc.impact} impact`}</span>
                </div>
                <ol className="m-0 mt-3 flex list-none flex-col gap-3 border-s-2 border-dashed border-line p-0 ps-4">
                  {latest.map((u, i) => (
                    <li key={i} className="relative">
                      <span aria-hidden="true" className={cn("absolute -start-[1.4rem] top-1.5 size-2.5 rounded-full border-2 border-surface", u.stage === "resolved" ? "bg-success" : i === 0 ? "bg-primary" : "bg-line")} />
                      <p className="m-0 text-sm"><strong>{stageLabel[u.stage]}</strong> — {u.text}</p>
                      <p className="m-0 text-xs text-fg-muted"><time dateTime={u.at.toISOString()} suppressHydrationWarning>{when.format(u.at)}</time></p>
                    </li>
                  ))}
                </ol>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="m-0 text-fg-muted">No incidents. Everything has been running smoothly.</p>
      )}
    </section>
  );
};
