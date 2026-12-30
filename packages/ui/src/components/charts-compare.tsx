"use client";

import { useMemo } from "react";
import { cn } from "../lib/cn";
import { ChartFrame, Readout, color, cut, focusSvg, labelWidth, ticks, tint, useActive, useFmt, useWidth, type ChartBase } from "./charts";

/** Before and after, ranks, targets, opinions and many small charts side by side. */

const axis = "fill-fg-muted text-[12px] tabular-nums";
const fade = { transition: "opacity 300ms" };

/* ---- DumbbellChart ----------------------------------------------------------- */

export interface DumbbellChartProps extends ChartBase {
  data: { label: string; from: number; to: number }[];
  fromLabel?: string;
  toLabel?: string;
}

/** DumbbellChart: before and after for each row, joined by a line. */
export const DumbbellChart = ({ data, fromLabel = "Before", toLabel = "After", title, description, valueFormat, locale, showTableToggle, ...props }: DumbbellChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const change = useFmt(locale, useMemo(() => ({ ...valueFormat, signDisplay: "exceptZero" as const }), [valueFormat]));
  const { ref, w } = useWidth(560);
  const { active, setActive, svgProps } = useActive(data.length);
  const all = data.flatMap((d) => [d.from, d.to]);
  const grid = ticks(all.length ? Math.min(...all) : 0, all.length ? Math.max(...all) : 1, w < 420 ? 3 : 5);
  const narrow = w < 420, labels = narrow ? 0 : labelWidth(data.map((d) => d.label), w * 0.32);
  const room = 14 + Math.max(0, ...data.map((d) => change.format(d.to - d.from).length)) * 7.5;
  const tall = narrow ? 52 : 40, mid = (i: number) => i * tall + (narrow ? 34 : 20), end = data.length * tall + 4;
  const low = grid[0]!, span = grid[grid.length - 1]! - low;
  const x = (v: number) => labels + 8 + ((v - low) / span) * (w - labels - room - 16);
  // leave labels out when they'd touch
  const every = grid.length > 1 ? Math.max(1, Math.ceil((Math.max(...grid.map((t) => fmt.format(t).length)) * 7 + 10) / (x(grid[1]!) - x(low)))) : 1;
  const act = active === null ? null : data[active] ?? null;
  return (
    <ChartFrame
      slot="dumbbell-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      legend={[{ label: fromLabel, color: "var(--yay-color-fg-muted)", look: "ring" }, { label: toLabel, color: color(0), look: "dot" }]}
      table={{ head: ["Name", fromLabel, toLabel, "Change"], rows: data.map((d) => [d.label, fmt.format(d.from), fmt.format(d.to), change.format(d.to - d.from)]) }}
      readout={act ? <Readout label={act.label} value={`${fmt.format(act.from)} → ${fmt.format(act.to)}`} sub={change.format(act.to - act.from)} /> : null}
      at={act && active !== null ? { x: (x(act.from) + x(act.to)) / 2, y: mid(active) - 8 } : undefined}
      {...props}
    >
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={`${title}. ${data.map((d) => `${d.label} ${fmt.format(d.from)} → ${fmt.format(d.to)}`).join(", ")}.`} viewBox={`0 0 ${w} ${end + 22}`} width="100%" height={end + 22} className={focusSvg} {...svgProps}>
          {grid.map((t, i) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={0} y2={end} className="stroke-line" />
              <text suppressHydrationWarning x={x(t)} y={end + 17} textAnchor={i || labels ? "middle" : "start"} className={axis}>{i % every ? "" : fmt.format(t)}</text>
            </g>
          ))}
          {data.map((d, i) => (
            <g key={d.label} onPointerEnter={() => setActive(i)} opacity={active === null || active === i ? 1 : 0.4} style={fade}>
              <rect x={0} y={i * tall} width={w} height={tall} fill="transparent" />
              <text x={0} y={narrow ? i * tall + 16 : mid(i) + 4} className="fill-fg text-[13px] font-semibold">{cut(d.label, narrow ? w - room : labels - 8)}</text>
              <line x1={x(d.from)} x2={x(d.to)} y1={mid(i)} y2={mid(i)} stroke={tint(color(0), 45)} strokeWidth={4} strokeLinecap="round" />
              <circle cx={x(d.from)} cy={mid(i)} r={5.5} className="fill-surface stroke-fg-muted" strokeWidth={2.5} />
              <circle cx={x(d.to)} cy={mid(i)} r={7} fill={color(0)} className="stroke-surface" strokeWidth={1.5} />
              <text suppressHydrationWarning x={w} y={mid(i) + 4} textAnchor="end" className="fill-fg text-[13px] font-semibold tabular-nums">{change.format(d.to - d.from)}</text>
            </g>
          ))}
        </svg>
      </div>
    </ChartFrame>
  );
};

/* ---- RankChart --------------------------------------------------------------- */

export interface RankChartProps extends ChartBase {
  periods: string[];
  /** A number per period; the biggest is first. Leave a gap with null. */
  series: { label: string; values: (number | null)[] }[];
  /** The ones to colour, up to five. The others turn grey. Without it, all of them, or the top three when there are more than five. */
  highlight?: string[];
}

/** RankChart: who overtook whom. */
export const RankChart = ({ periods, series, highlight, title, description, valueFormat, locale, showTableToggle, ...props }: RankChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const { ref, w } = useWidth(560);
  const { active, setActive, svgProps } = useActive(series.length);
  const rank = (s: number, p: number) => {
    const v = series[s]!.values[p];
    if (v === null || v === undefined) return null;
    // equal numbers keep the order they came in
    return series.filter((o, i) => { const other = o.values[p]; return other !== null && other !== undefined && (other > v || (other === v && i < s)); }).length + 1;
  };
  const lines = series.map(({ label, values }, s) => ({ label, values, ranks: periods.map((_, p) => rank(s, p)) }));
  const ends = [...lines].sort((a, b) => (a.ranks[periods.length - 1] ?? 99) - (b.ranks[periods.length - 1] ?? 99));
  const picked = highlight?.slice(0, 5) ?? (series.length > 5 ? ends.slice(0, 3).map((l) => l.label) : series.map((s) => s.label));
  // reading order: the first place first
  const order = ends.map((e) => lines.indexOf(e));
  const tone = (label: string) => (picked.includes(label) ? color(picked.indexOf(label)) : "var(--yay-color-fg-muted)");
  const last = periods.length - 1;
  const names = labelWidth(series.map((s) => s.label), w * 0.34), r = w < 420 ? 10 : 12;
  const x = (p: number) => r + 2 + (p / Math.max(1, last)) * (w - names - r * 2 - 4), y = (n: number) => n * 36 - 18, tall = series.length * 36 + 24;
  const act = active === null ? null : lines[order[active]!] ?? null;
  const ink = (label: string) => (picked.includes(label) ? "var(--yay-color-surface)" : "var(--yay-color-fg)");
  return (
    <ChartFrame
      slot="rank-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["Name", ...periods], rows: order.map((i) => [lines[i]!.label, ...lines[i]!.ranks.map((n, p) => (n === null ? "–" : `${n} (${fmt.format(lines[i]!.values[p]!)})`))]) }}
      readout={act ? <Readout swatch={tone(act.label)} label={act.label} value={act.ranks.map((n) => n ?? "–").join(" → ")} sub={act.values[last] === null || act.values[last] === undefined ? undefined : `${periods[last]}: ${fmt.format(act.values[last])}`} /> : null}
      at={act && active !== null ? { x: x(last / 2), y: y(act.ranks[Math.round(last / 2)] ?? act.ranks.find((n) => n !== null) ?? 1) - 8 } : undefined}
      {...props}
    >
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={`${title}. ${periods[last] ?? ""}: ${ends.map((l) => `${l.ranks[last] ?? "–"} ${l.label}`).join(", ")}.`} viewBox={`0 0 ${w} ${tall}`} width="100%" height={tall} className={focusSvg} {...svgProps}>
          {periods.map((p, i) => <text key={p} x={x(i)} y={tall - 5} textAnchor={i ? "middle" : "start"} dx={i ? 0 : -r} className={axis}>{cut(p, Math.max(28, (w - names) / periods.length))}</text>)}
          {[...order].reverse().map((i) => {
            const l = lines[i]!, on = act === l, at = order.indexOf(i);
            const path = l.ranks.map((n, p) => {
              const next = l.ranks[p + 1];
              if (n === null || next === null || next === undefined) return "";
              const half = (x(p) + x(p + 1)) / 2;
              return `M${x(p)},${y(n)}C${half},${y(n)} ${half},${y(next)} ${x(p + 1)},${y(next)}`;
            }).join("");
            return (
              <g key={l.label} onPointerEnter={() => setActive(at)} opacity={act && !on ? 0.3 : 1} style={fade}>
                <path d={path} fill="none" stroke="transparent" strokeWidth={26} />
                <path d={path} fill="none" stroke={picked.includes(l.label) ? tone(l.label) : tint("var(--yay-color-fg-muted)", 45)} strokeWidth={on ? 5 : 3.5} strokeLinecap="round" />
                {l.ranks.map((n, p) => (n === null ? null : (
                  <g key={p}>
                    <circle cx={x(p)} cy={y(n)} r={r} fill={picked.includes(l.label) ? tone(l.label) : tint("var(--yay-color-fg-muted)", 28)} className="stroke-surface" strokeWidth={2} />
                    <text x={x(p)} y={y(n) + 4} textAnchor="middle" fill={ink(l.label)} className="text-[12px] font-bold tabular-nums">{n}</text>
                  </g>
                )))}
                {l.ranks[last] === null || l.ranks[last] === undefined ? null : <text x={x(last) + r + 8} y={y(l.ranks[last]) + 4} className={cn("text-[13px]", picked.includes(l.label) ? "fill-fg font-bold" : "fill-fg-muted")}>{cut(l.label, names - 8)}</text>}
              </g>
            );
          })}
        </svg>
      </div>
    </ChartFrame>
  );
};

/* ---- BulletChart ------------------------------------------------------------- */

export interface BulletRow {
  label: string;
  value: number;
  target: number;
  /** Where the track ends. Without it, a bit past the biggest number. */
  max?: number;
  /** Where poor turns into fair, and fair into good. */
  steps?: [number, number];
  /** Under a row's name, such as the unit. */
  note?: string;
  valueFormat?: Intl.NumberFormatOptions;
}

export interface BulletChartProps extends ChartBase {
  rows: BulletRow[];
  targetLabel?: string;
  reachedLabel?: string;
}

/** BulletChart: several numbers, each against its own target. */
export const BulletChart = ({ rows, targetLabel = "Target", reachedLabel = "Reached", title, description, valueFormat, locale, showTableToggle, ...props }: BulletChartProps) => {
  const base = useFmt(locale, valueFormat);
  const { active, setActive, svgProps } = useActive(rows.length);
  const { ref, w } = useWidth(560);
  const print = (row: BulletRow, n: number) => (row.valueFormat ? new Intl.NumberFormat(base.resolvedOptions().locale, row.valueFormat).format(n) : base.format(n));
  const act = active === null ? null : rows[active] ?? null;
  return (
    <ChartFrame
      slot="bullet-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["Name", "Value", targetLabel], rows: rows.map((r) => [r.label, print(r, r.value), print(r, r.target)]) }}
      {...props}
    >
      <div ref={ref} role="img" aria-label={`${title}. ${rows.map((r) => `${r.label} ${print(r, r.value)}, ${targetLabel} ${print(r, r.target)}`).join(". ")}.`} className={cn(focusSvg, "flex flex-col gap-4")} {...svgProps}>
        {rows.map((r, i) => {
          const end = r.max ?? (Math.max(r.value, r.target, r.steps?.[1] ?? 0) * 1.12 || 1), at = (n: number) => `${Math.min(100, Math.max(0, (n / end) * 100))}%`;
          const [poor, fair] = r.steps ?? [end, end];
          return (
            <div key={r.label} onPointerEnter={() => setActive(i)} className={cn("grid items-center gap-x-4 gap-y-1 transition-opacity duration-300", w >= 460 && "grid-cols-[minmax(0,9rem)_1fr]", act && act !== r && "opacity-40")}>
              <span className={cn("flex min-w-0", w >= 460 ? "flex-col" : "items-baseline gap-2")}>
                <span className="truncate text-sm font-semibold">{r.label}</span>
                {r.note ? <span className="truncate text-xs text-fg-muted">{r.note}</span> : null}
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="relative block h-6">
                  <span className="absolute inset-0 overflow-hidden rounded-[5px]" style={{ background: tint("var(--yay-color-fg-muted)", 14) }}>
                    {r.steps ? <><span className="absolute inset-y-0 start-0" style={{ width: at(fair), background: tint("var(--yay-color-fg-muted)", 26) }} /><span className="absolute inset-y-0 start-0" style={{ width: at(poor), background: tint("var(--yay-color-fg-muted)", 40) }} /></> : null}
                  </span>
                  <span className="absolute start-0 top-1/2 h-2.5 -translate-y-1/2 rounded-e-[4px] transition-[width] duration-300 motion-reduce:transition-none" style={{ width: at(r.value), background: color(0) }} />
                  <span className="absolute inset-y-0.5 w-[3px] -translate-x-1/2 rounded-full bg-fg rtl:translate-x-1/2" style={{ insetInlineStart: at(r.target) }} />
                </span>
                <span suppressHydrationWarning className="flex min-w-0 flex-wrap gap-x-2 wrap-anywhere text-sm text-fg-muted">
                  <b className="tabular-nums text-fg">{print(r, r.value)}</b>
                  {r.value >= r.target ? `✓ ${reachedLabel}` : `${targetLabel} ${print(r, r.target)}`}
                </span>
              </span>
            </div>
          );
        })}
        <span role="status" className="sr-only">{act ? `${act.label}: ${print(act, act.value)}. ${targetLabel}: ${print(act, act.target)}` : ""}</span>
      </div>
    </ChartFrame>
  );
};

/* ---- OpinionChart ------------------------------------------------------------ */

export interface OpinionChartProps extends ChartBase {
  /** From worst to best, such as "Strongly disagree" to "Strongly agree". With an odd number the middle one is neutral. */
  scale: string[];
  /** How many people picked each, in the same order. */
  rows: { label: string; counts: number[] }[];
}

/** OpinionChart: survey answers around a middle line, the unhappy on one side and the happy on the other. */
export const OpinionChart = ({ scale, rows, title, description, locale, showTableToggle, ...props }: OpinionChartProps) => {
  const pct = useFmt(locale, useMemo(() => ({ style: "percent" as const, maximumFractionDigits: 0 }), []));
  const { ref, w } = useWidth(600);
  const half = Math.floor(scale.length / 2), neutral = scale.length % 2 ? half : -1;
  const people = rows.map(({ label, counts }) => {
    const total = counts.reduce((a, b) => a + b, 0) || 1, shares = scale.map((_, i) => (counts[i] ?? 0) / total), middle = neutral < 0 ? 0 : shares[neutral]! / 2;
    return { label, shares, left: shares.slice(0, half).reduce((a, b) => a + b, 0), right: shares.slice(neutral < 0 ? half : half + 1).reduce((a, b) => a + b, 0), middle };
  });
  const cells = people.flatMap((_, row) => scale.map((_, i) => ({ row, i })));
  const { active, setActive, svgProps } = useActive(cells.length);
  const tone = (i: number) => {
    if (i === neutral) return tint("var(--yay-color-fg-muted)", 34);
    const steps = half, far = i < half ? half - i : i - (scale.length - half) + 1;
    return tint(i < half ? color(1) : color(0), steps === 1 ? 100 : 45 + (55 * (far - 1)) / (steps - 1));
  };
  const narrow = w < 460, labels = narrow ? 0 : labelWidth(rows.map((r) => r.label), w * 0.34), side = 42;
  const toLeft = Math.max(0, ...people.map((p) => p.left + p.middle)), toRight = Math.max(0.01, ...people.map((p) => p.right + p.middle));
  const unit = (w - labels - side * 2) / (toLeft + toRight), mid = labels + side + toLeft * unit;
  const tall = narrow ? 58 : 40, top = (i: number) => i * tall + (narrow ? 24 : 7);
  const from = (row: number, i: number) => mid + (people[row]!.shares.slice(0, i).reduce((a, b) => a + b, 0) - people[row]!.left - people[row]!.middle) * unit;
  const act = active === null ? null : cells[active] ?? null;
  return (
    <ChartFrame
      slot="opinion-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      legend={scale.map((label, i) => ({ label, color: tone(i) }))}
      table={{ head: ["Question", ...scale], rows: people.map((p) => [p.label, ...p.shares.map((s) => pct.format(s))]) }}
      readout={act ? <Readout swatch={tone(act.i)} label={scale[act.i]!} value={pct.format(people[act.row]!.shares[act.i]!)} sub={people[act.row]!.label} /> : null}
      at={act ? { x: from(act.row, act.i) + (people[act.row]!.shares[act.i]! * unit) / 2, y: top(act.row) } : undefined}
      {...props}
    >
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={`${title}. ${people.map((p) => `${p.label}: ${p.shares.map((s, i) => `${scale[i]} ${pct.format(s)}`).join(", ")}`).join(". ")}.`} viewBox={`0 0 ${w} ${people.length * tall}`} width="100%" height={people.length * tall} className={focusSvg} {...svgProps}>
          {people.map((p, row) => (
            <g key={p.label}>
              <text x={0} y={narrow ? row * tall + 17 : top(row) + 17} className="fill-fg text-[13px] font-semibold">{cut(p.label, narrow ? w : labels - 8)}</text>
              {p.shares.map((s, i) => (s ? <rect key={i} x={from(row, i) + 1} y={top(row)} width={Math.max(1, s * unit - 2)} height={26} rx={3} fill={tone(i)} opacity={!act || (act.row === row && act.i === i) ? 1 : 0.4} style={fade} onPointerEnter={() => setActive(row * scale.length + i)} /> : null))}
              <text suppressHydrationWarning x={from(row, 0) - 6} y={top(row) + 17} textAnchor="end" className="fill-fg text-[12px] font-semibold tabular-nums">{pct.format(p.left)}</text>
              <text suppressHydrationWarning x={mid + (p.middle + p.right) * unit + 6} y={top(row) + 17} className="fill-fg text-[12px] font-semibold tabular-nums">{pct.format(p.right)}</text>
            </g>
          ))}
          {/* on a phone the question sits above its bar, so the line skips it */}
          <path d={narrow ? people.map((_, row) => `M${mid} ${top(row) - 3}v32`).join("") : `M${mid} 0V${people.length * tall}`} className="stroke-fg" strokeWidth={1.5} strokeDasharray="2 4" pointerEvents="none" />
        </svg>
      </div>
    </ChartFrame>
  );
};

/* ---- MiniCharts -------------------------------------------------------------- */

export interface MiniChartsProps extends ChartBase {
  /** The moments along the bottom, shared by all. */
  labels: string[];
  data: { label: string; values: number[] }[];
  /** Give each its own height scale, to compare shapes and not sizes. */
  ownScale?: boolean;
}

/** MiniCharts: one small chart each, on the same scale, when one big chart would be a tangle of lines. */
export const MiniCharts = ({ labels, data, ownScale = false, title, description, valueFormat, locale, showTableToggle, className, ...props }: MiniChartsProps) => {
  const fmt = useFmt(locale, valueFormat);
  const { active, setActive, svgProps } = useActive(labels.length);
  const { ref, w } = useWidth(560);
  // as many as fit, but rather a full last row than one more in a row
  const most = Math.max(1, Math.floor((w + 20) / 150)), full = Array.from({ length: most }, (_, i) => most - i).find((c) => c > most / 2 && data.length % c === 0);
  const all = data.flatMap((d) => d.values), n = Math.max(1, labels.length - 1);
  const at = active ?? labels.length - 1;
  return (
    <ChartFrame
      slot="mini-charts"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["Name", ...labels], rows: data.map((d) => [d.label, ...labels.map((_, i) => (d.values[i] === undefined ? "–" : fmt.format(d.values[i])))]) }}
      className={className}
      {...props}
    >
      <div ref={ref} role="img" aria-label={`${title}. ${labels[labels.length - 1] ?? ""}: ${data.map((d) => `${d.label} ${d.values.length ? fmt.format(d.values[d.values.length - 1]!) : "–"}`).join(", ")}.`} className={cn(focusSvg, "grid gap-x-5 gap-y-6")} style={{ gridTemplateColumns: `repeat(${full ?? most}, minmax(0, 1fr))` }} {...svgProps}>
        {data.map((d) => {
          const own = ownScale ? d.values : all, high = Math.max(...own, 0), low = Math.min(...own, 0), y = (v: number) => 3 + (1 - (v - low) / (high - low || 1)) * 50, x = (i: number) => (i / n) * 100;
          const line = d.values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join("");
          return (
            <div key={d.label} className="flex min-w-0 flex-col gap-1" onPointerMove={(e) => { const box = e.currentTarget.getBoundingClientRect(); setActive(Math.min(labels.length - 1, Math.max(0, Math.round(((e.clientX - box.left) / box.width) * n)))); }}>
              <span className="flex items-baseline justify-between gap-2 text-sm">
                <span className="truncate text-fg-muted">{d.label}</span>
                <span suppressHydrationWarning className="font-semibold tabular-nums">{d.values[at] === undefined ? "–" : fmt.format(d.values[at])}</span>
              </span>
              <span dir="ltr" className="relative block h-14">
                <svg viewBox="0 0 100 56" preserveAspectRatio="none" aria-hidden="true" className="size-full overflow-visible">
                  <line x1={0} x2={100} y1={y(0)} y2={y(0)} className="stroke-line" vectorEffect="non-scaling-stroke" />
                  {d.values.length ? <path d={`${line}L${x(d.values.length - 1)},${y(0)}L0,${y(0)}Z`} fill={color(0)} opacity={0.14} /> : null}
                  <path d={line} fill="none" stroke={color(0)} strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                </svg>
                {active !== null && d.values[active] !== undefined ? (
                  <>
                    <span aria-hidden="true" className="absolute inset-y-0 w-px bg-fg-muted" style={{ left: `${x(active)}%` }} />
                    <span aria-hidden="true" className="absolute size-2.5 -translate-1/2 rounded-full border-2 border-surface" style={{ left: `${x(active)}%`, top: y(d.values[active]), background: color(0) }} />
                  </>
                ) : null}
              </span>
            </div>
          );
        })}
      </div>
      <p role="status" className="m-0 mt-3 min-h-5 text-sm text-fg-muted">{active === null ? `${labels[0] ?? ""} – ${labels[labels.length - 1] ?? ""}` : labels[active]}</p>
    </ChartFrame>
  );
};
