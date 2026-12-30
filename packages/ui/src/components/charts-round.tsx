"use client";

import { useMemo } from "react";
import { cn } from "../lib/cn";
import { ChartFrame, Readout, color, cut, focusSvg, tint, useActive, useFmt, useWidth, type ChartBase } from "./charts";
import { useLocale } from "./i18n";

/** Sunburst, Chord and Clock: the ones that go round. */

const TURN = Math.PI * 2;
const fade = { transition: "opacity 300ms" };
const spot = (c: number, r: number, a: number) => `${(c + r * Math.sin(a)).toFixed(2)},${(c - r * Math.cos(a)).toFixed(2)}`;

/** A slice of a ring. Angles start at the top and go clockwise. */
const slice = (c: number, inner: number, outer: number, from: number, to: number) => {
  const end = Math.min(to, from + TURN - 0.0001), big = end - from > Math.PI ? 1 : 0;
  return `M${spot(c, outer, from)}A${outer},${outer} 0 ${big} 1 ${spot(c, outer, end)}L${spot(c, inner, end)}A${inner},${inner} 0 ${big} 0 ${spot(c, inner, from)}Z`;
};

/* ---- SunburstChart ----------------------------------------------------------- */

export interface SunburstItem {
  label: string;
  /** Leave it out when the parts inside add up to it. */
  value?: number;
  children?: SunburstItem[];
}

export interface SunburstChartProps extends ChartBase {
  /** Up to five at the top get a colour each. Three levels fit. */
  items: SunburstItem[];
  totalLabel?: string;
  size?: number;
}

interface Slice {
  path: string[];
  value: number;
  depth: number;
  group: number;
  from: number;
  to: number;
}

const worth = (item: SunburstItem): number => item.value ?? item.children?.reduce((n, c) => n + worth(c), 0) ?? 0;

/** SunburstChart: parts inside parts, from the middle out. */
export const SunburstChart = ({ items, totalLabel = "Total", size = 320, title, description, valueFormat, locale, showTableToggle, ...props }: SunburstChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const pct = useFmt(locale, useMemo(() => ({ style: "percent" as const, maximumFractionDigits: 1 }), []));
  const total = items.reduce((n, i) => n + worth(i), 0);
  const slices: Slice[] = [];
  const add = (list: SunburstItem[], from: number, scale: number, depth: number, path: string[], group: number) => {
    let at = from;
    [...list].filter((i) => worth(i) > 0).sort((a, b) => worth(b) - worth(a)).forEach((item, i) => {
      const to = at + worth(item) * scale, mine = depth ? group : i;
      slices.push({ path: [...path, item.label], value: worth(item), depth, group: mine, from: at, to });
      if (item.children && depth < 2) add(item.children, at, scale, depth + 1, [...path, item.label], mine);
      at = to;
    });
  };
  if (total > 0) add(items, 0, TURN / total, 0, [], 0);
  const { active, setActive, svgProps } = useActive(slices.length);
  const depth = Math.max(0, ...slices.map((s) => s.depth)) + 1;
  const c = size / 2, hole = size * 0.19, ring = (c - 3 - hole) / depth;
  const act = active === null ? null : slices[active] ?? null;
  // a slice stays bright with everything it's part of and everything inside it
  const near = (s: Slice) => !act || s.path.every((p, i) => act.path[i] === undefined || act.path[i] === p);
  return (
    <ChartFrame
      slot="sunburst-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      legend={slices.filter((s) => !s.depth).map((s) => ({ label: s.path[0]!, color: color(s.group), value: pct.format(s.value / total) }))}
      table={{ head: ["Part", "Value", "Share"], rows: slices.map((s) => [s.path.join(" › "), fmt.format(s.value), pct.format(s.value / total)]) }}
      {...props}
    >
      <div className="relative mx-auto" style={{ maxWidth: size }}>
        <svg role="img" aria-label={`${title}. ${totalLabel} ${fmt.format(total)}. ${slices.filter((s) => !s.depth).map((s) => `${s.path[0]} ${pct.format(s.value / total)}`).join(", ")}.`} viewBox={`0 0 ${size} ${size}`} width="100%" className={cn(focusSvg, "h-auto")} {...svgProps}>
          {slices.map((s, i) => (
            <path key={s.path.join("/")} d={slice(c, hole + ring * s.depth, hole + ring * (s.depth + 1), s.from, s.to)} fill={s.depth ? tint(color(s.group), s.depth === 1 ? 66 : 40) : color(s.group)} stroke="var(--yay-color-surface)" strokeWidth={2} strokeLinejoin="round" opacity={near(s) ? 1 : 0.3} style={fade} onPointerEnter={() => setActive(i)} />
          ))}
        </svg>
        <div role="status" className="pointer-events-none absolute inset-0 m-auto flex h-fit w-[34%] flex-col items-center text-center leading-tight">
          <span className="line-clamp-2 max-w-full wrap-anywhere text-xs text-fg-muted">{act ? act.path[act.path.length - 1] : totalLabel}</span>
          <span suppressHydrationWarning className="font-display text-lg font-extrabold tabular-nums">{fmt.format(act?.value ?? total)}</span>
          {act ? <span suppressHydrationWarning className="text-xs text-fg-muted">{pct.format(act.value / total)}</span> : null}
        </div>
      </div>
    </ChartFrame>
  );
};

/* ---- ChordChart -------------------------------------------------------------- */

export interface ChordChartProps extends ChartBase {
  /** What goes from one to the other. Both ways can have their own number. */
  links: { from: string; to: string; value: number }[];
}

/** ChordChart: what moves between a handful of places, both ways. */
export const ChordChart = ({ links: raw, title, description, valueFormat, locale, showTableToggle, ...props }: ChordChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const { ref, w } = useWidth(460);
  const links = raw.filter((l) => l.value > 0);
  const names = [...new Set(links.flatMap((l) => [l.from, l.to]))];
  const size = Math.min(w, 460), room = Math.min(92, Math.max(0, ...names.map((n) => n.length)) * 7 + 14), c = size / 2, r = Math.max(40, c - room);
  const amount = (name: string) => links.reduce((n, l) => n + (l.from === name ? l.value : 0) + (l.to === name ? l.value : 0), 0);
  const gap = names.length > 1 ? 0.05 : 0, scale = (TURN - gap * names.length) / (links.reduce((n, l) => n + l.value * 2, 0) || 1);
  const arcs = names.map((name, i) => {
    const from = names.slice(0, i).reduce((n, other) => n + amount(other) * scale + gap, 0);
    return { name, from, to: from + amount(name) * scale };
  });
  // every link takes a piece of the arc at both of its ends
  const used = new Map(arcs.map((a) => [a.name, a.from]));
  const take = (name: string, value: number) => {
    const from = used.get(name)!;
    used.set(name, from + value * scale);
    return [from, from + value * scale] as const;
  };
  const ribbons = links.map((l) => ({ ...l, a: take(l.from, l.value), b: take(l.to, l.value) }));
  const { active, setActive, svgProps } = useActive(names.length);
  const act = active === null ? null : names[active] ?? null;
  const out = links.filter((l) => l.from === act).reduce((n, l) => n + l.value, 0), into = links.filter((l) => l.to === act).reduce((n, l) => n + l.value, 0);
  const middle = active === null || !arcs[active] ? 0 : (arcs[active].from + arcs[active].to) / 2;
  const bow = r - 14, top = c - r - 26;
  return (
    <ChartFrame
      slot="chord-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["From", "To", "Value"], rows: links.map((l) => [l.from, l.to, fmt.format(l.value)]) }}
      readout={act ? <Readout label={act} value={`→ ${fmt.format(out)}`} sub={`← ${fmt.format(into)}`} /> : null}
      at={act ? { x: w / 2 + r * 0.7 * Math.sin(middle), y: c - top - r * 0.7 * Math.cos(middle) } : undefined}
      {...props}
    >
      <div ref={ref} dir="ltr">
        <svg role="img" aria-label={`${title}. ${links.map((l) => `${l.from} → ${l.to} ${fmt.format(l.value)}`).join(", ")}.`} viewBox={`0 ${top} ${size} ${size - top * 2}`} width={size} height={size - top * 2} className={cn(focusSvg, "mx-auto")} {...svgProps}>
          {ribbons.map(({ from, to, a, b }, i) => (
            <path key={i} d={`M${spot(c, bow, a[0])}A${bow},${bow} 0 ${a[1] - a[0] > Math.PI ? 1 : 0} 1 ${spot(c, bow, a[1])}Q${c},${c} ${spot(c, bow, b[0])}A${bow},${bow} 0 ${b[1] - b[0] > Math.PI ? 1 : 0} 1 ${spot(c, bow, b[1])}Q${c},${c} ${spot(c, bow, a[0])}Z`} fill={color(names.indexOf(from))} fillOpacity={!act ? 0.5 : act === from || act === to ? 0.8 : 0.08} stroke="var(--yay-color-surface)" strokeWidth={1} style={{ transition: "fill-opacity 300ms" }} onPointerEnter={() => setActive(names.indexOf(from))} />
          ))}
          {arcs.map(({ name, from, to }, i) => {
            const half = (from + to) / 2, right = Math.sin(half) > 0.12, left = Math.sin(half) < -0.12, [x, y] = spot(c, r + 9, half).split(",");
            return (
              <g key={name} onPointerEnter={() => setActive(i)} opacity={!act || act === name ? 1 : 0.45} style={fade}>
                <path d={slice(c, r - 11, r, from, to)} fill={color(i)} />
                <text x={x} y={Number(y) + (right || left ? 4 : Math.cos(half) > 0 ? -2 : 11)} textAnchor={right ? "start" : left ? "end" : "middle"} className="fill-fg text-[13px] font-semibold">{cut(name, right || left ? room - 8 : 150)}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </ChartFrame>
  );
};

/* ---- ClockChart -------------------------------------------------------------- */

export interface ClockChartProps extends ChartBase {
  /** 24 numbers, from midnight on. */
  hours: number[];
  busiestLabel?: string;
  size?: number;
}

/** ClockChart: a day on a clock face, so late evening sits next to early morning. */
export const ClockChart = ({ hours: raw, busiestLabel = "Busiest", size = 300, title, description, valueFormat, locale, showTableToggle, ...props }: ClockChartProps) => {
  const fmt = useFmt(locale, valueFormat);
  const language = useLocale(locale);
  const time = useMemo(() => new Intl.DateTimeFormat(language, { hour: "numeric", timeZone: "UTC" }), [language]);
  const hour = (h: number) => time.format(Date.UTC(2026, 0, 1, h % 24));
  const hours = Array.from({ length: 24 }, (_, h) => Math.max(0, raw[h] ?? 0));
  const { active, setActive, svgProps } = useActive(24);
  const high = Math.max(...hours), top = high > 0 ? hours.indexOf(high) : null, shown = active ?? top;
  const c = size / 2, hole = size * 0.2, far = c - 38, step = TURN / 24;
  return (
    <ChartFrame
      slot="clock-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["Hour", "Value"], rows: hours.map((v, h) => [`${hour(h)} – ${hour(h + 1)}`, fmt.format(v)]) }}
      {...props}
    >
      <div dir="ltr" className="relative mx-auto" style={{ maxWidth: size }}>
        <svg role="img" aria-label={`${title}. ${top === null ? "" : `${busiestLabel}: ${hour(top)}, ${fmt.format(high)}.`}`} viewBox={`0 0 ${size} ${size}`} width="100%" className={cn(focusSvg, "h-auto")} {...svgProps}>
          {[0.5, 1].map((s) => <circle key={s} cx={c} cy={c} r={hole + (far - hole) * s} fill="none" className="stroke-line" />)}
          <circle cx={c} cy={c} r={hole - 2} fill="none" className="stroke-line" />
          {hours.map((v, h) => (
            <g key={h} onPointerEnter={() => setActive(h)}>
              <path d={slice(c, hole, far, h * step, (h + 1) * step)} fill="transparent" />
              {v ? <path d={slice(c, hole, hole + (far - hole) * (v / high), h * step + 0.02, (h + 1) * step - 0.02)} fill={h === shown ? color(0) : tint(color(0), 46)} style={{ transition: "fill 300ms" }} pointerEvents="none" /> : null}
            </g>
          ))}
          {[0, 6, 12, 18].map((h) => {
            const [x, y] = spot(c, far + 7, h * step).split(",");
            return <text suppressHydrationWarning key={h} x={x} y={Number(y) + (h === 0 ? 0 : h === 12 ? 10 : 4)} textAnchor={h % 12 === 0 ? "middle" : h === 6 ? "start" : "end"} className="fill-fg-muted text-[12px] tabular-nums">{hour(h).replace(/\s/, "")}</text>;
          })}
        </svg>
        <div role="status" className="pointer-events-none absolute inset-0 m-auto flex h-fit w-[34%] flex-col items-center text-center leading-tight">
          {shown === null ? null : (
            <>
              <span suppressHydrationWarning className="line-clamp-2 max-w-full wrap-anywhere text-xs text-fg-muted">{active === null ? busiestLabel : hour(shown)}</span>
              <span suppressHydrationWarning className="font-display text-lg font-extrabold tabular-nums">{active === null ? hour(shown) : fmt.format(hours[shown]!)}</span>
            </>
          )}
        </div>
      </div>
    </ChartFrame>
  );
};
