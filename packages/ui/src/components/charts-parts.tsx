"use client";

import { useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { ChartFrame, color, focusSvg, useActive, useFmt } from "./charts";

/** Pie, Bar list and Bar segment: three plain ways to show parts and ranks. Same rules as the other charts. */

interface Part {
  label: string;
  value: number;
}

interface PartsProps extends Omit<ComponentProps<"figure">, "title"> {
  data: Part[];
  title: string;
  description?: ReactNode;
  valueFormat?: Intl.NumberFormatOptions;
  locale?: string;
  /** What the rest is called when there are more than five parts. */
  otherLabel?: string;
  showTableToggle?: boolean;
}

/** Largest first. Past five parts the colours run out, so the small ones share one. */
const useParts = (raw: Part[], otherLabel: string) =>
  useMemo(() => {
    const sorted = raw.filter((d) => d.value > 0).sort((a, b) => b.value - a.value);
    if (sorted.length <= 5) return sorted;
    return [...sorted.slice(0, 4), { label: otherLabel, value: sorted.slice(4).reduce((n, d) => n + d.value, 0) }];
  }, [raw, otherLabel]);

const sum = (parts: Part[]) => parts.reduce((n, d) => n + d.value, 0);

/* ---- PieChart ---------------------------------------------------------------- */

export interface PieChartProps extends PartsProps {
  size?: number;
}

/** PieChart: a few parts of one whole. For more than three close ones, a bar list is easier to compare. */
export const PieChart = ({ data: raw, title, description, valueFormat, locale, otherLabel = "Other", size = 220, showTableToggle, ...props }: PieChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const pct = useFmt(locale, { style: "percent", maximumFractionDigits: 1 });
  const data = useParts(raw, otherLabel);
  const total = sum(data);
  const { active, setActive, svgProps } = useActive(data.length);
  const c = size / 2;
  const r = c - 4;
  const point = (angle: number) => `${(c + r * Math.sin(angle)).toFixed(2)},${(c - r * Math.cos(angle)).toFixed(2)}`;
  const starts = data.map((_, i) => (sum(data.slice(0, i)) / total) * Math.PI * 2);
  const act = active === null ? null : data[active];
  return (
    <ChartFrame
      slot="pie-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      legend={data.map((d, i) => ({ label: d.label, color: color(i), value: pct.format(d.value / total) }))}
      table={{ head: ["Part", "Value", "Share"], rows: data.map((d) => [d.label, fmt.format(d.value), pct.format(d.value / total)]) }}
      readout={act ? <span className="flex flex-col"><span className="text-fg-muted">{act.label}</span><span className="font-display font-extrabold tabular-nums">{fmt.format(act.value)}</span></span> : null}
      {...props}
    >
      <svg role="img" aria-label={`${title}. ${data.map((d) => `${d.label} ${pct.format(d.value / total)}`).join(", ")}.`} viewBox={`0 0 ${size} ${size}`} width={size} height={size} className={cn(focusSvg, "mx-auto h-auto")} {...svgProps}>
        {data.length ? null : <circle cx={c} cy={c} r={r} className="fill-sunken" />}
        {data.map((d, i) => {
          const look = { fill: color(i), opacity: active === null || active === i ? 1 : 0.4, onPointerEnter: () => setActive(i), style: { transition: "opacity 300ms" } };
          if (data.length === 1) return <circle key={d.label} cx={c} cy={c} r={r} {...look} />;
          const from = starts[i]!;
          const to = starts[i + 1] ?? Math.PI * 2;
          return <path key={d.label} d={`M${c},${c} L${point(from)} A${r},${r} 0 ${to - from > Math.PI ? 1 : 0} 1 ${point(to)} Z`} strokeWidth="2" strokeLinejoin="round" stroke="var(--yay-color-surface)" {...look} />;
        })}
      </svg>
    </ChartFrame>
  );
};

/* ---- BarSegment -------------------------------------------------------------- */

export interface BarSegmentProps extends PartsProps {
  /** The full length, when the parts don't fill it: 100 GB of storage, 40 hours in a week. */
  max?: number;
  /** What the empty part is called. */
  restLabel?: string;
}

/** BarSegment: one bar cut into parts, such as what fills up a disk. */
export const BarSegment = ({ data: raw, title, description, valueFormat, locale, otherLabel = "Other", max, restLabel = "Free", showTableToggle, ...props }: BarSegmentProps) => {
  const fmt = useFmt(locale, valueFormat);
  const pct = useFmt(locale, { style: "percent", maximumFractionDigits: 1 });
  const data = useParts(raw, otherLabel);
  const used = sum(data);
  const total = Math.max(max ?? 0, used) || 1;
  const rest = total - used;
  const { active, setActive, svgProps } = useActive(data.length);
  const act = active === null ? null : data[active];
  const free = max !== undefined && rest > 0 ? [{ label: restLabel, value: rest }] : [];
  return (
    <ChartFrame
      slot="bar-segment"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      legend={[...data.map((d, i) => ({ label: d.label, color: color(i), value: fmt.format(d.value) })), ...free.map((d) => ({ label: d.label, color: "var(--yay-color-line)", value: fmt.format(d.value) }))]}
      table={{ head: ["Part", "Value", "Share"], rows: [...data, ...free].map((d) => [d.label, fmt.format(d.value), pct.format(d.value / total)]) }}
      {...props}
    >
      <div className="flex flex-col gap-1.5">
        <div role="img" aria-label={`${title}. ${[...data, ...free].map((d) => `${d.label} ${fmt.format(d.value)}`).join(", ")}.`} className={cn(focusSvg, "h-7 w-full")} {...svgProps}>
          <div className="flex size-full gap-0.5 overflow-hidden rounded-[8px]">
            {data.map((d, i) => (
              <span key={d.label} onPointerEnter={() => setActive(i)} className="h-full min-w-1 transition-opacity duration-300" style={{ flex: `${d.value} 1 0%`, background: color(i), opacity: active === null || active === i ? 1 : 0.4 }} />
            ))}
            {free.map((d) => <span key={d.label} className="h-full bg-line" style={{ flex: `${d.value} 1 0%` }} />)}
          </div>
        </div>
        <p role="status" className="m-0 min-h-5 text-sm text-fg-muted">
          {act ? <><b className="text-fg">{act.label}</b> {pct.format(act.value / total)}</> : null}
        </p>
      </div>
    </ChartFrame>
  );
};

/* ---- BarList ----------------------------------------------------------------- */

export interface BarListItem extends Part {
  /** Makes the name a link. */
  href?: string;
  icon?: ReactNode;
}

export interface BarListProps extends Omit<ComponentProps<"figure">, "title"> {
  data: BarListItem[];
  title: string;
  description?: ReactNode;
  /** What the numbers count, at the top of their column. */
  valueLabel?: string;
  valueFormat?: Intl.NumberFormatOptions;
  locale?: string;
  /** Show this many, with a button for the others. */
  limit?: number;
  /** Largest first (the default), or in the order you give them. */
  sort?: boolean;
  moreLabel?: (hidden: number) => string;
  lessLabel?: string;
}

/** BarList: names with a bar behind each, longest at the top. Top pages, countries, best sellers. */
export const BarList = ({ data, title, description, valueLabel, valueFormat, locale, limit, sort = true, moreLabel = (n) => `Show ${n} more`, lessLabel = "Show less", className, ...props }: BarListProps) => {
  const fmt = useFmt(locale, valueFormat);
  const [all, setAll] = useState(false);
  const items = useMemo(() => (sort ? [...data].sort((a, b) => b.value - a.value) : data), [data, sort]);
  const top = Math.max(...items.map((d) => d.value), 0) || 1;
  const hidden = limit === undefined ? 0 : Math.max(0, items.length - limit);
  const shown = all || !hidden ? items : items.slice(0, limit);
  return (
    <figure data-slot="bar-list" aria-label={title} className={cn("m-0 flex w-full flex-col gap-3", className)} {...props}>
      <figcaption className="flex items-end justify-between gap-4">
        <span className="flex flex-col gap-0.5">
          <span className="font-display text-lg font-extrabold">{title}</span>
          {description ? <span className="text-sm text-fg-muted">{description}</span> : null}
        </span>
        {valueLabel ? <span className="shrink-0 text-sm text-fg-muted max-w-full wrap-anywhere">{valueLabel}</span> : null}
      </figcaption>
      <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
        {shown.map(({ label, value, href, icon }, i) => (
          <li key={`${label}-${i}`} className="flex flex-wrap items-center gap-x-4">
            <span className="relative flex min-h-9 min-w-0 flex-1 basis-24 items-center">
              <span
                aria-hidden="true"
                className="absolute inset-y-0 start-0 rounded-[8px] transition-[width] duration-300 motion-reduce:transition-none"
                style={{ width: `${Math.max(0, value / top) * 100}%`, background: "color-mix(in oklab, var(--yay-chart-1) 22%, transparent)" }}
              />
              <span className="relative flex min-w-0 items-center gap-2 px-3 py-1.5">
                {icon ? <span aria-hidden="true" className="shrink-0 [&_svg]:size-4">{icon}</span> : null}
                {href ? (
                  <a href={href} className="truncate rounded-[4px] font-semibold text-fg underline decoration-transparent underline-offset-2 outline-none transition-colors duration-300 hover:decoration-current focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
                    {label}
                  </a>
                ) : <span className="truncate font-semibold">{label}</span>}
              </span>
            </span>
            <span suppressHydrationWarning className="max-w-full shrink-0 wrap-anywhere font-semibold tabular-nums">{fmt.format(value)}</span>
          </li>
        ))}
      </ol>
      {hidden ? (
        <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="w-fit cursor-pointer rounded-[8px] font-display text-sm font-bold text-fg-muted underline decoration-dashed underline-offset-4 outline-none transition-colors duration-300 hover:text-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus min-w-0 wrap-anywhere">
          {all ? lessLabel : moreLabel(hidden)}
        </button>
      ) : null}
    </figure>
  );
};
