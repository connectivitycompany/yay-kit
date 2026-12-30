"use client";

import { useMemo, useRef, useState, type ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { jitter } from "../motion/hooks";

const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

/* ---- ContextMeter ------------------------------------------------------------ */

export interface ContextMeterProps extends ComponentProps<"div"> {
  value: number;
  max: number;
  /** e.g. "characters", "tokens". */
  unit?: string;
  size?: number;
  locale?: string;
}

/** ContextMeter — a ring that fills as you get close to a limit: calm, then yellow, then red. */
export const ContextMeter = ({ value, max, unit = "characters", size = 36, locale, className, ...props }: ContextMeterProps) => {
  const ratio = Math.min(1, value / Math.max(1, max));
  const fmt = new Intl.NumberFormat(locale ?? "en-US");
  const tone = ratio >= 1 ? "stroke-danger" : ratio >= 0.8 ? "stroke-accent" : "stroke-success";
  const left = max - value;
  const r = 15.5, c = 2 * Math.PI * r;
  return (
    <div
      data-slot="context-meter"
      role="meter"
      aria-label="Length"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      aria-valuetext={`${fmt.format(value)} of ${fmt.format(max)} ${unit}`}
      className={cn("inline-flex items-center gap-2", className)}
      {...props}
    >
      <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden="true" className="-rotate-90">
        <circle cx="18" cy="18" r={r} fill="none" strokeWidth="4" className="stroke-fg/10" />
        <circle cx="18" cy="18" r={r} fill="none" strokeWidth="4" strokeLinecap="round" className={cn(tone, "transition-[stroke-dashoffset,stroke] duration-300")} strokeDasharray={c} strokeDashoffset={c * (1 - ratio)} />
      </svg>
      <span aria-hidden="true" className={cn("text-xs font-bold tabular-nums", left < 0 ? "text-danger" : ratio >= 0.8 ? "text-fg" : "text-fg-muted")}>
        {left < 0 ? `${fmt.format(-left)} over` : `${fmt.format(left)} left`}
      </span>
    </div>
  );
};

/* ---- VoiceNote --------------------------------------------------------------- */

export interface VoiceNoteProps extends Omit<ComponentProps<"div">, "children"> {
  src: string;
  /** Bar heights 0–1; generated if not given. */
  peaks?: number[];
  label?: string;
}

const t = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** VoiceNote — play a recorded message: waveform you can click or arrow through, and a speed toggle. */
export const VoiceNote = ({ src, peaks, label = "Voice message", className, ...props }: VoiceNoteProps) => {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [rate, setRate] = useState(1);
  const bars = useMemo(() => peaks ?? Array.from({ length: 36 }, (_, i) => 0.25 + jitter(i, 4) * 0.75), [peaks]);
  const p = dur ? time / dur : 0;
  const seek = (s: number) => {
    if (!audio.current || !dur) return;
    audio.current.currentTime = Math.max(0, Math.min(dur, s));
    setTime(audio.current.currentTime);
  };
  return (
    <div data-slot="voice-note" role="group" aria-label={label} className={cn("flex w-full max-w-sm items-center gap-3 rounded-pill border-2 border-line bg-surface py-2 ps-2 pe-3", className)} {...props}>
      <audio
        ref={audio}
        src={src || undefined}
        preload="metadata"
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onEnded={() => setPlaying(false)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />
      <button
        type="button"
        aria-label={playing ? "Pause" : "Play"}
        onClick={() => (playing ? audio.current?.pause() : void audio.current?.play?.()?.catch?.(() => {}))}
        className={cn("grid size-10 shrink-0 place-items-center rounded-full border-[3px] border-edge bg-primary text-on-primary shadow-sticker", focusRing)}
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">{playing ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}</svg>
      </button>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={Math.round(dur)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={`${t(time)} of ${t(dur)}`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") (e.preventDefault(), seek(time + 5));
          if (e.key === "ArrowLeft") (e.preventDefault(), seek(time - 5));
        }}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          seek(((e.clientX - r.left) / r.width) * dur);
        }}
        className={cn("flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-[2px] rounded-[6px]", focusRing)}
      >
        {bars.map((b, i) => (
          <span key={i} aria-hidden="true" className={cn("w-full min-w-[2px] rounded-full transition-colors", i / bars.length <= p ? "bg-primary" : "bg-fg/20")} style={{ height: `${Math.round(b * 100)}%` }} />
        ))}
      </div>
      <span className="shrink-0 font-mono text-xs tabular-nums text-fg-muted">{t(playing || time ? time : dur)}</span>
      <button
        type="button"
        aria-label={`Playback speed ${rate}×`}
        onClick={() => {
          const next = rate === 1 ? 1.5 : rate === 1.5 ? 2 : 1;
          setRate(next);
          if (audio.current) audio.current.playbackRate = next;
        }}
        className={cn("shrink-0 rounded-[min(var(--yay-radius-pill),0.875rem)] bg-sunken px-2 py-0.5 font-mono text-xs font-bold", focusRing)}
      >
        {rate}×
      </button>
    </div>
  );
};
