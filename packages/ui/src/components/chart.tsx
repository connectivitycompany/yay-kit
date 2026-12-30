"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { useLocale } from "./i18n";
import { ticks as roundSteps } from "./charts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

/**
 * Chart — bar, line and area charts in SVG, no dependency.
 *
 * Built to the data-viz rules: one y-axis; series colours in a fixed,
 * colour-blind-validated order (--yay-chart-1…5, light AND dark steps);
 * thin marks (2px lines, 4px rounded bar tops anchored to the baseline, 2px
 * gaps); a recessive dashed grid; a legend for 2+ series plus direct labels on
 * lines; a crosshair tooltip on hover AND keyboard (focus the chart, use ← →);
 * and a real data table — hidden for screen readers, or shown with a toggle.
 */

export interface ChartSeries {
  key: string;
  label: string;
}

export interface ChartProps extends Omit<ComponentProps<"figure">, "title"> {
  type?: "bar" | "line" | "area";
  data: Record<string, string | number>[];
  /** Field used for the x-axis labels. */
  xKey: string;
  /** Up to 5 series. More than that should become "Other" or small multiples. */
  series: ChartSeries[];
  /** Required: what the chart shows. Used as the figure's name. */
  title: string;
  description?: ReactNode;
  height?: number;
  valueFormat?: Intl.NumberFormatOptions;
  locale?: string;
  /** Show the "Show data" table toggle. */
  showTableToggle?: boolean;
  /** Bar charts only: stack the series on top of each other instead of side by side. */
  stacked?: boolean;
}

const MAX_SERIES = 5;
const PAD = { top: 16, right: 16, bottom: 30, left: 48 };

const niceMax = (v: number) => {
  if (v <= 0) return 1;
  const exp = Math.floor(Math.log10(v));
  const base = 10 ** exp;
  const f = v / base;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * base;
};

export const Chart = ({
  type = "bar",
  data,
  xKey,
  series: seriesProp,
  title,
  description,
  height = 280,
  valueFormat,
  locale: localeProp,
  showTableToggle = true,
  stacked = false,
  className,
  ...props
}: ChartProps) => {
  const series = seriesProp.slice(0, MAX_SERIES);
  const locale = useLocale(localeProp);
  const fmt = useMemo(() => new Intl.NumberFormat(locale, valueFormat), [locale, valueFormat]);
  const axisFmt = useMemo(() => new Intl.NumberFormat(locale, { ...valueFormat, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 2 }), [locale, valueFormat]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<number | null>(null);
  const [tableOpen, setTableOpen] = useState(false);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(240, Math.round(e!.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const color = (i: number) => `var(--yay-chart-${i + 1})`;
  const val = (row: Record<string, string | number>, k: string) => Number(row[k] ?? 0);
  const max = niceMax(
    Math.max(0, ...(stacked && type === "bar" ? data.map((r) => series.reduce((n, s) => n + val(r, s.key), 0)) : data.flatMap((r) => series.map((s) => val(r, s.key))))),
  );
  const lowest = Math.min(0, ...data.flatMap((r) => series.map((s) => val(r, s.key))));
  // with numbers below zero the lines are round steps on both sides of it
  const ticks = lowest < 0 && !stacked ? roundSteps(lowest, Math.max(0, ...data.flatMap((r) => series.map((s) => val(r, s.key))))) : [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const floor = ticks[0]!, ceiling = ticks[ticks.length - 1]!;

  const iw = width - PAD.left - PAD.right;
  const ih = height - PAD.top - PAD.bottom;
  const band = data.length ? iw / data.length : iw;
  const y = (v: number) => PAD.top + ih - ((v - floor) / (ceiling - floor)) * ih;
  const xCenter = (i: number) => PAD.left + band * i + band / 2;
  const showDirectLabels = type !== "bar" && series.length >= 2 && series.length <= 4;
  const rightPad = showDirectLabels ? 64 : 0;
  const plotRight = width - PAD.right - rightPad;
  const bandL = data.length ? (plotRight - PAD.left) / data.length : 1;
  const xc = (i: number) => PAD.left + bandL * i + bandL / 2;

  // bars: grouped, 2px gap between neighbours, rounded 4px top, square base
  const barPath = (x: number, w: number, v: number) => {
    const top = y(v);
    const base = y(0);
    const r = Math.min(4, w / 2, Math.abs(base - top)) * (v < 0 ? -1 : 1);
    if (Math.abs(base - top) < 0.5) return "";
    return `M${x},${base} V${top + r} Q${x},${top} ${x + Math.abs(r)},${top} H${x + w - Math.abs(r)} Q${x + w},${top} ${x + w},${top + r} V${base} Z`;
  };

  const linePath = (k: string) => data.map((r, i) => `${i ? "L" : "M"}${xc(i)},${y(val(r, k))}`).join(" ");
  const areaPath = (k: string) => `${linePath(k)} L${xc(data.length - 1)},${y(0)} L${xc(0)},${y(0)} Z`;

  const handleKey = (e: ReactKeyboardEvent) => {
    if (!data.length) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwd) setActive((a) => (a === null ? 0 : Math.min(data.length - 1, a + 1)));
    else if (e.key === back) setActive((a) => (a === null ? data.length - 1 : Math.max(0, a - 1)));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(data.length - 1);
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };

  const activeRow = active !== null ? data[active] : undefined;
  const tipLeft = active !== null ? (type === "bar" ? xCenter(active) : xc(active)) : 0;

  const table = (
    <Table aria-label={`${title} — data`} containerClassName="shadow-none">
      <TableHeader>
        <TableRow>
          <TableHead>{xKey}</TableHead>
          {series.map((s) => <TableHead key={s.key} className="text-end">{s.label}</TableHead>)}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((r, i) => (
          <TableRow key={i}>
            <TableCell className="font-semibold">{String(r[xKey])}</TableCell>
            {series.map((s) => <TableCell key={s.key} className="text-end tabular-nums" suppressHydrationWarning>{fmt.format(val(r, s.key))}</TableCell>)}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <figure
      data-slot="chart"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      className={cn("m-0 flex w-full flex-col gap-3", className)}
      {...props}
    >
      <figcaption className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <span className="flex flex-col gap-0.5">
          <span id={titleId} className="font-display text-lg font-extrabold leading-tight">{title}</span>
          {description ? <span id={descId} className="text-sm text-fg-muted">{description}</span> : null}
        </span>
        {series.length >= 2 ? (
          <ul aria-label="Legend" className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {series.map((s, i) => (
              <li key={s.key} className="flex items-center gap-1.5 text-sm text-fg-muted">
                <span aria-hidden="true" className={cn("shrink-0", type === "bar" ? "size-3 rounded-[3px]" : "h-[3px] w-4 rounded-pill")} style={{ background: color(i) }} />
                {s.label}
              </li>
            ))}
          </ul>
        ) : null}
      </figcaption>

      <div ref={wrapRef} className="relative w-full">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`${title}. ${tableOpen ? "" : "Full data in the table below."}`}
          tabIndex={0}
          onKeyDown={handleKey}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
          className="block max-w-full overflow-visible rounded-[12px] outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus"
        >
          {/* grid + y-axis: recessive, dashed */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={plotRight} y1={y(t)} y2={y(t)} className={t === 0 ? "stroke-fg-muted/50" : "stroke-line"} strokeWidth={t === 0 ? 1.5 : 1} strokeDasharray={t === 0 ? undefined : "4 4"} />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-fg-muted text-[11px] tabular-nums" suppressHydrationWarning>
                {axisFmt.format(t)}
              </text>
            </g>
          ))}
          {/* x labels (thinned when crowded) */}
          {data.map((r, i) => {
            const every = Math.ceil(data.length / Math.max(1, Math.floor((plotRight - PAD.left) / 56)));
            if (i % every !== 0 && i !== data.length - 1) return null;
            return (
              <text key={i} x={type === "bar" ? xCenter(i) : xc(i)} y={height - 8} textAnchor="middle" className="fill-fg-muted text-[11px]">
                {String(r[xKey])}
              </text>
            );
          })}

          {type === "bar" && stacked
            ? data.map((r, i) => {
                const w = Math.min(band * 0.5, 34);
                const x0 = xCenter(i) - w / 2;
                let cum = 0;
                return (
                  <g key={i} opacity={active === null || active === i ? 1 : 0.45} className="transition-opacity duration-300">
                    {series.map((s, si) => {
                      const v = val(r, s.key);
                      const yTop = y(cum + v);
                      const yBot = y(cum);
                      cum += v;
                      const h = Math.max(0, yBot - yTop - (si ? 2 : 0)); // 2px surface gap between segments
                      const last = si === series.length - 1;
                      return <rect key={s.key} x={x0} y={yTop} width={w} height={h} rx={last ? 4 : 0} fill={color(si)} />;
                    })}
                  </g>
                );
              })
            : type === "bar"
            ? data.map((r, i) => {
                const groupW = Math.min(band * 0.72, 22 * series.length + 2 * (series.length - 1));
                const w = (groupW - 2 * (series.length - 1)) / series.length;
                const x0 = xCenter(i) - groupW / 2;
                return (
                  <g key={i} opacity={active === null || active === i ? 1 : 0.45} className="transition-opacity duration-300">
                    {series.map((s, si) => (
                      <path key={s.key} d={barPath(x0 + si * (w + 2), w, val(r, s.key))} fill={color(si)} />
                    ))}
                  </g>
                );
              })
            : series.map((s, si) => (
                <g key={s.key}>
                  {type === "area" ? <path d={areaPath(s.key)} fill={color(si)} opacity={0.14} /> : null}
                  <path d={linePath(s.key)} fill="none" stroke={color(si)} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                  {showDirectLabels && data.length ? (
                    <text x={xc(data.length - 1) + 10} y={y(val(data[data.length - 1]!, s.key))} dy="0.32em" className="fill-fg-muted text-[11px] font-semibold">
                      {s.label}
                    </text>
                  ) : null}
                </g>
              ))}

          {/* crosshair + markers for the active point */}
          {active !== null && type !== "bar" ? (
            <g pointerEvents="none">
              <line x1={xc(active)} x2={xc(active)} y1={PAD.top} y2={PAD.top + ih} className="stroke-fg-muted/60" strokeDasharray="3 3" />
              {series.map((s, si) => (
                <circle key={s.key} cx={xc(active)} cy={y(val(data[active]!, s.key))} r={5} fill={color(si)} className="stroke-surface" strokeWidth={2} />
              ))}
            </g>
          ) : null}

          {/* hit targets: full-height bands, bigger than the marks */}
          {data.map((_, i) => {
            const bw = type === "bar" ? band : bandL;
            const x = type === "bar" ? PAD.left + band * i : xc(i) - bandL / 2;
            return <rect key={i} x={x} y={PAD.top} width={bw} height={ih} fill="transparent" onPointerEnter={() => setActive(i)} />;
          })}
        </svg>

        {activeRow ? (
          <div
            role="status"
            className="yay-popup pointer-events-none absolute top-1 z-10 min-w-36 -translate-x-1/2 rounded-[12px] border-2 border-edge bg-surface p-2.5 text-sm shadow-sticker-lift"
            style={{ left: Math.min(Math.max(tipLeft, 80), width - 80) }}
          >
            <p className="mb-1 font-display font-extrabold">{String(activeRow[xKey])}</p>
            <ul className="flex flex-col gap-0.5">
              {series.map((s, si) => (
                <li key={s.key} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-1.5 text-fg-muted">
                    <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: color(si) }} />
                    {s.label}
                  </span>
                  <span className="font-semibold tabular-nums text-fg">{fmt.format(val(activeRow, s.key))}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {showTableToggle ? (
        <details className="group/tbl" onToggle={(e) => setTableOpen((e.currentTarget as HTMLDetailsElement).open)}>
          <summary className="w-fit cursor-pointer list-none rounded-[8px] font-display text-sm font-bold text-fg-muted underline decoration-dashed underline-offset-4 outline-none hover:text-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus [&::-webkit-details-marker]:hidden">
            {tableOpen ? "Hide data" : "Show data as a table"}
          </summary>
          <div className="mt-3">{table}</div>
        </details>
      ) : (
        <div className="sr-only">{table}</div>
      )}
    </figure>
  );
};
