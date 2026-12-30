"use client";

import { type PointerEvent as ReactPointerEvent } from "react";
import { ChartFrame, axisTexts, color, cut, focusSvg, labelWidth, ticks, useActive, useFmt, useWidth, type ChartBase } from "./charts";

export interface LineSeries {
  label: string;
  /** One per label. Use null where a number is missing: the line leaves a gap. */
  values: (number | null)[];
  /** For what you compare with, such as last year or a plan. */
  dashed?: boolean;
}

export interface LineChartProps extends ChartBase {
  /** The moments, left to right. */
  labels: string[];
  /** Up to five lines. For more, MiniCharts is easier to read. */
  series: LineSeries[];
  curve?: "straight" | "smooth" | "step";
  /** A dot on every number. */
  points?: boolean;
  /** Start the scale at zero, so heights can be compared too. */
  fromZero?: boolean;
  /** A line to reach, or to stay under. */
  goal?: { value: number; label: string };
  height?: number;
}

type Point = [x: number, y: number];

/** Smooth, but never higher or lower than the numbers themselves. */
const smooth = (p: Point[]) => {
  const slope = p.slice(1).map(([x, y], i) => (y - p[i]![1]) / (x - p[i]![0]));
  const lean = p.map((_, i) => {
    const a = slope[i - 1], b = slope[i];
    if (a === undefined || b === undefined) return a ?? b ?? 0;
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return p.slice(1).map(([x, y], i) => {
    const [px, py] = p[i]!, third = (x - px) / 3;
    return `C${px + third},${py + lean[i]! * third} ${x - third},${y - lean[i + 1]! * third} ${x},${y}`;
  }).join("");
};

const draw = (p: Point[], curve: LineChartProps["curve"]) =>
  `M${p[0]!.join()}${curve === "smooth" ? smooth(p) : p.slice(1).map(([x, y]) => (curve === "step" ? `H${x}V${y}` : `L${x},${y}`)).join("")}`;

/** LineChart: how numbers change over time, one line each. */
export const LineChart = ({ labels, series, curve = "straight", points = false, fromZero = false, goal, height = 300, title, description, valueFormat, locale, showTableToggle, ...props }: LineChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const { ref, w } = useWidth(640);
  const { active, setActive, svgProps } = useActive(labels.length);
  const known = [...series.flatMap((s) => s.values.slice(0, labels.length)).filter((v) => v !== null), ...(goal ? [goal.value] : []), ...(fromZero ? [0] : [])];
  const grid = ticks(known.length ? Math.min(...known) : 0, known.length ? Math.max(...known) : 1, 4);
  const beside = axisTexts(grid, fmt.resolvedOptions().locale, valueFormat);
  const low = grid[0]!, high = grid[grid.length - 1]!;
  // with room, every line has its name at its end; without, there's a legend
  const named = series.length > 1 && w >= 480;
  const left = Math.max(...beside.map((t) => t.length)) * 7 + 12, right = named ? labelWidth(series.map((s) => s.label), w * 0.28) + 24 : 10, bottom = height - 28;
  const x = (i: number) => left + (labels.length > 1 ? i / (labels.length - 1) : 0.5) * (w - left - right);
  const y = (v: number) => 16 + ((high - v) / (high - low)) * (bottom - 16);

  const lines = series.map((s) => {
    const runs: Point[][] = [[]];
    labels.forEach((_, i) => {
      const v = s.values[i] ?? null;
      if (v === null) runs.push([]);
      else runs[runs.length - 1]!.push([x(i), y(v)]);
    });
    return runs.filter((r) => r.length);
  });
  // names that would touch are pushed apart, and stay inside the chart
  const names = lines.flatMap((runs, i) => (runs.length ? [{ i, y: runs[runs.length - 1]!.at(-1)![1] }] : [])).sort((a, b) => a.y - b.y);
  names.forEach((n, k) => k && (n.y = Math.max(n.y, names[k - 1]!.y + 17)));
  for (let k = names.length - 1, most = bottom; k >= 0; k--, most -= 17) names[k]!.y = Math.min(names[k]!.y, most);

  const every = Math.max(1, Math.ceil((Math.max(0, ...labels.map((l) => l.length)) * 7 + 14) / ((w - left - right) / Math.max(1, labels.length - 1))));
  const last = (s: LineSeries) => s.values.slice(0, labels.length).findLast((v) => v !== null) ?? null;
  const now = active === null ? [] : series.flatMap((s, i) => (typeof s.values[active] === "number" ? [{ i, label: s.label, value: s.values[active] }] : []));
  const follow = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!labels.length) return;
    const at = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setActive(Math.min(labels.length - 1, Math.max(0, Math.round(((at - left) / Math.max(1, w - left - right)) * (labels.length - 1)))));
  };

  return (
    <ChartFrame
      slot="line-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      legend={series.length > 1 && !named ? series.map((s, i) => ({ label: s.label, color: color(i), look: s.dashed ? "dashed" : "line" })) : undefined}
      table={{ head: ["", ...series.map((s) => s.label)], rows: labels.map((l, i) => [l, ...series.map((s) => (typeof s.values[i] === "number" ? fmt.format(s.values[i]) : "–"))]) }}
      readout={
        active === null ? null : (
          <span className="flex flex-col gap-0.5">
            <span className="text-fg-muted">{labels[active]}</span>
            {now.length ? now.map((n) => (
              <span key={n.i} className="flex items-center justify-between gap-3">
                {series.length > 1 ? <span className="flex min-w-0 items-center gap-1.5"><span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ background: color(n.i) }} /><span className="truncate">{n.label}</span></span> : null}
                <span className="font-semibold tabular-nums">{fmt.format(n.value)}</span>
              </span>
            )) : "–"}
          </span>
        )
      }
      at={active === null ? undefined : { x: x(active), y: now.length ? Math.min(...now.map((n) => y(n.value))) : bottom / 2 }}
      roomy={series.length > 1}
      {...props}
    >
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={`${title}. ${series.map((s) => { const v = last(s); return `${s.label}: ${v === null ? "–" : fmt.format(v)}`; }).join(", ")}.`} viewBox={`0 0 ${w} ${height}`} width="100%" height={height} className={focusSvg} {...svgProps} onPointerMove={follow} onPointerDown={follow}>
          <rect width={w} height={height} fill="transparent" />
          {grid.map((t, i) => (
            <g key={t}>
              <line x1={left} x2={w - right} y1={y(t)} y2={y(t)} className={t === 0 && low < 0 ? "stroke-fg-muted" : "stroke-line"} />
              <text suppressHydrationWarning x={left - 8} y={y(t) + 4} textAnchor="end" className="fill-fg-muted text-[12px] tabular-nums">{beside[i]}</text>
            </g>
          ))}
          {labels.map((l, i) => (i % every ? null : <text key={i} x={x(i)} y={height - 8} textAnchor={labels.length > 1 && i === 0 ? "start" : i === labels.length - 1 && labels.length > 1 ? "end" : "middle"} className="fill-fg-muted text-[12px]">{l}</text>))}
          {goal ? (
            <g>
              <line x1={left} x2={w - right} y1={y(goal.value)} y2={y(goal.value)} className="stroke-fg" strokeWidth={1.5} strokeDasharray="2 4" />
              <text suppressHydrationWarning x={left + 4} y={y(goal.value) - 6} className="fill-fg text-[12px] font-semibold">{`${goal.label} ${fmt.format(goal.value)}`}</text>
            </g>
          ) : null}
          {active === null ? null : <line x1={x(active)} x2={x(active)} y1={16} y2={bottom} className="stroke-fg-muted" />}
          {lines.map((runs, i) => (
            <g key={i}>
              {runs.map((run, k) => (run.length > 1 ? <path key={k} d={draw(run, curve)} fill="none" stroke={color(i)} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap={series[i]!.dashed ? "butt" : "round"} strokeDasharray={series[i]!.dashed ? "6 5" : undefined} /> : null))}
              {/* a number between two gaps has no line, so it always gets its dot */}
              {runs.flatMap((run) => (points || run.length === 1 ? run : [])).map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r={4} fill={color(i)} className="stroke-surface" strokeWidth={1.5} />)}
            </g>
          ))}
          {now.map((n) => <circle key={n.i} cx={x(active!)} cy={y(n.value)} r={5.5} fill={color(n.i)} className="stroke-surface" strokeWidth={2} />)}
          {named ? names.map((n) => (
            <g key={n.i}>
              <line x1={w - right + 8} x2={w - right + 20} y1={n.y} y2={n.y} stroke={color(n.i)} strokeWidth={3} strokeDasharray={series[n.i]!.dashed ? "4 3" : undefined} />
              <text x={w - right + 25} y={n.y + 4} className="fill-fg text-[13px] font-semibold">{cut(series[n.i]!.label, right - 24)}</text>
            </g>
          )) : null}
        </svg>
      </div>
    </ChartFrame>
  );
};
