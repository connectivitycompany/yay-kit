"use client";

import { useMemo } from "react";
import { ChartFrame, axisTexts, Readout, color, cut, focusSvg, labelWidth, ticks, tint, useActive, useFmt, useWidth, type ChartBase } from "./charts";
import { useLocale } from "./i18n";

/** Waterfall, Candlestick and Forecast: money and numbers over time. Same rules as the other charts. */

/** A little of the text colour keeps pale greens and reds readable. */
const UP = "color-mix(in oklab, var(--yay-color-success) 72%, var(--yay-color-fg))";
const DOWN = "var(--yay-color-danger)";
const axis = "fill-fg-muted text-[12px] tabular-nums";
const fade = { transition: "opacity 300ms" };

const spanOf = (values: number[], want = 4) => {
  const steps = ticks(Math.min(...values), Math.max(...values), want);
  return { steps, low: steps[0]!, high: steps[steps.length - 1]! };
};

/* ---- WaterfallChart ---------------------------------------------------------- */

export interface WaterfallStep {
  label: string;
  /** What this step adds, or takes away when it's below zero. */
  value?: number;
  /** A bar from zero: the start, a subtotal or the end. Without a value it's the sum so far. */
  total?: boolean;
}

export interface WaterfallChartProps extends ChartBase {
  steps: WaterfallStep[];
  height?: number;
}

/** WaterfallChart: how a number got from here to there, one step at a time. */
export const WaterfallChart = ({ steps, title, description, valueFormat, locale, height = 300, showTableToggle, ...props }: WaterfallChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const short = useFmt(locale, useMemo(() => ({ ...valueFormat, notation: "compact" as const, maximumFractionDigits: 1 }), [valueFormat]));
  const signed = useFmt(locale, useMemo(() => ({ ...valueFormat, notation: "compact" as const, maximumFractionDigits: 1, signDisplay: "exceptZero" as const }), [valueFormat]));
  const { ref, w } = useWidth(560);
  const { active, setActive, svgProps } = useActive(steps.length);
  let sum = 0;
  const bars = steps.map(({ label, value, total = false }) => {
    const from = total ? 0 : sum;
    sum = total ? value ?? sum : sum + (value ?? 0);
    return { label, total, value: total ? sum : value ?? 0, from, to: sum };
  });
  const { steps: grid, low, high } = spanOf([0, ...bars.flatMap((b) => [b.from, b.to])]);
  const tone = (b: (typeof bars)[number]) => (b.total ? "var(--yay-color-fg-muted)" : b.value < 0 ? DOWN : UP);
  const text = (b: (typeof bars)[number]) => (b.total ? short.format(b.value) : signed.format(b.value));
  const act = active === null ? null : bars[active] ?? null;
  // too many steps for the width: lay them down as rows
  const rows = w / Math.max(1, bars.length) < 66;
  const beside = axisTexts(grid, short.resolvedOptions().locale, valueFormat);
  const pad = { l: 14 + Math.max(...beside.map((t) => t.length)) * 7.5, t: 24, b: 28 };
  const band = (w - pad.l) / Math.max(1, bars.length);
  const y = (v: number) => pad.t + ((high - v) / (high - low)) * (height - pad.t - pad.b);
  const labels = labelWidth(bars.map((b) => b.label), w * 0.36);
  const room = 58;
  const x = (v: number) => labels + ((v - low) / (high - low)) * (w - labels - room);
  const at = active === null || !act ? undefined : rows ? { x: x((act.from + act.to) / 2), y: active * 34 + 2 } : { x: pad.l + band * (active + 0.5), y: y(Math.max(act.from, act.to)) - 16 };
  const tall = rows ? bars.length * 34 + 4 : height;
  return (
    <ChartFrame
      slot="waterfall-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["Step", "Change", "Result"], rows: bars.map((b) => [b.label, b.total ? "–" : fmt.format(b.value), fmt.format(b.to)]) }}
      readout={act ? <Readout label={act.label} value={fmt.format(act.value)} sub={act.total ? undefined : `→ ${fmt.format(act.to)}`} /> : null}
      at={at}
      {...props}
    >
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={`${title}. ${bars.map((b) => `${b.label} ${fmt.format(b.value)}`).join(", ")}.`} viewBox={`0 0 ${w} ${tall}`} width="100%" height={tall} className={focusSvg} {...svgProps}>
          {rows ? null : grid.map((t, i) => (
            <g key={t}>
              <line x1={pad.l} x2={w} y1={y(t)} y2={y(t)} className={t === 0 ? "stroke-fg-muted" : "stroke-line"} />
              <text suppressHydrationWarning x={pad.l - 9} y={y(t) + 4} textAnchor="end" className={axis}>{beside[i]}</text>
            </g>
          ))}
          {rows ? <line x1={x(0)} x2={x(0)} y1={0} y2={tall} className="stroke-line" /> : null}
          {bars.map((b, i) => {
            const top = Math.max(b.from, b.to), low = Math.min(b.from, b.to), last = i === bars.length - 1;
            const look = { opacity: active === null || active === i ? 1 : 0.4, style: fade };
            return rows ? (
              <g key={i} onPointerEnter={() => setActive(i)}>
                <rect x={0} y={i * 34} width={w} height={34} fill="transparent" />
                <text x={0} y={i * 34 + 21} className={b.total ? "fill-fg text-[13px] font-bold" : "fill-fg text-[13px]"}>{cut(b.label, labels - 8)}</text>
                <rect x={x(low)} y={i * 34 + 7} width={Math.max(2, x(top) - x(low))} height={20} rx={3} fill={tone(b)} {...look} />
                {last ? null : <line x1={x(b.to)} x2={x(b.to)} y1={i * 34 + 27} y2={(i + 1) * 34 + 7} className="stroke-fg-muted" />}
                <text suppressHydrationWarning x={x(top) + 6} y={i * 34 + 21} className="fill-fg text-[12px] font-semibold tabular-nums">{text(b)}</text>
              </g>
            ) : (
              <g key={i} onPointerEnter={() => setActive(i)}>
                <rect x={pad.l + band * i} y={0} width={band} height={height} fill="transparent" />
                <rect x={pad.l + band * i + band / 2 - Math.min(24, band * 0.34)} y={y(top)} width={Math.min(48, band * 0.68)} height={Math.max(2, y(low) - y(top))} rx={3} fill={tone(b)} {...look} />
                {last ? null : <line x1={pad.l + band * i + band / 2 + Math.min(24, band * 0.34)} x2={pad.l + band * (i + 1) + band / 2 - Math.min(24, band * 0.34)} y1={y(b.to)} y2={y(b.to)} className="stroke-fg-muted" />}
                <text suppressHydrationWarning x={pad.l + band * (i + 0.5)} y={y(top) - 7} textAnchor="middle" className="fill-fg text-[12px] font-semibold tabular-nums">{text(b)}</text>
                <text x={pad.l + band * (i + 0.5)} y={height - 8} textAnchor="middle" className={b.total ? "fill-fg text-[12px] font-bold" : "fill-fg-muted text-[12px]"}>{cut(b.label, band - 4)}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </ChartFrame>
  );
};

/* ---- CandlestickChart -------------------------------------------------------- */

export interface Candlestick {
  /** A day, "2026-12-30", or a full ISO time. */
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface CandlestickChartProps extends ChartBase {
  data: Candlestick[];
  dateFormat?: Intl.DateTimeFormatOptions;
  volumeLabel?: string;
  height?: number;
}

const dayAndMonth: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

/** CandlestickChart: where a price opened, closed and went in between. Hollow went up, solid went down. */
export const CandlestickChart = ({ data, title, description, valueFormat, locale: localeProp, dateFormat = dayAndMonth, volumeLabel = "Volume", height = 320, showTableToggle, ...props }: CandlestickChartProps) => {
  const fmt = useFmt(localeProp, valueFormat);
  const count = useFmt(localeProp, useMemo(() => ({ notation: "compact" as const, maximumFractionDigits: 1 }), []));
  const pct = useFmt(localeProp, useMemo(() => ({ style: "percent" as const, maximumFractionDigits: 1, signDisplay: "exceptZero" as const }), []));
  const locale = useLocale(localeProp);
  // a plain day has no time zone, so it mustn't move to the day before
  const day = (iso: string) => new Date(iso).toLocaleDateString(locale, iso.includes("T") ? dateFormat : { ...dateFormat, timeZone: "UTC" });
  const { ref, w } = useWidth(600);
  const { active, setActive, svgProps } = useActive(data.length);
  const { steps: grid, low, high } = spanOf(data.length ? data.flatMap((d) => [d.low, d.high]) : [0, 1], 5);
  const most = Math.max(0, ...data.map((d) => d.volume ?? 0));
  const pad = { r: 16 + Math.max(...grid.map((t) => fmt.format(t).length), data.length ? fmt.format(data[data.length - 1]!.close).length : 0) * 7.2, t: 10, b: 26 };
  const floor = height - pad.b, plot = floor - pad.t - (most ? 52 : 0);
  const band = (w - pad.r) / Math.max(1, data.length), body = Math.max(1, Math.min(14, band * 0.66));
  const x = (i: number) => band * (i + 0.5), y = (v: number) => pad.t + ((high - v) / (high - low)) * plot;
  const act = active === null ? null : data[active] ?? null, last = data[data.length - 1];
  const every = Math.max(1, Math.ceil(data.length / Math.max(1, Math.floor((w - pad.r) / 74))));
  return (
    <ChartFrame
      slot="candlestick-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["Date", "Open", "High", "Low", "Close", ...(most ? [volumeLabel] : [])], rows: data.map((d) => [day(d.date), ...[d.open, d.high, d.low, d.close].map((v) => fmt.format(v)), ...(most ? [d.volume === undefined ? "–" : count.format(d.volume)] : [])]) }}
      readout={act ? (
        <Readout label={day(act.date)} value={`${fmt.format(act.close)} ${act.open ? pct.format(act.close / act.open - 1) : ""}`} sub={`${fmt.format(act.low)} – ${fmt.format(act.high)}${act.volume === undefined ? "" : ` · ${count.format(act.volume)}`}`} />
      ) : null}
      at={act && active !== null ? { x: x(active), y: y(act.high) } : undefined}
      {...props}
    >
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={`${title}. ${data.length && last ? `${day(data[0]!.date)} ${fmt.format(data[0]!.open)}, ${day(last.date)} ${fmt.format(last.close)}.` : ""}`} viewBox={`0 0 ${w} ${height}`} width="100%" height={height} className={focusSvg} {...svgProps}>
          {grid.map((t) => (
            <g key={t}>
              <line x1={0} x2={w - pad.r} y1={y(t)} y2={y(t)} className="stroke-line" />
              {last && Math.abs(y(t) - y(last.close)) < 15 ? null : <text suppressHydrationWarning x={w - pad.r + 9} y={y(t) + 4} className={axis}>{fmt.format(t)}</text>}
            </g>
          ))}
          {data.map((d, i) => (i % every ? null : <text suppressHydrationWarning key={d.date} x={Math.max(0, x(i))} y={height - 6} textAnchor={x(i) < 24 ? "start" : "middle"} className={axis}>{day(d.date)}</text>))}
          {data.map((d, i) => {
            const up = d.close >= d.open, tone = up ? UP : DOWN, top = y(Math.max(d.open, d.close)), tall = Math.max(1.5, Math.abs(y(d.open) - y(d.close)));
            return (
              <g key={d.date} onPointerEnter={() => setActive(i)} opacity={active === null || active === i ? 1 : 0.4} style={fade}>
                <rect x={band * i} y={0} width={band} height={floor} fill="transparent" />
                <path d={`M${x(i)},${y(d.high)}V${top}M${x(i)},${top + tall}V${y(d.low)}`} stroke={tone} strokeWidth={1.5} />
                <rect x={x(i) - body / 2} y={top} width={body} height={tall} rx={1.5} fill={up && body > 4 ? "var(--yay-color-surface)" : tone} stroke={tone} strokeWidth={1.5} />
                {most && d.volume ? <rect x={x(i) - body / 2} y={floor - (d.volume / most) * 38} width={body} height={(d.volume / most) * 38} fill={tint(tone, 45)} /> : null}
              </g>
            );
          })}
          {last ? (
            <g pointerEvents="none">
              <line x1={0} x2={w - pad.r} y1={y(last.close)} y2={y(last.close)} className="stroke-fg" strokeDasharray="2 4" />
              <rect x={w - pad.r + 3} y={y(last.close) - 10} width={pad.r - 3} height={20} rx={5} className="fill-fg" />
              <text suppressHydrationWarning x={w - pad.r + 9} y={y(last.close) + 4} className="fill-surface text-[12px] font-bold tabular-nums">{fmt.format(last.close)}</text>
            </g>
          ) : null}
        </svg>
      </div>
    </ChartFrame>
  );
};

/* ---- ForecastChart ----------------------------------------------------------- */

export interface ForecastPoint {
  label: string;
  /** What really happened. */
  value?: number;
  /** What you expect. */
  forecast?: number;
  /** The range it will probably land in. */
  low?: number;
  high?: number;
}

export interface ForecastChartProps extends ChartBase {
  data: ForecastPoint[];
  valueLabel?: string;
  forecastLabel?: string;
  rangeLabel?: string;
  height?: number;
}

/** ForecastChart: what happened, what you expect next, and how sure you are. */
export const ForecastChart = ({ data, title, description, valueFormat, locale, valueLabel = "So far", forecastLabel = "Expected", rangeLabel = "Likely range", height = 300, showTableToggle, ...props }: ForecastChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const short = useFmt(locale, useMemo(() => ({ ...valueFormat, notation: "compact" as const, maximumFractionDigits: 1 }), [valueFormat]));
  const { ref, w } = useWidth(560);
  const { active, setActive, svgProps } = useActive(data.length);
  const now = data.findLastIndex((d) => d.value !== undefined);
  const known = data.flatMap((d) => [d.value, d.forecast, d.low, d.high]).filter((v) => v !== undefined);
  const { steps: grid, low, high } = spanOf([0, ...known]);
  const beside = axisTexts(grid, short.resolvedOptions().locale, valueFormat);
  const pad = { l: 14 + Math.max(...beside.map((t) => t.length)) * 7.5, r: 14, t: 12, b: 28 };
  const x = (i: number) => pad.l + (i / Math.max(1, data.length - 1)) * (w - pad.l - pad.r), y = (v: number) => pad.t + ((high - v) / (high - low)) * (height - pad.t - pad.b);
  const line = (points: [number, number][]) => points.map(([i, v], n) => `${n ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const past = data.flatMap((d, i): [number, number][] => (d.value === undefined ? [] : [[i, d.value]]));
  // the expected line starts where the real one stops
  const start: [number, number][] = now >= 0 ? [[now, data[now]!.value!]] : [];
  const ahead = [...start, ...data.flatMap((d, i): [number, number][] => (i > now && d.forecast !== undefined ? [[i, d.forecast]] : []))];
  const range = data.flatMap((d, i) => (i > now && d.low !== undefined && d.high !== undefined ? [{ i, low: d.low, high: d.high }] : []));
  const band = range.length ? `${line([...start, ...range.map((r): [number, number] => [r.i, r.high])])}${line([...range.map((r): [number, number] => [r.i, r.low]).reverse(), ...start]).replace("M", "L")}Z` : "";
  const act = active === null ? null : data[active] ?? null, value = act?.value ?? act?.forecast;
  const every = Math.max(1, Math.ceil(data.length / Math.max(1, Math.floor((w - pad.l) / 58))));
  const step = (w - pad.l - pad.r) / Math.max(1, data.length - 1);
  return (
    <ChartFrame
      slot="forecast-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      legend={[{ label: valueLabel, color: color(0), look: "line" }, { label: forecastLabel, color: color(0), look: "dashed" }, ...(range.length ? [{ label: rangeLabel, color: tint(color(0), 26) }] : [])]}
      table={{ head: ["When", valueLabel, forecastLabel, rangeLabel], rows: data.map((d) => [d.label, d.value === undefined ? "–" : fmt.format(d.value), d.forecast === undefined ? "–" : fmt.format(d.forecast), d.low === undefined || d.high === undefined ? "–" : `${fmt.format(d.low)} – ${fmt.format(d.high)}`]) }}
      readout={act && value !== undefined ? <Readout label={act.label} value={fmt.format(value)} sub={act.value !== undefined ? valueLabel : act.low !== undefined && act.high !== undefined ? `${fmt.format(act.low)} – ${fmt.format(act.high)}` : forecastLabel} /> : null}
      at={active !== null && value !== undefined ? { x: x(active), y: y(value) } : undefined}
      {...props}
    >
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={`${title}. ${now >= 0 ? `${data[now]!.label}: ${fmt.format(data[now]!.value!)}.` : ""} ${ahead.length > 1 ? `${forecastLabel}, ${data[ahead[ahead.length - 1]![0]]!.label}: ${fmt.format(ahead[ahead.length - 1]![1])}.` : ""}`} viewBox={`0 0 ${w} ${height}`} width="100%" height={height} className={focusSvg} {...svgProps}>
          {grid.map((t, i) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} className="stroke-line" />
              <text suppressHydrationWarning x={pad.l - 9} y={y(t) + 4} textAnchor="end" className={axis}>{beside[i]}</text>
            </g>
          ))}
          {data.map((d, i) => (i % every ? null : <text key={i} x={x(i)} y={height - 7} textAnchor={i === data.length - 1 ? "end" : i ? "middle" : "start"} className={axis}>{d.label}</text>))}
          {band ? <path d={band} fill={color(0)} opacity={0.18} /> : null}
          <path d={line(ahead)} fill="none" stroke={color(0)} strokeWidth={2.5} strokeDasharray="6 6" />
          <path d={line(past)} fill="none" stroke={color(0)} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          {now >= 0 ? <circle cx={x(now)} cy={y(data[now]!.value!)} r={5} fill={color(0)} className="stroke-surface" strokeWidth={2} /> : null}
          {active !== null && value !== undefined ? (
            <g pointerEvents="none">
              <line x1={x(active)} x2={x(active)} y1={pad.t} y2={height - pad.b} className="stroke-fg-muted" />
              <circle cx={x(active)} cy={y(value)} r={6} fill={color(0)} className="stroke-surface" strokeWidth={2} />
            </g>
          ) : null}
          {data.map((_, i) => <rect key={i} x={x(i) - step / 2} y={0} width={Number.isFinite(step) ? step : w} height={height} fill="transparent" onPointerEnter={() => setActive(i)} />)}
        </svg>
      </div>
    </ChartFrame>
  );
};
