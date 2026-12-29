"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  type ComponentProps,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { WORLD_DOT, WORLD_HEIGHT, project, worldDots } from "../lib/world";
import { ChartFrame, Readout, color, focusSvg, useActive, useFmt, useWidth } from "./charts";
import { useLocale } from "./i18n";

/** Scatter, Radar, Treemap and World map. Same rules as the other charts: a legend, a table and arrow keys. */

interface Base extends Omit<ComponentProps<"figure">, "title"> {
  title: string;
  description?: ReactNode;
  valueFormat?: Intl.NumberFormatOptions;
  locale?: string;
  showTableToggle?: boolean;
}

/** Round steps that cover the data, e.g. 0, 20, 40, 60. */
const ticks = (min: number, max: number, want = 5) => {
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

/* ---- ScatterChart ------------------------------------------------------------ */

export interface ScatterPoint {
  label: string;
  x: number;
  y: number;
  /** Makes a bubble chart: the area follows this number. */
  size?: number;
}

export interface ScatterChartProps extends Omit<Base, "valueFormat"> {
  /** Up to 5 groups, each with its own colour and shape. */
  series: { label: string; points: ScatterPoint[] }[];
  xLabel: string;
  yLabel: string;
  /** What the bubble size means. */
  sizeLabel?: string;
  xFormat?: Intl.NumberFormatOptions;
  yFormat?: Intl.NumberFormatOptions;
  sizeFormat?: Intl.NumberFormatOptions;
  /** Draw the straight line that fits best through all points. */
  trend?: boolean;
  height?: number;
}

/** One outline per group, so they can be told apart without colour. */
const marks = [
  (r: number) => `M${-r},0a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`,
  (r: number) => `M0,${-r * 1.25}L${r * 1.25},0L0,${r * 1.25}L${-r * 1.25},0Z`,
  (r: number) => `M${-r * 0.88},${-r * 0.88}h${r * 1.76}v${r * 1.76}h${-r * 1.76}Z`,
  (r: number) => `M0,${-r * 1.2}L${r * 1.15},${r * 0.85}H${-r * 1.15}Z`,
  (r: number) => `M0,${r * 1.2}L${r * 1.15},${-r * 0.85}H${-r * 1.15}Z`,
];

/** ScatterChart — how two numbers go together, one mark per thing. */
export const ScatterChart = ({ series: raw, title, description, xLabel, yLabel, sizeLabel = "Size", xFormat, yFormat, sizeFormat, trend = false, height = 320, locale, showTableToggle, ...props }: ScatterChartProps) => {
  const series = raw.slice(0, 5);
  const xf = useFmt(locale, xFormat), yf = useFmt(locale, yFormat), sf = useFmt(locale, sizeFormat);
  const { ref, w } = useWidth(560);
  const all = series.flatMap((s, i) => s.points.map((p) => ({ ...p, group: i }))).sort((a, b) => a.x - b.x);
  const { active, setActive, svgProps } = useActive(all.length);
  const xs = all.map((p) => p.x), ys = all.map((p) => p.y);
  const xt = ticks(Math.min(...(xs.length ? xs : [0])), Math.max(...(xs.length ? xs : [1])), w < 420 ? 3 : 5);
  const yt = ticks(Math.min(...(ys.length ? ys : [0])), Math.max(...(ys.length ? ys : [1])), 4);
  const widest = Math.max(...yt.map((t) => yf.format(t).length));
  const pad = { l: 14 + widest * 7.5, r: 16, t: 30, b: 48 };
  const px = (x: number) => pad.l + ((x - xt[0]!) / (xt[xt.length - 1]! - xt[0]!)) * (w - pad.l - pad.r);
  const py = (y: number) => height - pad.b - ((y - yt[0]!) / (yt[yt.length - 1]! - yt[0]!)) * (height - pad.t - pad.b);
  const biggest = Math.max(0, ...all.map((p) => p.size ?? 0));
  const radius = (p: ScatterPoint) => (biggest && p.size !== undefined ? 4 + 16 * Math.sqrt(Math.max(0, p.size) / biggest) : 6);
  const act = active === null ? null : all[active] ?? null;

  let line: [number, number, number, number] | null = null;
  if (trend && all.length > 1) {
    const mx = xs.reduce((a, b) => a + b, 0) / all.length, my = ys.reduce((a, b) => a + b, 0) / all.length;
    const spread = xs.reduce((n, x) => n + (x - mx) ** 2, 0);
    if (spread) {
      const slope = all.reduce((n, p) => n + (p.x - mx) * (p.y - my), 0) / spread, x0 = Math.min(...xs), x1 = Math.max(...xs);
      line = [x0, my + slope * (x0 - mx), x1, my + slope * (x1 - mx)];
    }
  }
  const nearest = (e: ReactPointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - box.left) / box.width) * w, y = ((e.clientY - box.top) / box.height) * height;
    let best = -1, far = 34;
    all.forEach((p, i) => {
      const d = Math.hypot(px(p.x) - x, py(p.y) - y);
      if (d < far) [best, far] = [i, d];
    });
    setActive(best < 0 ? null : best);
  };
  const order = biggest ? [...all.keys()].sort((a, b) => (all[b]!.size ?? 0) - (all[a]!.size ?? 0)) : [...all.keys()];
  return (
    <ChartFrame
      slot="scatter-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      legend={series.length > 1 ? series.map((s, i) => ({ label: s.label, color: color(i) })) : undefined}
      table={{ head: ["Name", ...(series.length > 1 ? ["Group"] : []), xLabel, yLabel, ...(biggest ? [sizeLabel] : [])], rows: all.map((p) => [p.label, ...(series.length > 1 ? [series[p.group]!.label] : []), xf.format(p.x), yf.format(p.y), ...(biggest ? [p.size === undefined ? "–" : sf.format(p.size)] : [])]) }}
      readout={act ? <Readout swatch={color(act.group)} label={act.label} value={`${xf.format(act.x)} · ${yf.format(act.y)}`} sub={act.size === undefined ? `${xLabel} · ${yLabel}` : `${sizeLabel}: ${sf.format(act.size)}`} /> : null}
      {...props}
    >
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={`${title}. ${all.length} points, ${xLabel} against ${yLabel}.`} viewBox={`0 0 ${w} ${height}`} width="100%" height={height} className={focusSvg} {...svgProps} onPointerMove={nearest} onPointerDown={nearest}>
          {yt.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={py(t)} y2={py(t)} className="stroke-line" strokeWidth={1.5} strokeDasharray={t === yt[0] ? undefined : "3 5"} />
              <text suppressHydrationWarning x={pad.l - 9} y={py(t) + 4} textAnchor="end" className="fill-fg-muted text-[12px] tabular-nums">{yf.format(t)}</text>
            </g>
          ))}
          {xt.map((t, i) => <text suppressHydrationWarning key={t} x={px(t)} y={height - pad.b + 20} textAnchor={i === xt.length - 1 ? "end" : i ? "middle" : "start"} className="fill-fg-muted text-[12px] tabular-nums">{xf.format(t)}</text>)}
          <text x={0} y={13} className="fill-fg text-[13px] font-semibold">{yLabel}</text>
          <text x={w - pad.r} y={height - 6} textAnchor="end" className="fill-fg text-[13px] font-semibold">{xLabel}</text>
          {line ? <line x1={px(line[0])} y1={py(line[1])} x2={px(line[2])} y2={py(line[3])} className="stroke-fg-muted" strokeWidth={2} strokeDasharray="7 6" strokeLinecap="round" /> : null}
          {order.map((i) => {
            const p = all[i]!, on = active === i;
            return <path key={i} d={marks[p.group]!(radius(p))} transform={`translate(${px(p.x).toFixed(1)} ${py(p.y).toFixed(1)})`} fill={color(p.group)} fillOpacity={active !== null && !on ? 0.3 : biggest ? 0.72 : 0.95} className={on ? "stroke-fg" : "stroke-surface"} strokeWidth={on ? 3 : 1.5} style={{ transition: "fill-opacity 150ms" }} />;
          })}
        </svg>
      </div>
    </ChartFrame>
  );
};

/* ---- RadarChart -------------------------------------------------------------- */

export interface RadarChartProps extends Base {
  /** The corners, at least 3. */
  axes: string[];
  /** Up to 3 shapes; `values` in the order of `axes`. */
  series: { label: string; values: number[] }[];
  /** The value at the outer edge. */
  max: number;
  size?: number;
}

/** RadarChart — the shape of something across several scores. Best with 5 to 8 corners and one or two shapes. */
export const RadarChart = ({ axes, series: raw, max, title, description, valueFormat, locale, size = 340, showTableToggle, ...props }: RadarChartProps) => {
  const series = raw.slice(0, 3);
  const fmt = useFmt(locale, valueFormat);
  const { active, setActive, svgProps } = useActive(axes.length);
  const { ref, w } = useWidth(size + 120);
  const W = Math.min(w, size + 120), r = Math.max(40, Math.min(size / 2 - 46, W / 2 - 64)), c = r + 46, cx = W / 2;
  const at = (i: number, v: number): [number, number] => {
    const a = (i / axes.length) * Math.PI * 2 - Math.PI / 2, k = (Math.max(0, Math.min(max, v)) / max) * r;
    return [cx + Math.cos(a) * k, c + Math.sin(a) * k];
  };
  const shape = (values: number[]) => axes.map((_, i) => at(i, values[i] ?? 0).map((n) => n.toFixed(1)).join(",")).join(" ");
  const nearest = (e: ReactPointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const a = Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) + Math.PI / 2;
    setActive((Math.round((a / (Math.PI * 2)) * axes.length) + axes.length) % axes.length);
  };
  return (
    <ChartFrame
      slot="radar-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      legend={series.length > 1 ? series.map((s, i) => ({ label: s.label, color: color(i) })) : undefined}
      table={{ head: ["", ...series.map((s) => s.label)], rows: axes.map((a, i) => [a, ...series.map((s) => fmt.format(s.values[i] ?? 0))]) }}
      readout={active === null ? null : (
        <span className="flex flex-col gap-0.5">
          <span className="font-display font-extrabold">{axes[active]}</span>
          {series.map((s, i) => <span key={s.label} className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: color(i) }} /><span className="text-fg-muted">{s.label}</span> <strong className="tabular-nums">{fmt.format(s.values[active] ?? 0)}</strong></span>)}
        </span>
      )}
      {...props}
    >
      <div ref={ref}>
      <svg role="img" aria-label={`${title}. ${series.map((s) => `${s.label}: ${axes.map((a, i) => `${a} ${fmt.format(s.values[i] ?? 0)}`).join(", ")}`).join(". ")}.`} viewBox={`0 0 ${W} ${c * 2}`} width={W} height={c * 2} className={cn(focusSvg, "mx-auto")} {...svgProps} onPointerMove={nearest} onPointerDown={nearest}>
        {[0.25, 0.5, 0.75, 1].map((k) => <polygon key={k} points={shape(axes.map(() => max * k))} className={cn("stroke-line", k === 1 ? "fill-sunken/50" : "fill-none")} strokeWidth={1.5} strokeDasharray={k === 1 ? undefined : "3 5"} />)}
        {axes.map((a, i) => {
          const [x, y] = at(i, max), tx = x + (x - cx) * 0.09, ty = y + (y - c) * 0.11;
          return (
            <g key={a}>
              <line x1={cx} y1={c} x2={x} y2={y} className={active === i ? "stroke-fg" : "stroke-line"} strokeWidth={active === i ? 2 : 1.5} />
              <text x={tx} y={ty + 4} textAnchor={Math.abs(x - cx) < 6 ? "middle" : x > cx ? "start" : "end"} className={cn("text-[14px]", active === i ? "fill-fg font-bold" : "fill-fg-muted")}>{a}</text>
            </g>
          );
        })}
        {series.map((s, si) => (
          <g key={s.label}>
            <polygon points={shape(s.values)} fill={color(si)} fillOpacity={0.16} stroke={color(si)} strokeWidth={2.5} strokeLinejoin="round" strokeDasharray={[undefined, "8 5", "2 5"][si]} strokeLinecap="round" />
            {axes.map((a, i) => {
              const [x, y] = at(i, s.values[i] ?? 0);
              return <path key={a} d={marks[si]!(active === i ? 7 : 4.5)} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} fill={color(si)} className="stroke-surface" strokeWidth={1.5} />;
            })}
          </g>
        ))}
      </svg>
      </div>
    </ChartFrame>
  );
};

/* ---- Treemap ----------------------------------------------------------------- */

export interface TreemapItem {
  label: string;
  value: number;
  /** Items of one group share a colour. */
  group?: string;
}

export interface TreemapProps extends Base {
  items: TreemapItem[];
  height?: number;
}

type Tile = TreemapItem & { x: number; y: number; w: number; h: number };

/** A tile's name, shortened to the width it really takes in the current font. */
const TileName = ({ text, width, ...props }: { text: string; width: number } & ComponentProps<"text">) => {
  const ref = useRef<SVGTextElement>(null);
  useEffect(() => {
    const el = ref.current, node = el?.firstChild as Text | null | undefined;
    if (!el || !node || typeof el.getComputedTextLength !== "function") return;
    let live = true;
    const fit = () => {
      if (!live) return;
      node.data = text;
      for (let n = text.length - 1; n > 0 && el.getComputedTextLength() > width; n--) node.data = `${text.slice(0, n).trimEnd()}…`;
    };
    fit();
    void document.fonts?.ready.then(fit);
    return () => { live = false; };
  }, [text, width]);
  return <text ref={ref} {...props}>{text}</text>;
};

/** Squarified layout: fills the box with tiles that stay as close to squares as they can. */
const squarify = (items: TreemapItem[], w: number, h: number): Tile[] => {
  const total = items.reduce((n, i) => n + i.value, 0);
  if (!total) return [];
  const rest = items.map((i) => ({ i, area: (i.value / total) * w * h })), out: Tile[] = [];
  let x = 0, y = 0, bw = w, bh = h;
  const worst = (row: typeof rest, side: number) => {
    const sum = row.reduce((n, r) => n + r.area, 0);
    return Math.max(...row.map((r) => Math.max((side * side * r.area) / (sum * sum), (sum * sum) / (side * side * r.area))));
  };
  while (rest.length) {
    const side = Math.min(bw, bh), row = [rest.shift()!];
    while (rest.length && worst([...row, rest[0]!], side) <= worst(row, side)) row.push(rest.shift()!);
    const thick = row.reduce((n, r) => n + r.area, 0) / side;
    let along = 0;
    for (const { i, area } of row) {
      const len = area / thick;
      out.push(bw >= bh ? { ...i, x, y: y + along, w: thick, h: len } : { ...i, x: x + along, y, w: len, h: thick });
      along += len;
    }
    if (bw >= bh) [x, bw] = [x + thick, bw - thick];
    else [y, bh] = [y + thick, bh - thick];
  }
  return out;
};

/** Treemap — parts of a whole when there are too many for a donut. Bigger tile, bigger part. */
export const Treemap = ({ items: raw, title, description, height = 320, valueFormat, locale, showTableToggle, ...props }: TreemapProps) => {
  const fmt = useFmt(locale, valueFormat);
  const pct = useFmt(locale, { style: "percent", maximumFractionDigits: 1 });
  const { ref, w } = useWidth(560);
  const items = raw.filter((i) => i.value > 0).sort((a, b) => b.value - a.value);
  const groups = [...new Set(raw.flatMap((i) => (i.group ? [i.group] : [])))];
  const total = items.reduce((n, i) => n + i.value, 0) || 1;
  // each group keeps to its own area, so one colour is one patch
  const areas = groups.length ? squarify(groups.map((g) => ({ label: g, value: items.filter((i) => i.group === g).reduce((n, i) => n + i.value, 0) })).filter((g) => g.value).sort((a, b) => b.value - a.value), w, height) : [];
  const tiles = groups.length ? areas.flatMap((a) => squarify(items.filter((i) => i.group === a.label), a.w, a.h).map((t) => ({ ...t, x: t.x + a.x, y: t.y + a.y }))) : squarify(items, w, height);
  const { active, setActive, svgProps } = useActive(tiles.length);
  const tone = (t: TreemapItem) => color(t.group ? groups.indexOf(t.group) : 0);
  const act = active === null ? null : tiles[active] ?? null;
  const id = useId();
  return (
    <ChartFrame
      slot="treemap"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      legend={groups.length > 1 ? groups.map((g, i) => ({ label: g, color: color(i), value: pct.format(items.filter((x) => x.group === g).reduce((n, x) => n + x.value, 0) / total) })) : undefined}
      table={{ head: ["Name", ...(groups.length ? ["Group"] : []), "Value", "Share"], rows: items.map((i) => [i.label, ...(groups.length ? [i.group ?? "–"] : []), fmt.format(i.value), pct.format(i.value / total)]) }}
      readout={act ? <Readout swatch={tone(act)} label={act.group ? `${act.group}, ${act.label}` : act.label} value={fmt.format(act.value)} sub={pct.format(act.value / total)} /> : null}
      {...props}
    >
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={`${title}. ${items.slice(0, 5).map((i) => `${i.label} ${pct.format(i.value / total)}`).join(", ")}${items.length > 5 ? `, and ${items.length - 5} more` : ""}.`} viewBox={`0 0 ${w} ${height}`} width="100%" height={height} className={focusSvg} {...svgProps}>
          {tiles.map((t, i) => {
            const on = active === i, tw = Math.max(0, t.w - 3), th = Math.max(0, t.h - 3), big = tw > 130 && th > 80;
            return (
              <g key={`${t.group}${t.label}`} transform={`translate(${(t.x + 1.5).toFixed(1)} ${(t.y + 1.5).toFixed(1)})`} onPointerEnter={() => setActive(i)}>
                <clipPath id={`${id}-${i}`}><rect width={Math.max(0, tw - 8)} height={th} /></clipPath>
                <rect width={tw} height={th} rx={Math.min(9, tw / 4, th / 4)} style={{ fill: `color-mix(in oklab, ${tone(t)} ${on ? 46 : 26}%, var(--yay-color-surface))`, transition: "fill 150ms" }} />
                <rect width={tw} height={Math.min(5, th)} rx={2.5} fill={tone(t)} />
                {tw > 44 && th > 34 ? (
                  <g clipPath={`url(#${id}-${i})`}>
                    <TileName text={t.label} width={tw - 18} x={10} y={big ? 31 : 25} className={cn("fill-fg font-display font-bold", big ? "text-[17px]" : "text-[13px]")} />
                    {th > 52 ? <text suppressHydrationWarning x={10} y={big ? 52 : 42} className={cn("fill-fg tabular-nums", big ? "text-[15px]" : "text-[12px]")}>{fmt.format(t.value)}</text> : null}
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
    </ChartFrame>
  );
};

/* ---- WorldMap ---------------------------------------------------------------- */

export interface WorldMapMarker {
  lat: number;
  lng: number;
  label: string;
}

export interface WorldMapProps extends Base {
  /** A number for each two-letter country code. */
  values?: Record<string, number>;
  markers?: WorldMapMarker[];
  /** What the numbers are, e.g. "Orders". */
  valueLabel?: string;
  less?: string;
  more?: string;
}

/** WorldMap — numbers by country on a map of dots, with your own places marked on top. */
export const WorldMap = ({ values = {}, markers = [], title, description, valueLabel = "Value", less = "Less", more = "More", valueFormat, locale: localeProp, showTableToggle, ...props }: WorldMapProps) => {
  const locale = useLocale(localeProp);
  const fmt = useFmt(localeProp, valueFormat);
  const dots = worldDots();
  const names = useMemo(() => new Intl.DisplayNames(locale, { type: "region" }), [locale]);
  const rows = Object.entries(values).filter(([c]) => /^[A-Z]{2}$/.test(c)).sort((a, b) => b[1] - a[1]);
  const { active, setActive, svgProps } = useActive(rows.length);
  const most = Math.max(...rows.map((r) => r[1]), 0) || 1;
  // five steps on a square-root scale, so one huge country doesn't flatten the rest
  const step = (v: number) => (v <= 0 ? 0 : Math.max(1, Math.ceil(Math.sqrt(v / most) * 5)));
  const shade = (n: number) => (n ? `color-mix(in oklab, var(--yay-color-primary) ${10 + n * 18}%, var(--yay-color-surface))` : "color-mix(in oklab, var(--yay-color-fg) 11%, var(--yay-color-surface))");
  const act = active === null ? null : rows[active] ?? null;
  const paths = useMemo(() => [...dots].map(([code, list]) => ({ code, d: list.map(([x, y]) => `M${(x - WORLD_DOT).toFixed(1)},${y}a${WORLD_DOT.toFixed(2)},${WORLD_DOT.toFixed(2)} 0 1,0 ${(WORLD_DOT * 2).toFixed(2)},0a${WORLD_DOT.toFixed(2)},${WORLD_DOT.toFixed(2)} 0 1,0 ${(-WORLD_DOT * 2).toFixed(2)},0`).join("") })), [dots]);
  const nearest = (e: ReactPointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 1000, y = ((e.clientY - b.top) / b.height) * WORLD_HEIGHT;
    let best = -1, far = 9;
    rows.forEach(([c], i) => dots.get(c)?.forEach(([dx, dy]) => {
      const d = Math.hypot(dx - x, dy - y);
      if (d < far) [best, far] = [i, d];
    }));
    setActive(best < 0 ? null : best);
  };
  return (
    <ChartFrame
      slot="world-map"
      title={title}
      description={description}
      showTableToggle={rows.length ? showTableToggle : false}
      table={rows.length ? { head: ["Country", valueLabel], rows: rows.map(([c, v]) => [names.of(c) ?? c, fmt.format(v)]) } : { head: ["Place"], rows: markers.map((m) => [m.label]) }}
      readout={act ? <Readout swatch={shade(step(act[1]))} label={names.of(act[0]) ?? act[0]} value={fmt.format(act[1])} /> : null}
      {...props}
    >
      <svg
        role="img"
        aria-label={`${title}.${rows.length ? ` ${rows.slice(0, 5).map(([c, v]) => `${names.of(c)} ${fmt.format(v)}`).join(", ")}${rows.length > 5 ? `, and ${rows.length - 5} more` : ""}.` : ""}${markers.length ? ` Marked: ${markers.map((m) => m.label).join(", ")}.` : ""}`}
        viewBox={`0 0 1000 ${WORLD_HEIGHT}`}
        width="100%"
        className={cn(focusSvg, "h-auto")}
        suppressHydrationWarning
        {...svgProps}
        tabIndex={rows.length ? 0 : undefined}
        onPointerMove={nearest}
        onPointerDown={nearest}
      >
        {paths.map(({ code, d }) => <path key={code} d={d} data-country={code} style={{ fill: act?.[0] === code ? "var(--yay-color-fg)" : shade(step(values[code] ?? 0)), transition: "fill 150ms" }} />)}
        {markers.map((m) => {
          const [x, y] = project(m.lat, m.lng), left = x > 760;
          return (
            <g key={m.label} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} className="max-sm:[&_text]:hidden">
              <circle r={15} fill="var(--yay-color-accent)" opacity={0.35} />
              <circle r={7} fill="var(--yay-color-accent)" stroke="var(--yay-color-fg)" strokeWidth={3} />
              <text x={left ? -15 : 15} y={6} textAnchor={left ? "end" : "start"} className="fill-fg stroke-surface font-display text-[19px] font-extrabold" strokeWidth={6} paintOrder="stroke" strokeLinejoin="round">{m.label}</text>
            </g>
          );
        })}
      </svg>
      {rows.length ? (
        <p className="m-0 mt-2 flex items-center gap-2 text-sm text-fg-muted">
          {less}
          <span aria-hidden="true" className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <span key={n} className="size-3.5 rounded-full" style={{ background: shade(n) }} />)}</span>
          {more}
        </p>
      ) : null}
    </ChartFrame>
  );
};
