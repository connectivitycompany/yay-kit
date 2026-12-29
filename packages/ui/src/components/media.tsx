"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { useCalm } from "./motion/hooks";
import { Slider } from "./slider";

const roundBtn =
  "grid size-10 shrink-0 place-items-center rounded-full border-[3px] border-edge bg-surface text-fg shadow-sticker outline-none transition-[background-color] hover:bg-sunken disabled:opacity-40 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

/* ---- CoverflowCarousel --------------------------------------------------------- */

export interface CoverflowItem {
  id: string;
  /** Spoken name of the slide. */
  label: string;
  content: ReactNode;
}

export interface CoverflowCarouselProps extends Omit<ComponentProps<"div">, "onChange"> {
  items: CoverflowItem[];
  /** Names the carousel. */
  label: string;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Card width in px. */
  cardWidth?: number;
}

/**
 * CoverflowCarousel — cards in a 3D row: the middle one faces you, the rest
 * turn away. Arrow keys, the buttons, a swipe or a click on a side card move
 * it. Only the middle card can be tabbed into.
 */
export const CoverflowCarousel = ({ items, label, defaultIndex = 0, onIndexChange, cardWidth = 220, className, ...props }: CoverflowCarouselProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const [index, setIndex] = useState(Math.min(defaultIndex, items.length - 1));
  const swipe = useRef<number | null>(null);
  const go = (i: number) => {
    const n = Math.max(0, Math.min(items.length - 1, i));
    setIndex(n);
    onIndexChange?.(n);
  };

  return (
    <div
      ref={ref}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      data-slot="coverflow"
      className={cn("flex flex-col items-center gap-5", className)}
      {...props}
    >
      <div
        tabIndex={0}
        aria-label={`${label} — use the left and right arrow keys`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(index + 1);
          else if (e.key === "ArrowLeft") go(index - 1);
          else if (e.key === "Home") go(0);
          else if (e.key === "End") go(items.length - 1);
          else return;
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          swipe.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (swipe.current === null) return;
          const dx = e.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        }}
        className="relative w-full touch-pan-y overflow-hidden rounded-[20px] py-6 outline-none [perspective:1100px] focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus"
        style={{ height: cardWidth * 1.25 + 48 }}
      >
        {items.map((it, i) => {
          const d = i - index;
          const ad = Math.abs(d);
          const hidden = ad > 3;
          return (
            <div
              key={it.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${items.length}: ${it.label}`}
              aria-hidden={d !== 0 || undefined}
              inert={d !== 0}
              onClick={() => d !== 0 && go(i)}
              className={cn(
                "absolute left-1/2 top-6 overflow-hidden rounded-[20px] border-[4px] border-edge bg-surface shadow-sticker-lift",
                !calm && "transition-[transform,opacity,filter] duration-500 ease-[cubic-bezier(.2,.9,.3,1.1)]",
                d !== 0 && "cursor-pointer",
              )}
              style={{
                width: cardWidth,
                height: cardWidth * 1.25,
                marginLeft: -cardWidth / 2,
                zIndex: 50 - ad,
                opacity: hidden ? 0 : 1,
                filter: d === 0 ? "none" : `brightness(${1 - ad * 0.08})`,
                transform:
                  d === 0
                    ? "translateZ(60px)"
                    : `translateX(${Math.sign(d) * (cardWidth * 0.55 + (ad - 1) * cardWidth * 0.28)}px) rotateY(${-Math.sign(d) * 48}deg) scale(${1 - ad * 0.06})`,
              }}
            >
              {it.content}
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-4">
        <button type="button" className={roundBtn} aria-label="Previous" disabled={index === 0} onClick={() => go(index - 1)}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <span className="min-w-20 text-center text-sm font-bold tabular-nums text-fg-muted" aria-live="polite">
          {index + 1} / {items.length}
        </span>
        <button type="button" className={roundBtn} aria-label="Next" disabled={index === items.length - 1} onClick={() => go(index + 1)}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>
    </div>
  );
};

/* ---- VideoPlayer --------------------------------------------------------------- */

export interface VideoTrack {
  src: string;
  label: string;
  srcLang: string;
  default?: boolean;
}

export interface VideoPlayerProps extends Omit<ComponentProps<"div">, "title"> {
  src: string;
  /** Names the player ("Making a sticker, 2 min"). */
  title: string;
  poster?: string;
  tracks?: VideoTrack[];
  speeds?: number[];
  /** Set "anonymous" when the captions file lives on another site. */
  crossOrigin?: "anonymous" | "use-credentials";
}

const fmtTime = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60), r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, "0")}`;
};

/**
 * VideoPlayer — a video with our own sticker controls: play, seek, time,
 * volume, speed, captions and full screen. Keyboard (when the player has
 * focus): Space/K play, ←/→ 5 s, ↑/↓ volume, M mute, C captions, F full screen.
 */
export const VideoPlayer = ({ src, title, poster, tracks = [], speeds = [0.5, 1, 1.25, 1.5, 2], crossOrigin, className, ...props }: VideoPlayerProps) => {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [captions, setCaptions] = useState(tracks.some((t) => t.default));
  const [full, setFull] = useState(false);
  const [msg, setMsg] = useState("");

  const v = () => video.current;
  const toggle = () => {
    const el = v();
    if (!el) return;
    if (el.paused) void el.play?.()?.catch?.(() => setPlaying(false));
    else el.pause();
  };
  const seek = (t: number) => {
    const el = v();
    if (!el) return;
    el.currentTime = Math.max(0, Math.min(duration || el.duration || 0, t));
    setTime(el.currentTime);
  };
  const setVol = (x: number) => {
    const el = v();
    const n = Math.max(0, Math.min(1, x));
    setVolume(n);
    if (el) {
      el.volume = n;
      el.muted = n === 0;
    }
    setMuted(n === 0);
  };
  const toggleMute = () => {
    const el = v();
    const m = !muted;
    setMuted(m);
    if (el) el.muted = m;
    setMsg(m ? "Muted" : "Sound on");
  };
  const cycleSpeed = () => {
    const i = speeds.indexOf(speed);
    const next = speeds[(i + 1) % speeds.length] ?? 1;
    setSpeed(next);
    if (v()) v()!.playbackRate = next;
    setMsg(`Speed ${next}×`);
  };
  useEffect(() => {
    const el = v();
    if (!el?.textTracks) return;
    for (const t of Array.from(el.textTracks)) t.mode = captions && t.language === (tracks.find((x) => x.default) ?? tracks[0])?.srcLang ? "showing" : "hidden";
  }, [captions, tracks]);
  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === wrap.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void wrap.current?.requestFullscreen?.();
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if ((e.target as HTMLElement).closest("[role=slider]")) return; // sliders keep their own arrows
    const k = e.key.toLowerCase();
    const acts: Record<string, () => void> = {
      " ": toggle,
      k: toggle,
      arrowright: () => seek(time + 5),
      arrowleft: () => seek(time - 5),
      arrowup: () => setVol(volume + 0.1),
      arrowdown: () => setVol(volume - 0.1),
      m: toggleMute,
      c: () => tracks.length && setCaptions((c) => !c),
      f: toggleFull,
    };
    const f = acts[k];
    if (!f || (k === " " && (e.target as HTMLElement).tagName === "BUTTON")) return;
    e.preventDefault();
    f();
  };

  const icon = (d: ReactNode) => (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
  );
  const ctrl =
    "grid size-9 shrink-0 place-items-center rounded-[10px] text-[#fff6e9] outline-none hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-accent aria-pressed:bg-accent aria-pressed:text-on-accent";

  return (
    <div
      ref={wrap}
      role="region"
      aria-label={`Video: ${title}`}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      data-slot="video-player"
      data-playing={playing ? "" : undefined}
      className={cn("group/video relative overflow-hidden rounded-[22px] border-[4px] border-edge bg-[#1d1a2b] shadow-sticker-lift outline-none", full && "rounded-none border-0", className)}
      {...props}
    >
      <video
        ref={video}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        crossOrigin={crossOrigin}
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        className="block aspect-video w-full bg-black object-contain"
      >
        {tracks.map((t) => (
          <track key={t.srcLang} kind="captions" src={t.src} label={t.label} srcLang={t.srcLang} default={t.default} />
        ))}
      </video>

      {!playing ? (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={toggle}
          className="absolute left-1/2 top-[42%] grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[4px] border-edge bg-primary text-on-primary shadow-sticker-lift transition-[background-color] hover:bg-primary-hover"
        >
          <svg viewBox="0 0 24 24" className="ms-1 size-7" fill="currentColor" aria-hidden="true"><path d="M7 5v14l11-7z" /></svg>
        </button>
      ) : null}

      <div
        className={cn(
          "flex flex-wrap items-center gap-1.5 bg-[#1d1a2b] px-2.5 py-2 text-[#fff6e9] sm:flex-nowrap",
          "[&_[data-slot=slider]]:min-w-0",
        )}
      >
        <button type="button" className={ctrl} aria-label={playing ? "Pause" : "Play"} onClick={toggle}>
          {playing ? icon(<><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /></>) : icon(<path d="M7 5v14l11-7z" fill="currentColor" stroke="none" />)}
        </button>
        <div className="order-first flex basis-full items-center gap-3 px-1 sm:order-none sm:basis-auto sm:flex-1">
          <span className="shrink-0 font-mono text-xs tabular-nums" aria-hidden="true">
            {fmtTime(time)} / {fmtTime(duration)}
          </span>
          <div className="min-w-0 flex-1">
          <Slider
            aria-label="Seek"
            min={0}
            max={Math.max(1, duration)}
            step={1}
            value={[time]}
            onValueChange={(x) => seek(x[0] ?? 0)}
            getValueText={() => `${fmtTime(time)} of ${fmtTime(duration)}`}
          />
          </div>
        </div>
        <button type="button" className={ctrl} aria-label="Mute" aria-pressed={muted} onClick={toggleMute}>
          {icon(
            <>
              <path d="M4 9v6h4l5 4V5L8 9z" />
              {muted ? <path d="M17 9l4 6M21 9l-4 6" /> : <path d="M17 9a4 4 0 0 1 0 6" />}
            </>,
          )}
        </button>
        <div className="hidden w-20 sm:block">
          <Slider aria-label="Volume" getValueText={(x) => `${x}%`} min={0} max={100} value={[Math.round((muted ? 0 : volume) * 100)]} onValueChange={(x) => setVol((x[0] ?? 0) / 100)} />
        </div>
        <button type="button" className={cn(ctrl, "w-auto px-2 font-mono text-xs font-bold")} aria-label={`Playback speed ${speed}×`} onClick={cycleSpeed}>
          {speed}×
        </button>
        {tracks.length ? (
          <button type="button" className={cn(ctrl, "w-auto px-2 text-xs font-extrabold")} aria-label="Captions" aria-pressed={captions} onClick={() => setCaptions((c) => !c)}>
            <span aria-hidden="true">CC</span>
          </button>
        ) : null}
        <button type="button" className={ctrl} aria-label={full ? "Exit full screen" : "Full screen"} onClick={toggleFull}>
          {icon(full ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />)}
        </button>
      </div>
      <span role="status" className="sr-only">{msg}</span>
    </div>
  );
};
