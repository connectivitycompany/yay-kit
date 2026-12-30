"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { ChartFrame, Readout, color, focusSvg, ticks, useActive, useFmt, useWidth, type ChartBase } from "./charts";
import { useCalm } from "./motion/hooks";

/** The page is drawn on the server first, where layout effects only warn. */
const useDraw = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface LiveChartProps extends ChartBase {
  /** The newest number. Change it as often as you like; the chart looks at it once per `every`. */
  value: number;
  /** Milliseconds between two points. */
  every?: number;
  /** How far back it goes. */
  seconds?: number;
  /** What came before, oldest first, so it doesn't start empty. */
  history?: number[];
  /** The top of the scale. Without it, the scale follows the numbers. */
  max?: number;
  /** Draws a line, and says so when the number is above it. */
  limit?: number;
  limitLabel?: string;
  overLabel?: string;
  pauseLabel?: string;
  resumeLabel?: string;
  height?: number;
}

/** LiveChart: a number that keeps coming in, such as visitors right now or requests per second. */
export const LiveChart = ({ value, every = 1000, seconds = 60, history = [], max, limit, limitLabel = "Limit", overLabel = "Above the limit", pauseLabel = "Pause", resumeLabel = "Continue", height = 200, title, description, valueFormat, locale, showTableToggle = false, ...props }: LiveChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const ago = useMemo(() => new Intl.RelativeTimeFormat(fmt.resolvedOptions().locale, { numeric: "auto", style: "short" }), [fmt]);
  const { ref, w } = useWidth(560);
  const calm = useCalm();
  const size = Math.max(3, Math.round((seconds * 1000) / every) + 1);
  const [points, setPoints] = useState(() => [...history, value].slice(-size - 1));
  const [paused, setPaused] = useState(false);
  const latest = useRef(value);
  const strip = useRef<SVGGElement>(null);
  const clip = useId();
  useEffect(() => {
    latest.current = value;
  }, [value]);
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setPoints((old) => [...old, latest.current].slice(-size - 1)), every);
    return () => clearInterval(timer);
  }, [paused, every, size]);
  const { active, setActive, svgProps } = useActive(points.length);
  const high = max ?? Math.max(...points, limit ?? 0, 1);
  const grid = ticks(0, high, 3), top = max ?? grid[grid.length - 1]!;
  const pad = { l: 14 + Math.max(...grid.map((t) => fmt.format(t).length)) * 7.5, t: 14, b: 8 };
  const step = (w - pad.l) / (size - 1);
  const x = (i: number) => w - (points.length - 1 - i) * step, y = (v: number) => pad.t + (1 - Math.min(v, top) / top) * (height - pad.t - pad.b);
  const line = points.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  // each new point waits just outside and the strip slides over to it, so the line flows and doesn't tick
  useDraw(() => {
    if (calm || paused || points.length < 2) return;
    const slide = strip.current?.animate?.([{ transform: `translateX(${step}px)` }, { transform: "none" }], { duration: every, easing: "linear" });
    return () => slide?.cancel();
  }, [points, calm, paused, step, every]);
  const now = points[points.length - 1]!, over = limit !== undefined && now > limit;
  const act = active === null ? undefined : points[active];
  const time = (i: number) => ago.format(-Math.round(((points.length - 1 - i) * every) / 1000), "second");
  return (
    <ChartFrame
      slot="live-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["When", "Value"], rows: points.map((v, i) => [time(i), fmt.format(v)]).reverse() }}
      readout={act !== undefined && active !== null ? <Readout label={time(active)} value={fmt.format(act)} /> : null}
      at={act !== undefined && active !== null ? { x: x(active), y: 48 + y(act) } : undefined}
      {...props}
    >
      <div className="flex h-12 items-center justify-between gap-3">
        <span className="flex flex-wrap items-baseline gap-x-3">
          <span suppressHydrationWarning className="font-display text-3xl font-extrabold leading-none tabular-nums">{fmt.format(now)}</span>
          <span role="status" className="text-sm font-semibold text-danger">{over ? overLabel : ""}</span>
        </span>
        <button type="button" onClick={() => setPaused(!paused)} className="min-h-9 min-w-0 cursor-pointer wrap-anywhere rounded-[10px] border-2 border-line bg-surface px-3 text-sm font-semibold outline-none transition-colors duration-300 hover:border-fg-muted focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
          {paused ? resumeLabel : pauseLabel}
        </button>
      </div>
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={title} viewBox={`0 0 ${w} ${height}`} width="100%" height={height} className={cn(focusSvg, "overflow-hidden")} {...svgProps} onPointerMove={(e) => { const box = e.currentTarget.getBoundingClientRect(); setActive(Math.min(points.length - 1, Math.max(0, points.length - 1 - Math.round((box.right - e.clientX) / (box.width / w) / step)))); }}>
          <clipPath id={clip}><rect x={pad.l} y={0} width={w - pad.l} height={height} /></clipPath>
          {grid.filter((t) => t <= top).map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w} y1={y(t)} y2={y(t)} className={t ? "stroke-line" : "stroke-fg-muted"} />
              <text suppressHydrationWarning x={pad.l - 9} y={y(t) + 4} textAnchor="end" className="fill-fg-muted text-[12px] tabular-nums">{fmt.format(t)}</text>
            </g>
          ))}
          <g clipPath={`url(#${clip})`}>
            <g ref={strip}>
              <path d={`${line}L${w},${y(0)}L${x(0)},${y(0)}Z`} fill={color(0)} opacity={0.16} />
              <path d={line} fill="none" stroke={color(0)} strokeWidth={2.5} strokeLinejoin="round" />
              {act !== undefined && active !== null ? <circle cx={x(active)} cy={y(act)} r={5} fill={color(0)} className="stroke-surface" strokeWidth={2} /> : null}
            </g>
          </g>
          {limit === undefined ? null : (
            <g pointerEvents="none">
              <line x1={pad.l} x2={w} y1={y(limit)} y2={y(limit)} stroke="var(--yay-color-danger)" strokeWidth={2} strokeDasharray="6 5" />
              <text suppressHydrationWarning x={pad.l + 4} y={y(limit) - 6} className="fill-fg text-[12px] font-semibold tabular-nums">{limitLabel} {fmt.format(limit)}</text>
            </g>
          )}
        </svg>
      </div>
    </ChartFrame>
  );
};
