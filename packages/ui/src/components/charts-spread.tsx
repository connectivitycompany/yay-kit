"use client";

import { ChartFrame, Readout, color, cut, focusSvg, labelWidth, ticks, tint, useActive, useFmt, useWidth, type ChartBase } from "./charts";

/** Histogram and Box plot: how numbers spread out, which an average hides. */

const axis = "fill-fg-muted text-[12px] tabular-nums";
const fade = { transition: "opacity 300ms" };

/** The value a share of the way through sorted numbers; halfway is the median. */
const quantile = (sorted: number[], share: number) => {
  const at = (sorted.length - 1) * share, i = Math.floor(at);
  return sorted[i]! + ((sorted[i + 1] ?? sorted[i]!) - sorted[i]!) * (at - i);
};

/* ---- Histogram --------------------------------------------------------------- */

export interface HistogramProps extends ChartBase {
  /** Every number, uncounted: the chart sorts them into steps. */
  values: number[];
  /** About how many bars. It picks round steps near it. */
  bars?: number;
  /** What one number stands for, such as "orders". */
  countLabel?: string;
  medianLabel?: string;
  height?: number;
}

/** Histogram: how often each size turns up. */
export const Histogram = ({ values: raw, title, description, bars, countLabel = "Count", medianLabel = "Middle", valueFormat, locale, height = 280, showTableToggle, ...props }: HistogramProps) => {
  const fmt = useFmt(locale, valueFormat);
  const count = useFmt(locale);
  const { ref, w } = useWidth(560);
  const values = raw.filter(Number.isFinite).sort((a, b) => a - b);
  const edges = ticks(values[0] ?? 0, values[values.length - 1] ?? 1, bars ?? Math.min(20, Math.ceil(Math.sqrt(values.length)) + 1));
  const bins = edges.slice(0, -1).map((from, i) => {
    const to = edges[i + 1]!, last = i === edges.length - 2;
    return { from, to, n: values.filter((v) => v >= from && (v < to || (last && v === to))).length };
  });
  const { active, setActive, svgProps } = useActive(bins.length);
  const grid = ticks(0, Math.max(1, ...bins.map((b) => b.n)), 4).filter(Number.isInteger), high = grid[grid.length - 1]!;
  const pad = { l: 14 + count.format(high).length * 7.5, r: 14, t: 28, b: 28 };
  const band = (w - pad.l - pad.r) / bins.length;
  const low = edges[0]!, span = edges[edges.length - 1]! - low;
  const x = (v: number) => pad.l + ((v - low) / span) * (w - pad.l - pad.r), y = (n: number) => pad.t + (1 - n / high) * (height - pad.t - pad.b);
  const median = values.length ? quantile(values, 0.5) : null;
  const act = active === null ? null : bins[active] ?? null;
  const name = (b: { from: number; to: number }) => `${fmt.format(b.from)} – ${fmt.format(b.to)}`;
  const every = Math.max(1, Math.ceil(edges.length / Math.max(1, Math.floor((w - pad.l) / (18 + Math.max(...edges.map((e) => fmt.format(e).length)) * 7.5)))));
  return (
    <ChartFrame
      slot="histogram"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["From – to", countLabel], rows: bins.map((b) => [name(b), count.format(b.n)]) }}
      readout={act ? <Readout label={name(act)} value={count.format(act.n)} sub={countLabel} /> : null}
      at={act && active !== null ? { x: pad.l + band * (active + 0.5), y: y(act.n) } : undefined}
      {...props}
    >
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={`${title}. ${count.format(values.length)} ${countLabel}${median === null ? "" : `, ${medianLabel} ${fmt.format(median)}`}.`} viewBox={`0 0 ${w} ${height}`} width="100%" height={height} className={focusSvg} {...svgProps}>
          {grid.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} className={t ? "stroke-line" : "stroke-fg-muted"} />
              <text suppressHydrationWarning x={pad.l - 9} y={y(t) + 4} textAnchor="end" className={axis}>{count.format(t)}</text>
            </g>
          ))}
          {bins.map((b, i) => (
            <g key={b.from} onPointerEnter={() => setActive(i)}>
              <rect x={pad.l + band * i} y={0} width={band} height={height} fill="transparent" />
              {b.n ? <path d={`M${pad.l + band * i + 1},${y(0)}V${y(b.n) + 3}q0,-3 3,-3h${Math.max(0, band - 8)}q3,0 3,3V${y(0)}Z`} fill={color(0)} opacity={active === null || active === i ? 1 : 0.4} style={fade} /> : null}
            </g>
          ))}
          {edges.map((e, i) => (i % every ? null : <text suppressHydrationWarning key={e} x={x(e)} y={height - 8} textAnchor={i === edges.length - 1 ? "end" : "middle"} className={axis}>{fmt.format(e)}</text>))}
          {median === null ? null : (
            <g pointerEvents="none">
              <line x1={x(median)} x2={x(median)} y1={18} y2={y(0)} className="stroke-fg" strokeWidth={2} strokeDasharray="2 4" strokeLinecap="round" />
              <text suppressHydrationWarning x={x(median)} y={12} textAnchor={x(median) < w * 0.2 ? "start" : x(median) > w * 0.8 ? "end" : "middle"} className="fill-fg text-[12px] font-semibold tabular-nums">{medianLabel} {fmt.format(median)}</text>
            </g>
          )}
        </svg>
      </div>
    </ChartFrame>
  );
};

/* ---- BoxPlot ----------------------------------------------------------------- */

export interface BoxPlotProps extends ChartBase {
  groups: { label: string; values: number[] }[];
  /** Show every number as a small dot too. */
  points?: boolean;
  medianLabel?: string;
  /** What the box holds. */
  middleLabel?: string;
}

/** BoxPlot: the middle half as a box, the usual range as a line and the odd ones as dots. */
export const BoxPlot = ({ groups, points = false, title, description, medianLabel = "Middle", middleLabel = "Middle half", valueFormat, locale, showTableToggle, ...props }: BoxPlotProps) => {
  const fmt = useFmt(locale, valueFormat);
  const { ref, w } = useWidth(560);
  const rows = groups.flatMap(({ label, values }) => {
    const all = values.filter(Number.isFinite).sort((a, b) => a - b);
    if (!all.length) return [];
    const q1 = quantile(all, 0.25), median = quantile(all, 0.5), q3 = quantile(all, 0.75), reach = (q3 - q1) * 1.5;
    const usual = all.filter((v) => v >= q1 - reach && v <= q3 + reach);
    return [{ label, all, q1, median, q3, low: usual[0]!, high: usual[usual.length - 1]!, odd: all.filter((v) => v < q1 - reach || v > q3 + reach) }];
  });
  const { active, setActive, svgProps } = useActive(rows.length);
  const every = rows.flatMap((r) => r.all);
  const grid = ticks(every.length ? Math.min(...every) : 0, every.length ? Math.max(...every) : 1, w < 420 ? 3 : 5);
  const narrow = w < 420, labels = narrow ? 0 : labelWidth(rows.map((r) => r.label), w * 0.32);
  const tall = narrow ? 60 : 48, mid = (i: number) => i * tall + (narrow ? 38 : 24), end = rows.length * tall + 6;
  const low = grid[0]!, span = grid[grid.length - 1]! - low;
  const x = (v: number) => labels + 8 + ((v - low) / span) * (w - labels - 24);
  const act = active === null ? null : rows[active] ?? null;
  return (
    <ChartFrame
      slot="box-plot"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["Name", "Lowest", middleLabel, medianLabel, "Highest"], rows: rows.map((r) => [r.label, fmt.format(r.all[0]!), `${fmt.format(r.q1)} – ${fmt.format(r.q3)}`, fmt.format(r.median), fmt.format(r.all[r.all.length - 1]!)]) }}
      readout={act ? <Readout label={act.label} value={`${medianLabel} ${fmt.format(act.median)}`} sub={`${middleLabel} ${fmt.format(act.q1)} – ${fmt.format(act.q3)}`} /> : null}
      at={act && active !== null ? { x: x(act.median), y: mid(active) - 14 } : undefined}
      {...props}
    >
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={`${title}. ${rows.map((r) => `${r.label}: ${medianLabel} ${fmt.format(r.median)}, ${middleLabel} ${fmt.format(r.q1)} – ${fmt.format(r.q3)}`).join(". ")}.`} viewBox={`0 0 ${w} ${end + 22}`} width="100%" height={end + 22} className={focusSvg} {...svgProps}>
          {grid.map((t, i) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={0} y2={end} className="stroke-line" />
              <text suppressHydrationWarning x={x(t)} y={end + 17} textAnchor={i === grid.length - 1 ? "end" : i || labels ? "middle" : "start"} className={axis}>{fmt.format(t)}</text>
            </g>
          ))}
          {rows.map((r, i) => (
            <g key={r.label} onPointerEnter={() => setActive(i)} opacity={active === null || active === i ? 1 : 0.45} style={fade}>
              <rect x={0} y={i * tall} width={w} height={tall} fill="transparent" />
              <text x={0} y={narrow ? i * tall + 18 : mid(i) + 4} className="fill-fg text-[13px] font-semibold">{cut(r.label, narrow ? w : labels - 8)}</text>
              <path d={`M${x(r.low)},${mid(i)}H${x(r.q1)}M${x(r.q3)},${mid(i)}H${x(r.high)}M${x(r.low)},${mid(i) - 5}v10M${x(r.high)},${mid(i) - 5}v10`} stroke={color(0)} strokeWidth={2} strokeLinecap="round" />
              <rect x={x(r.q1)} y={mid(i) - 11} width={Math.max(2, x(r.q3) - x(r.q1))} height={22} rx={4} fill={tint(color(0), 28)} stroke={color(0)} strokeWidth={2} />
              <line x1={x(r.median)} x2={x(r.median)} y1={mid(i) - 11} y2={mid(i) + 11} className="stroke-fg" strokeWidth={3} />
              {(points ? r.all : r.odd).map((v, n) => <circle key={n} cx={x(v)} cy={mid(i) + (points ? ((n * 7) % 5) * 3 - 6 : 0)} r={points ? 2.5 : 3.5} fill={points ? "var(--yay-color-fg)" : "var(--yay-color-surface)"} fillOpacity={points ? 0.45 : 1} stroke={points ? "none" : color(0)} strokeWidth={2} />)}
            </g>
          ))}
        </svg>
      </div>
    </ChartFrame>
  );
};
