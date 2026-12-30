"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { useLocale } from "./i18n";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

/**
 * More chart types — Donut, Radial rings, Gauge, Funnel, Sankey, Sparkline.
 * Same rules as <Chart>: the colour-blind-checked palette (--yay-chart-1…5) in a
 * fixed order, a 2px surface gap between touching marks, a legend whenever
 * colour carries identity, keyboard reading (focus the chart, arrows move,
 * Escape clears) with a polite readout, and a real data table.
 */

export const color = (i: number) => (i < 5 ? `var(--yay-chart-${i + 1})` : "var(--yay-color-fg-muted)");
export const focusSvg = "block max-w-full overflow-visible rounded-[12px] outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus";

export const useFmt = (locale: string | undefined, opts?: Intl.NumberFormatOptions) => {
  const l = useLocale(locale);
  return useMemo(() => new Intl.NumberFormat(l, opts), [l, opts]);
};

/** Round steps that cover the data, e.g. 0, 20, 40, 60. */
export const ticks = (min: number, max: number, want = 5) => {
  if (min === max) {
    min -= Math.abs(min) * 0.1 || 1;
    max += Math.abs(max) * 0.1 || 1;
  }
  const raw = (max - min) / want, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  const out: number[] = [];
  for (let i = Math.floor(min / step); i <= Math.ceil(max / step - 1e-9); i++) out.push(Number((i * step).toPrecision(12)));
  return out;
};

/** What every chart takes. */
export interface ChartBase extends Omit<ComponentProps<"figure">, "title"> {
  /** Names the chart, on screen and for screen readers. */
  title: string;
  description?: ReactNode;
  valueFormat?: Intl.NumberFormatOptions;
  locale?: string;
  showTableToggle?: boolean;
}

/** A lighter step of a colour that also works on a dark page. */
export const tint = (c: string, percent: number, on = "var(--yay-color-surface)") => `color-mix(in oklab, ${c} ${Math.round(percent)}%, ${on})`;

/** The numbers beside the grid: 25K instead of 25,000, unless shortening makes two of them look the same. */
export const axisTexts = (grid: number[], locale: string, valueFormat?: Intl.NumberFormatOptions) => {
  const write = (more?: Intl.NumberFormatOptions) => grid.map((t) => new Intl.NumberFormat(locale, { ...valueFormat, ...more }).format(t));
  const all = [...(Math.max(...grid.map(Math.abs)) >= 10000 ? [write({ notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 2 })] : []), write({ minimumFractionDigits: 0 }), write({ minimumFractionDigits: 0, maximumFractionDigits: 4 })];
  return all.find((texts) => new Set(texts).size === grid.length) ?? all[all.length - 1]!;
};

/** Cuts a label that's wider than its place. The whole name stays in the tooltip and the table. */
export const cut = (text: string, px: number) => {
  const fits = Math.floor(px / 7);
  return text.length <= fits ? text : `${text.slice(0, Math.max(1, fits - 1)).trimEnd()}…`;
};

/** How wide a column of labels gets. */
export const labelWidth = (labels: string[], most: number) => Math.min(most, Math.max(0, ...labels.map((l) => l.length)) * 7.4 + 14);

/** Keyboard + pointer "which item is active" for item charts. */
export const useActive = (n: number) => {
  const [active, setActive] = useState<number | null>(null);
  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (!n) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = ["ArrowDown", rtl ? "ArrowLeft" : "ArrowRight"];
    const prev = ["ArrowUp", rtl ? "ArrowRight" : "ArrowLeft"];
    if (next.includes(e.key)) setActive((a) => (a === null ? 0 : Math.min(n - 1, a + 1)));
    else if (prev.includes(e.key)) setActive((a) => (a === null ? n - 1 : Math.max(0, a - 1)));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(n - 1);
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };
  return { active, setActive, svgProps: { tabIndex: 0, onKeyDown, onBlur: () => setActive(null), onPointerLeave: (e: ReactPointerEvent) => e.pointerType !== "touch" && setActive(null) } };
};

export const useWidth = (initial = 480) => {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(200, Math.round(e!.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, w };
};

/* ---- shared frame ------------------------------------------------------------ */

interface FrameProps extends Omit<ComponentProps<"figure">, "title"> {
  title: string;
  description?: ReactNode;
  legend?: { label: string; color: string; value?: string; look?: "line" | "dashed" | "ring" | "dot" }[];
  table: { head: string[]; rows: (string | number)[][] };
  readout?: ReactNode;
  /** Where the readout points, in pixels from the top left. Without it, it stays in the corner. */
  at?: { x: number; y: number };
  /** For a readout with a name and a number on each row. */
  roomy?: boolean;
  showTableToggle?: boolean;
  slot: string;
}

export const ChartFrame = ({ title, description, legend, table, readout, at, roomy, showTableToggle = true, slot, className, children, ...props }: FrameProps) => {
  const id = useId();
  const [open, setOpen] = useState(false);
  const tbl = (
    <Table aria-label={`${title} — data`} containerClassName="shadow-none">
      <TableHeader>
        <TableRow>{table.head.map((h, i) => <TableHead key={h} className={i ? "text-end" : undefined}>{h}</TableHead>)}</TableRow>
      </TableHeader>
      <TableBody>
        {table.rows.map((r, ri) => (
          <TableRow key={ri}>{r.map((c, ci) => <TableCell key={ci} suppressHydrationWarning className={ci ? "text-end tabular-nums" : "font-semibold"}>{c}</TableCell>)}</TableRow>
        ))}
      </TableBody>
    </Table>
  );
  return (
    <figure data-slot={slot} aria-labelledby={`${id}-t`} className={cn("m-0 flex w-full flex-col gap-3", className)} {...props}>
      <figcaption className="flex flex-col gap-0.5">
        <span id={`${id}-t`} className="font-display text-lg font-extrabold">{title}</span>
        {description ? <span className="text-sm text-fg-muted">{description}</span> : null}
      </figcaption>
      <div className="relative">
        {children}
        <div role="status" aria-live="polite" style={at ? { left: roomy ? `clamp(7rem, ${at.x}px, 100% - 7rem)` : `clamp(5.5rem, ${at.x}px, 100% - 5.5rem)`, top: at.y } : undefined} className={cn("pointer-events-none absolute z-10 yay-popup w-max", roomy ? "max-w-56" : "max-w-44", at ? cn("-translate-x-1/2", at.y < 84 ? "translate-y-3.5" : "-translate-y-[calc(100%+14px)]") : "end-0 top-0", "rounded-[12px] border-2 border-edge bg-surface px-3 py-2 text-sm shadow-sticker-lift", readout ? "opacity-100 transition-opacity" : "opacity-0")}>
          {readout}
        </div>
      </div>
      {legend?.length ? (
        <ul aria-label="Legend" className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm">
          {legend.map((l) => (
            <li key={l.label} className="flex items-center gap-1.5">
              {l.look === "line" || l.look === "dashed" ? (
                <span aria-hidden="true" className="w-4 border-t-[3px]" style={{ borderColor: l.color, borderStyle: l.look === "line" ? "solid" : "dashed" }} />
              ) : (
                <span aria-hidden="true" className={cn("size-3", l.look === "ring" ? "rounded-full border-2" : l.look === "dot" ? "rounded-full" : "rounded-[3px]")} style={l.look === "ring" ? { borderColor: l.color } : { background: l.color }} />
              )}
              <span className="min-w-0 wrap-anywhere text-fg-muted">{l.label}</span>
              {l.value ? <span suppressHydrationWarning className="font-semibold tabular-nums">{l.value}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {showTableToggle ? (
        <details onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
          <summary className="w-fit cursor-pointer list-none rounded-[8px] font-display text-sm font-bold text-fg-muted underline decoration-dashed underline-offset-4 outline-none hover:text-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus [&::-webkit-details-marker]:hidden">
            {open ? "Hide data" : "Show data as a table"}
          </summary>
          <div className="mt-3">{tbl}</div>
        </details>
      ) : (
        <div className="sr-only">{tbl}</div>
      )}
    </figure>
  );
};

export const Readout = ({ label, value, sub, swatch }: { label: string; value: string; sub?: string; swatch?: string }) => (
  <span className="flex flex-col">
    <span className="flex items-center gap-1.5 text-fg-muted">
      {swatch ? <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: swatch }} /> : null}
      {label}
    </span>
    <span className="font-display font-extrabold tabular-nums">{value}</span>
    {sub ? <span className="text-xs text-fg-muted">{sub}</span> : null}
  </span>
);

const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0!.toFixed(2)},${y0!.toFixed(2)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1!.toFixed(2)},${y1!.toFixed(2)}`;
};

/* ---- DonutChart -------------------------------------------------------------- */

export interface DonutChartProps extends Omit<ComponentProps<"figure">, "title"> {
  data: { label: string; value: number }[];
  title: string;
  description?: ReactNode;
  /** Text under the total in the middle. */
  centerLabel?: string;
  valueFormat?: Intl.NumberFormatOptions;
  locale?: string;
  size?: number;
  showTableToggle?: boolean;
}

/** DonutChart — parts of a whole. More than five slices fold into “Other”. */
export const DonutChart = ({ data: raw, title, description, centerLabel = "Total", valueFormat, locale, size = 220, showTableToggle, ...props }: DonutChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const pct = useFmt(locale, { style: "percent", maximumFractionDigits: 1 });
  const data = useMemo(() => {
    const sorted = [...raw].sort((a, b) => b.value - a.value);
    if (sorted.length <= 5) return sorted;
    return [...sorted.slice(0, 4), { label: "Other", value: sorted.slice(4).reduce((n, d) => n + d.value, 0) }];
  }, [raw]);
  const total = data.reduce((n, d) => n + d.value, 0) || 1;
  const { active, setActive, svgProps } = useActive(data.length);
  const c = size / 2, r = size / 2 - 18, stroke = 28;
  let a = -Math.PI / 2;
  const a11y = `${title}. ${data.map((d) => `${d.label} ${pct.format(d.value / total)}`).join(", ")}.`;
  const act = active !== null ? data[active] : null;
  return (
    <ChartFrame
      slot="donut-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      legend={data.map((d, i) => ({ label: d.label, color: color(i), value: pct.format(d.value / total) }))}
      table={{ head: ["Part", "Value", "Share"], rows: data.map((d) => [d.label, fmt.format(d.value), pct.format(d.value / total)]) }}
      {...props}
    >
      <svg role="img" aria-label={a11y} viewBox={`0 0 ${size} ${size}`} width={size} height={size} className={cn(focusSvg, "mx-auto")} {...svgProps}>
        {data.map((d, i) => {
          const span = (d.value / total) * Math.PI * 2;
          const path = arc(c, c, r, a, a + Math.max(0.001, span - 0.02));
          const mid = a + span / 2;
          a += span;
          const on = active === i;
          return (
            <path
              key={d.label}
              d={path}
              fill="none"
              stroke={color(i)}
              strokeWidth={on ? stroke + 6 : stroke}
              opacity={active === null || on ? 1 : 0.4}
              onPointerEnter={() => setActive(i)}
              style={{ transform: on ? `translate(${Math.cos(mid) * 4}px, ${Math.sin(mid) * 4}px)` : undefined, transition: "transform 150ms, stroke-width 150ms, opacity 150ms" }}
            />
          );
        })}
        <text x={c} y={c - 4} textAnchor="middle" className="fill-fg font-display text-[26px] font-extrabold tabular-nums">
          {act ? pct.format(act.value / total) : fmt.format(total === 1 && !raw.length ? 0 : total)}
        </text>
        <text x={c} y={c + 18} textAnchor="middle" className="fill-fg-muted text-[12px]">
          {act ? act.label : centerLabel}
        </text>
      </svg>
    </ChartFrame>
  );
};

/* ---- RadialRings ------------------------------------------------------------- */

export interface RadialRingsProps extends Omit<ComponentProps<"figure">, "title"> {
  rings: { label: string; value: number; max: number }[];
  title: string;
  description?: ReactNode;
  valueFormat?: Intl.NumberFormatOptions;
  locale?: string;
  size?: number;
  showTableToggle?: boolean;
}

/** RadialRings — progress toward several goals as nested rings (up to 4). */
export const RadialRings = ({ rings: raw, title, description, valueFormat, locale, size = 220, showTableToggle, ...props }: RadialRingsProps) => {
  const rings = raw.slice(0, 4);
  const fmt = useFmt(locale, valueFormat);
  const pct = useFmt(locale, { style: "percent", maximumFractionDigits: 0 });
  const { active, setActive, svgProps } = useActive(rings.length);
  const c = size / 2, sw = 16, gap = 6;
  return (
    <ChartFrame
      slot="radial-rings"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      legend={rings.map((g, i) => ({ label: g.label, color: color(i), value: pct.format(g.value / g.max) }))}
      table={{ head: ["Goal", "Value", "Target", "Done"], rows: rings.map((g) => [g.label, fmt.format(g.value), fmt.format(g.max), pct.format(g.value / g.max)]) }}
      readout={active !== null ? <Readout swatch={color(active)} label={rings[active]!.label} value={`${fmt.format(rings[active]!.value)} / ${fmt.format(rings[active]!.max)}`} sub={pct.format(rings[active]!.value / rings[active]!.max)} /> : null}
      {...props}
    >
      <svg role="img" aria-label={`${title}. ${rings.map((g) => `${g.label} ${pct.format(g.value / g.max)}`).join(", ")}.`} viewBox={`0 0 ${size} ${size}`} width={size} height={size} className={cn(focusSvg, "mx-auto -rotate-90")} {...svgProps}>
        {rings.map((g, i) => {
          const r = c - sw / 2 - i * (sw + gap) - 2;
          const len = 2 * Math.PI * r;
          const p = Math.max(0, Math.min(1, g.value / g.max));
          return (
            <g key={g.label} opacity={active === null || active === i ? 1 : 0.4} onPointerEnter={() => setActive(i)} style={{ transition: "opacity 150ms" }}>
              <circle cx={c} cy={c} r={r} fill="none" strokeWidth={sw} className="stroke-fg/8" />
              <circle cx={c} cy={c} r={r} fill="none" stroke={color(i)} strokeWidth={sw} strokeLinecap="round" strokeDasharray={`${(len * p).toFixed(2)} ${len.toFixed(2)}`} />
            </g>
          );
        })}
      </svg>
    </ChartFrame>
  );
};

/* ---- Gauge ------------------------------------------------------------------- */

export interface GaugeProps extends Omit<ComponentProps<"figure">, "title"> {
  value: number;
  min?: number;
  max?: number;
  title: string;
  description?: ReactNode;
  /** Zone edges, e.g. [60, 85] → low / middle / high. Higher is better unless `lowIsGood`. */
  zones?: [number, number];
  lowIsGood?: boolean;
  zoneLabels?: [string, string, string];
  valueFormat?: Intl.NumberFormatOptions;
  locale?: string;
  size?: number;
}

/** Gauge — a half-circle meter with good / okay / poor zones. The zone is said in words, not only colour. */
export const Gauge = ({ value, min = 0, max = 100, title, description, zones = [50, 80], lowIsGood = false, zoneLabels, valueFormat, locale, size = 240, ...props }: GaugeProps) => {
  const fmt = useFmt(locale, valueFormat);
  const t = (v: number) => (Math.min(max, Math.max(min, v)) - min) / (max - min);
  const c = size / 2, r = c - 18, sw = 18;
  const ang = (p: number) => Math.PI + p * Math.PI;
  const tones = lowIsGood ? ["var(--yay-color-success)", "var(--yay-color-accent)", "var(--yay-color-danger)"] : ["var(--yay-color-danger)", "var(--yay-color-accent)", "var(--yay-color-success)"];
  const names = zoneLabels ?? (lowIsGood ? ["Good", "Okay", "High"] : ["Low", "Okay", "Good"]);
  const zi = value < zones[0] ? 0 : value < zones[1] ? 1 : 2;
  const bounds = [min, zones[0], zones[1], max];
  const needle = ang(t(value));
  return (
    <ChartFrame
      slot="gauge"
      title={title}
      description={description}
      showTableToggle={false}
      legend={names.map((n, i) => ({ label: `${n} (${fmt.format(bounds[i]!)}–${fmt.format(bounds[i + 1]!)})`, color: tones[i]! }))}
      table={{ head: ["Value", "Zone", "Range"], rows: [[fmt.format(value), names[zi]!, `${fmt.format(min)}–${fmt.format(max)}`]] }}
      {...props}
    >
      <svg role="meter" aria-label={title} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${fmt.format(value)} — ${names[zi]}`} viewBox={`0 0 ${size} ${c + 36}`} width={size} height={c + 36} className="mx-auto block max-w-full overflow-visible">
        {[0, 1, 2].map((i) => (
          <path key={i} d={arc(c, c, r, ang(t(bounds[i]!)) + (i ? 0.02 : 0), ang(t(bounds[i + 1]!)) - (i < 2 ? 0.02 : 0))} fill="none" stroke={tones[i]} strokeWidth={sw} strokeLinecap={i === 0 || i === 2 ? "round" : "butt"} opacity={i === zi ? 1 : 0.35} />
        ))}
        <line x1={c} y1={c} x2={(c + Math.cos(needle) * (r - 6)).toFixed(2)} y2={(c + Math.sin(needle) * (r - 6)).toFixed(2)} strokeWidth={5} strokeLinecap="round" className="stroke-fg" style={{ transition: "all 600ms var(--yay-ease-pop)" }} />
        <circle cx={c} cy={c} r={10} className="fill-fg stroke-surface" strokeWidth={4} />
        <text x={c} y={c + 34} textAnchor="middle" className="fill-fg font-display text-[22px] font-extrabold tabular-nums">{fmt.format(value)}</text>
      </svg>
      <p className="m-0 text-center font-display font-extrabold" aria-hidden="true">{names[zi]}</p>
    </ChartFrame>
  );
};

/* ---- FunnelChart ------------------------------------------------------------- */

export interface FunnelChartProps extends Omit<ComponentProps<"figure">, "title"> {
  steps: { label: string; value: number }[];
  title: string;
  description?: ReactNode;
  valueFormat?: Intl.NumberFormatOptions;
  locale?: string;
  showTableToggle?: boolean;
}

/** FunnelChart — how many people make it through each step, with the drop-off between steps. */
export const FunnelChart = ({ steps, title, description, valueFormat, locale, showTableToggle, ...props }: FunnelChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const pct = useFmt(locale, { style: "percent", maximumFractionDigits: 1 });
  const { ref, w } = useWidth(520);
  const { active, setActive, svgProps } = useActive(steps.length);
  const top = steps[0]?.value || 1;
  const rowH = 44, gapH = 22, labelW = Math.min(150, w * 0.34);
  const barW = w - labelW;
  const h = steps.length * rowH + (steps.length - 1) * gapH;
  return (
    <ChartFrame
      slot="funnel-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["Step", "People", "Of first step", "From previous"], rows: steps.map((s, i) => [s.label, fmt.format(s.value), pct.format(s.value / top), i ? pct.format(s.value / steps[i - 1]!.value) : "—"]) }}
      readout={active !== null ? <Readout label={steps[active]!.label} value={fmt.format(steps[active]!.value)} sub={`${pct.format(steps[active]!.value / top)} of ${steps[0]!.label.toLowerCase()}`} /> : null}
      {...props}
    >
      <div ref={ref}>
        <svg role="img" aria-label={`${title}. ${steps.map((s) => `${s.label} ${fmt.format(s.value)}`).join(", then ")}.`} viewBox={`0 0 ${w} ${h}`} width={w} height={h} className={focusSvg} {...svgProps}>
          {steps.map((s, i) => {
            const y = i * (rowH + gapH);
            const bw = Math.max(4, (s.value / top) * barW);
            const x = labelW + (barW - bw) / 2;
            return (
              <g key={s.label} opacity={active === null || active === i ? 1 : 0.45} onPointerEnter={() => setActive(i)} style={{ transition: "opacity 150ms" }}>
                <text x={0} y={y + 17} className="fill-fg text-[13px] font-semibold">{s.label}</text>
                <text x={0} y={y + 35} className="fill-fg-muted text-[12px] font-bold tabular-nums">{fmt.format(s.value)}</text>
                <rect x={x} y={y} width={bw} height={rowH} rx={10} fill={color(0)} />
                {i ? (
                  <text x={labelW + barW / 2} y={y - gapH / 2} dy="0.32em" textAnchor="middle" className="fill-fg-muted text-[11px] font-semibold">
                    ↓ {pct.format(s.value / steps[i - 1]!.value)} continue
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
    </ChartFrame>
  );
};

/* ---- SankeyChart ------------------------------------------------------------- */

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

export interface SankeyChartProps extends Omit<ComponentProps<"figure">, "title"> {
  links: SankeyLink[];
  title: string;
  description?: ReactNode;
  valueFormat?: Intl.NumberFormatOptions;
  locale?: string;
  height?: number;
  showTableToggle?: boolean;
}

/**
 * SankeyChart — where things flow: money from income to spending, visitors
 * from sources to pages. Arrows step through the flows one by one.
 */
export const SankeyChart = ({ links, title, description, valueFormat, locale, height = 320, showTableToggle, ...props }: SankeyChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const { ref, w } = useWidth(640);
  const { active, setActive, svgProps } = useActive(links.length);

  const layout = useMemo(() => {
    const names = [...new Set(links.flatMap((l) => [l.source, l.target]))];
    const depth: Record<string, number> = Object.fromEntries(names.map((n) => [n, 0]));
    for (let k = 0; k < names.length; k++) for (const l of links) depth[l.target] = Math.max(depth[l.target]!, depth[l.source]! + 1);
    const maxD = Math.max(0, ...Object.values(depth));
    const inSum = (n: string) => links.filter((l) => l.target === n).reduce((s, l) => s + l.value, 0);
    const outSum = (n: string) => links.filter((l) => l.source === n).reduce((s, l) => s + l.value, 0);
    const val = (n: string) => Math.max(inSum(n), outSum(n));
    const nodeW = 14, gap = 12, padX = w < 480 ? 76 : 96;
    const cols = Array.from({ length: maxD + 1 }, (_, d) => names.filter((n) => depth[n] === d));
    const ky = Math.min(...cols.map((col) => (height - gap * (col.length - 1)) / Math.max(1, col.reduce((s, n) => s + val(n), 0))));
    const nodes: Record<string, { x: number; y: number; h: number; i: number; d: number }> = {};
    let idx = 0;
    cols.forEach((col, d) => {
      const used = col.reduce((s, n) => s + val(n) * ky, 0) + gap * (col.length - 1);
      let y = (height - used) / 2;
      for (const n of col) {
        const x = maxD ? padX + (d * (w - padX * 2 - nodeW)) / maxD : padX;
        nodes[n] = { x, y, h: Math.max(2, val(n) * ky), i: idx++, d };
        y += val(n) * ky + gap;
      }
    });
    const outY: Record<string, number> = {}, inY: Record<string, number> = {};
    const paths = links.map((l) => {
      const s = nodes[l.source]!, t = nodes[l.target]!;
      const h = l.value * ky;
      const sy = s.y + (outY[l.source] ?? 0), ty = t.y + (inY[l.target] ?? 0);
      outY[l.source] = (outY[l.source] ?? 0) + h;
      inY[l.target] = (inY[l.target] ?? 0) + h;
      const x0 = s.x + nodeW, x1 = t.x, xm = (x0 + x1) / 2;
      return `M${x0},${sy} C${xm},${sy} ${xm},${ty} ${x1},${ty} L${x1},${ty + h} C${xm},${ty + h} ${xm},${sy + h} ${x0},${sy + h} Z`;
    });
    // colour by the first-column node each flow comes from
    const rootOf = (n: string): string => {
      const l = links.find((x) => x.target === n);
      return l ? rootOf(l.source) : n;
    };
    const roots = cols[0] ?? [];
    return { nodes, paths, nodeW, maxD, rootColor: (n: string) => color(Math.max(0, roots.indexOf(rootOf(n)))), val };
  }, [links, w, height]);

  const act = active !== null ? links[active] : null;
  return (
    <ChartFrame
      slot="sankey-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["From", "To", "Amount"], rows: links.map((l) => [l.source, l.target, fmt.format(l.value)]) }}
      readout={act ? <Readout swatch={layout.rootColor(act.source)} label={`${act.source} → ${act.target}`} value={fmt.format(act.value)} /> : null}
      {...props}
    >
      <div ref={ref}>
        <svg role="img" aria-label={`${title}. ${links.length} flows, for example ${links.slice(0, 3).map((l) => `${l.source} to ${l.target} ${fmt.format(l.value)}`).join(", ")}.`} viewBox={`0 0 ${w} ${height}`} width={w} height={height} className={focusSvg} {...svgProps}>
          {links.map((l, i) => (
            <path
              key={`${l.source}-${l.target}`}
              d={layout.paths[i]}
              fill={layout.rootColor(l.source)}
              opacity={active === null ? 0.32 : active === i ? 0.75 : 0.12}
              onPointerEnter={() => setActive(i)}
              style={{ transition: "opacity 150ms" }}
            />
          ))}
          {Object.entries(layout.nodes).map(([n, p]) => (
            <rect key={n} x={p.x} y={p.y} width={layout.nodeW} height={p.h} rx={4} className="fill-fg" />
          ))}
          {/* labels last, so nothing is painted over them */}
          {Object.entries(layout.nodes).map(([n, p]) => {
            const first = p.d === 0;
            const middle = !first && p.d !== layout.maxD;
            const lx = first ? p.x - 6 : p.x + layout.nodeW + 6;
            const cy = p.y + p.h / 2;
            const narrow = w < 480;
            return (
              <g key={n}>
                {/* middle labels sit over the outgoing flows, so they get a surface halo */}
                <text
                  x={lx}
                  y={cy}
                  dy={narrow ? "-0.2em" : "0.32em"}
                  textAnchor={first ? "end" : "start"}
                  className={cn("fill-fg text-[12px] font-semibold", middle && "stroke-surface [paint-order:stroke] [stroke-linejoin:round] [stroke-width:4px]")}
                >
                  {n}
                  <tspan x={narrow ? lx : undefined} dy={narrow ? "1.2em" : undefined} className="fill-fg-muted font-normal">
                    {narrow ? "" : " "}
                    {fmt.format(layout.val(n))}
                  </tspan>
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </ChartFrame>
  );
};

/* ---- Sparkline --------------------------------------------------------------- */

export interface SparklineProps extends Omit<ComponentProps<"svg">, "values"> {
  values: number[];
  /** What the numbers are, for the spoken summary ("orders"). */
  label: string;
  width?: number;
  height?: number;
  /** Shade under the line. */
  area?: boolean;
  locale?: string;
}

/** Sparkline — a tiny trend line for tables and stat cards. Read as one sentence: “orders went from 12 to 30, up 150%”. */
export const Sparkline = ({ values, label, width = 96, height = 28, area = true, locale, className, ...props }: SparklineProps) => {
  const fmt = useFmt(locale);
  const pct = useFmt(locale, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" });
  if (values.length < 2) return null;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [2 + (i / (values.length - 1)) * (width - 4), 2 + (1 - (v - min) / span) * (height - 4)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const first = values[0]!, last = values.at(-1)!;
  const change = first ? (last - first) / Math.abs(first) : 0;
  const up = last >= first;
  return (
    <svg
      data-slot="sparkline"
      role="img"
      aria-label={`${label}: from ${fmt.format(first)} to ${fmt.format(last)}${first ? `, ${up ? "up" : "down"} ${pct.format(Math.abs(change)).replace(/^[+-]/, "")}` : ""}.`}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={cn("inline-block overflow-visible align-middle", className)}
      {...props}
    >
      {area ? <path d={`${line} L${pts.at(-1)![0]},${height} L${pts[0]![0]},${height} Z`} fill={color(0)} opacity={0.14} /> : null}
      <path d={line} fill="none" stroke={color(0)} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={pts.at(-1)![0]} cy={pts.at(-1)![1]} r={3} fill={color(0)} className="stroke-surface" strokeWidth={1.5} />
    </svg>
  );
};
