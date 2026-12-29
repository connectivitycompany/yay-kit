"use client";

import { useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useLocale } from "./i18n";

/**
 * Countdown — a live timer to a moment, in big sticker digits.
 * Screen readers get a calm summary once a minute (and at the end), not a
 * noisy announcement every second. Unit names come from the locale.
 */

type Unit = "days" | "hours" | "minutes" | "seconds";

export interface CountdownProps extends Omit<ComponentProps<"div">, "children"> {
  to: Date | string | number;
  units?: Unit[];
  onComplete?: () => void;
  /** Shown once the time is up. */
  completed?: ReactNode;
  locale?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
}

const MS: Record<Unit, number> = { days: 86_400_000, hours: 3_600_000, minutes: 60_000, seconds: 1000 };

const split = (ms: number, units: Unit[]) => {
  let rest = Math.max(0, ms);
  const out = {} as Record<Unit, number>;
  for (const u of units) {
    out[u] = Math.floor(rest / MS[u]);
    rest -= out[u] * MS[u];
  }
  return out;
};

const sizes = {
  sm: { box: "min-w-10 px-1.5 py-1 text-xl", gap: "gap-1.5" },
  md: { box: "min-w-14 px-2 py-1.5 text-3xl", gap: "gap-2.5" },
  lg: { box: "min-w-20 px-3 py-2 text-5xl", gap: "gap-3" },
};
const tints = ["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success", "bg-surface text-fg"];

export const Countdown = ({
  to,
  units = ["days", "hours", "minutes", "seconds"],
  onComplete,
  completed,
  locale: localeProp,
  size = "md",
  label = "Time left",
  className,
  ...props
}: CountdownProps) => {
  const locale = useLocale(localeProp);
  const target = useMemo(() => new Date(to).getTime(), [to]);
  // null until mounted, so server and first client render match
  const [now, setNow] = useState<number | null>(null);
  const done = now !== null && now >= target;
  const doneRef = useRef(false);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (done && !doneRef.current) {
      doneRef.current = true;
      onComplete?.();
    }
    if (!done) doneRef.current = false;
  }, [done, onComplete]);

  const left = now === null ? null : split(target - now, units);
  const unitName = (u: Unit, n: number, display: "long" | "narrow" = "long") => {
    try {
      const singular = u.slice(0, -1) as "day";
      return new Intl.NumberFormat(locale, { style: "unit", unit: singular, unitDisplay: display }).formatToParts(n).filter((p) => p.type === "unit").map((p) => p.value).join("").trim();
    } catch {
      return u;
    }
  };
  const num = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });

  // a summary that only changes once a minute
  const summaryUnits = units.filter((u) => u !== "seconds");
  const summary =
    left === null
      ? ""
      : done
        ? ""
        : new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(
            (summaryUnits.length ? summaryUnits : units).map((u) =>
              new Intl.NumberFormat(locale, { style: "unit", unit: u.slice(0, -1), unitDisplay: "long" }).format(left[u]),
            ),
          );

  if (done && completed) {
    return (
      <div data-slot="countdown" role="status" className={className} {...props}>
        {completed}
      </div>
    );
  }

  return (
    <div data-slot="countdown" role="timer" aria-label={label} className={cn("inline-flex flex-col gap-1", className)} {...props}>
      <div aria-hidden="true" className={cn("flex flex-wrap items-start", sizes[size].gap)}>
        {units.map((u, i) => (
          <div key={u} className="flex flex-col items-center gap-1.5">
            <span
              className={cn(
                "grid place-items-center rounded-[14px] border-[4px] border-edge font-display font-extrabold tabular-nums leading-none shadow-sticker",
                i % 2 ? "rotate-2" : "-rotate-2",
                "motion-reduce:rotate-0",
                sizes[size].box,
                tints[i % tints.length],
              )}
            >
              {left ? num.format(left[u]) : "––"}
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-muted">{left ? unitName(u, left[u]) : "\u00a0"}</span>
          </div>
        ))}
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {done ? "Time's up" : summary}
      </p>
    </div>
  );
};
