"use client";

import { useId, useMemo, useRef, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { useLocale } from "./i18n";

/* ==========================================================================
   AudioPlayer — a voice note / podcast player with a waveform you can seek
   ========================================================================== */

export interface AudioPlayerProps extends Omit<ComponentProps<"div">, "title"> {
  src: string;
  /** Names the player. */
  title: string;
  /** Who made it, shown under the title. */
  byline?: string;
  /** Precomputed loudness 0–1 per bar; a gentle placeholder is drawn without it. */
  peaks?: number[];
  bars?: number;
  speeds?: number[];
}

const mmss = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");
/** Deterministic placeholder waveform (no Math.random, so server = browser). */
const fakePeaks = (n: number) => Array.from({ length: n }, (_, i) => 0.25 + 0.6 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.31)));

/**
 * AudioPlayer — play/pause, a waveform that is also the seek bar (a slider:
 * ←/→ jump 5 s), the time and a speed button.
 */
export const AudioPlayer = ({ src, title, byline, peaks, bars = 48, speeds = [1, 1.5, 2, 0.75], className, ...props }: AudioPlayerProps) => {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [speed, setSpeed] = useState(speeds[0] ?? 1);
  const wave = useMemo(() => {
    const src = peaks?.length ? peaks : fakePeaks(bars);
    // resample to `bars`
    return Array.from({ length: bars }, (_, i) => src[Math.floor((i / bars) * src.length)] ?? 0.3);
  }, [peaks, bars]);
  const p = dur ? time / dur : 0;

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) void a.play?.()?.catch?.(() => setPlaying(false));
    else a.pause();
  };
  const seek = (t: number) => {
    const a = audio.current;
    if (!a) return;
    a.currentTime = Math.max(0, Math.min(dur || a.duration || 0, t));
    setTime(a.currentTime);
  };

  return (
    <div data-slot="audio-player" role="group" aria-label={`Audio: ${title}`} className={cn("flex items-center gap-3 rounded-card border-2 border-line bg-surface p-3 text-fg", className)} {...props}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
      />
      <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle} className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-on-primary outline-none hover:bg-primary-hover focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
        {playing ? (
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" className="ms-0.5 size-5" fill="currentColor" aria-hidden="true"><path d="M7 5v14l11-7z" /></svg>
        )}
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="min-w-0 truncate text-sm font-semibold">{title}{byline ? <span className="font-normal text-fg-muted"> · {byline}</span> : null}</span>
          <span className="shrink-0 font-mono text-xs tabular-nums text-fg-muted">{mmss(time)} / {mmss(dur)}</span>
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(dur)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${mmss(time)} of ${mmss(dur)}`}
          onKeyDown={(e) => {
            const d = { ArrowRight: 5, ArrowLeft: -5, ArrowUp: 5, ArrowDown: -5 }[e.key as "ArrowRight"];
            if (d) {
              e.preventDefault();
              seek(time + d);
            } else if (e.key === "Home") seek(0);
            else if (e.key === "End") seek(dur);
          }}
          onPointerDown={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            seek(((e.clientX - r.left) / r.width) * dur);
          }}
          className="flex h-9 cursor-pointer items-center gap-[2px] rounded-[6px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {wave.map((v, i) => (
            <span key={i} aria-hidden="true" className={cn("flex-1 rounded-full", i / wave.length < p ? "bg-primary" : "bg-line")} style={{ height: `${Math.round(v * 100)}%` }} />
          ))}
        </div>
      </div>
      <button
        type="button"
        aria-label={`Playback speed ${speed}×`}
        onClick={() => {
          const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length] ?? 1;
          setSpeed(next);
          if (audio.current) audio.current.playbackRate = next;
        }}
        className="h-8 shrink-0 rounded-pill bg-sunken px-2.5 font-mono text-xs font-bold outline-none hover:bg-line focus-visible:outline-2 focus-visible:outline-focus"
      >
        {speed}×
      </button>
    </div>
  );
};

/* ==========================================================================
   SleepChart — sleep stages through the night (a hypnogram)
   ========================================================================== */

export type SleepStage = "awake" | "rem" | "light" | "deep";
export interface SleepSegment {
  stage: SleepStage;
  start: Date;
  end: Date;
}

const STAGES: { id: SleepStage; label: string; color: string }[] = [
  { id: "awake", label: "Awake", color: "var(--yay-chart-1)" },
  { id: "rem", label: "REM", color: "var(--yay-chart-4)" },
  { id: "light", label: "Light", color: "var(--yay-chart-2)" },
  { id: "deep", label: "Deep", color: "var(--yay-chart-5)" },
];

/** Minutes in each stage. */
export const sleepTotals = (segments: SleepSegment[]) => {
  const out: Record<SleepStage, number> = { awake: 0, rem: 0, light: 0, deep: 0 };
  for (const s of segments) out[s.stage] += Math.round((s.end.getTime() - s.start.getTime()) / 60000);
  return out;
};

export interface SleepChartProps extends Omit<ComponentProps<"figure">, "title"> {
  segments: SleepSegment[];
  title: string;
  locale?: string;
}

const hm = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;

/**
 * SleepChart — one lane per stage through the night, with totals. The image
 * is named with the totals, and a table lists every stretch.
 */
export const SleepChart = ({ segments, title, locale: localeProp, className, ...props }: SleepChartProps) => {
  const locale = useLocale(localeProp);
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  const hour = new Intl.DateTimeFormat(locale, { hour: "numeric" });
  const sorted = [...segments].sort((a, b) => a.start.getTime() - b.start.getTime());
  const t0 = sorted[0]?.start.getTime() ?? 0;
  const t1 = sorted.at(-1)?.end.getTime() ?? 1;
  const W = 600, LANE = 30, H = LANE * 4 + 24, X0 = 56;
  const x = (t: number) => X0 + ((t - t0) / (t1 - t0)) * (W - X0 - 8);
  const tot = sleepTotals(segments);
  const asleep = tot.rem + tot.light + tot.deep;
  const ticks: number[] = [];
  for (let t = Math.ceil(t0 / 3_600_000) * 3_600_000; t <= t1; t += 7_200_000) ticks.push(t);

  return (
    <figure data-slot="sleep-chart" className={cn("m-0 flex flex-col gap-3", className)} {...props}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-display text-lg font-extrabold">{title}</span>
        <span className="text-sm text-fg-muted">{hm(asleep)} asleep · {time.format(t0)} – {time.format(t1)}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${title}: ${hm(asleep)} asleep. Deep ${hm(tot.deep)}, light ${hm(tot.light)}, REM ${hm(tot.rem)}, awake ${hm(tot.awake)}.`}>
        {STAGES.map((s, i) => (
          <g key={s.id}>
            <text x={0} y={i * LANE + LANE / 2 + 4} className="fill-fg-muted text-[11px]">{s.label}</text>
            <line x1={X0} x2={W - 8} y1={i * LANE + LANE / 2} y2={i * LANE + LANE / 2} className="stroke-line" strokeDasharray="2 4" />
          </g>
        ))}
        {sorted.map((seg, i) => {
          const lane = STAGES.findIndex((s) => s.id === seg.stage);
          return <rect key={i} x={x(seg.start.getTime()).toFixed(1)} y={lane * LANE + 5} width={Math.max(1.5, x(seg.end.getTime()) - x(seg.start.getTime())).toFixed(1)} height={LANE - 10} rx={4} fill={STAGES[lane]!.color} />;
        })}
        {ticks.map((t) => <text key={t} x={x(t).toFixed(1)} y={H - 4} textAnchor="middle" className="fill-fg-muted text-[11px]">{hour.format(t)}</text>)}
      </svg>
      <ul aria-label="Totals" className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4">
        {STAGES.map((s) => (
          <li key={s.id} className="flex items-center flex-wrap gap-x-2 rounded-[12px] bg-sunken px-3 py-2 text-sm">
            <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: s.color }} />
            <span className="max-w-[calc(100%-1.25rem)] flex-1 wrap-break-word">{s.label}</span>
            <span className="max-w-full wrap-anywhere font-semibold tabular-nums">{hm(tot[s.id])}</span>
          </li>
        ))}
      </ul>
      <details className="text-sm">
        <summary className="cursor-pointer font-semibold text-fg-muted">Show every stretch as a table</summary>
        <table className="mt-2 w-full text-start">
          <caption className="sr-only">{title}, every stretch</caption>
          <thead><tr><th scope="col" className="text-start min-w-0 wrap-anywhere">From</th><th scope="col" className="text-start min-w-0 wrap-anywhere">To</th><th scope="col" className="text-start min-w-0 wrap-anywhere">Stage</th></tr></thead>
          <tbody>
            {sorted.map((s, i) => <tr key={i}><td>{time.format(s.start)}</td><td>{time.format(s.end)}</td><td>{STAGES.find((x) => x.id === s.stage)!.label}</td></tr>)}
          </tbody>
        </table>
      </details>
    </figure>
  );
};

/* ==========================================================================
   NutritionBars — today's macros against goals
   ========================================================================== */

export interface Nutrient {
  label: string;
  value: number;
  goal: number;
  unit?: string;
}

export interface NutritionBarsProps extends ComponentProps<"section"> {
  items: Nutrient[];
  title?: string;
}

/** NutritionBars — each macro as a labelled meter, with what's left. Over the goal shows a stripe, not only a colour. */
export const NutritionBars = ({ items, title = "Today", className, ...props }: NutritionBarsProps) => {
  const id = useId();
  return (
    <section aria-labelledby={id} data-slot="nutrition-bars" className={cn("flex flex-col gap-3", className)} {...props}>
      <h3 id={id} className="m-0 font-display text-lg font-extrabold">{title}</h3>
      {items.map((n, i) => {
        const pct = Math.min(100, Math.round((n.value / n.goal) * 100));
        const over = n.value > n.goal;
        const unit = n.unit ?? "g";
        return (
          <div key={n.label} className="flex flex-col gap-1">
            <div className="flex justify-between text-sm">
              <span className="font-semibold min-w-0 wrap-anywhere">{n.label}</span>
              <span className="tabular-nums text-fg-muted min-w-0 wrap-anywhere">{n.value}{unit} / {n.goal}{unit} · {over ? `${n.value - n.goal}${unit} over` : `${n.goal - n.value}${unit} left`}</span>
            </div>
            <div role="meter" aria-label={n.label} aria-valuemin={0} aria-valuemax={n.goal} aria-valuenow={n.value} aria-valuetext={`${n.value}${unit} of ${n.goal}${unit}${over ? ", over the goal" : ""}`} className="h-3 overflow-hidden rounded-pill bg-sunken">
              <div
                className={cn("h-full rounded-pill", over && "bg-[repeating-linear-gradient(45deg,var(--yay-color-danger)_0_6px,color-mix(in_oklab,var(--yay-color-danger)_70%,white)_6px_12px)]")}
                style={{ width: `${pct}%`, background: over ? undefined : `var(--yay-chart-${(i % 5) + 1})` }}
              />
            </div>
          </div>
        );
      })}
    </section>
  );
};
