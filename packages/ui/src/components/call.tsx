"use client";

import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Avatar, AvatarFallback, type AvatarTone } from "./avatar";

/* ==========================================================================
   VideoTile — one person in a call
   ========================================================================== */

export interface VideoTileProps extends ComponentProps<"figure"> {
  name: string;
  initials: string;
  tone?: AvatarTone;
  muted?: boolean;
  cameraOff?: boolean;
  speaking?: boolean;
  handRaised?: boolean;
  /** Marks your own tile. */
  you?: boolean;
  /** Screen share or a pinned speaker: no avatar fallback needed. */
  label?: string;
  /** The video (a <video>, a canvas, or anything). Hidden when cameraOff. */
  children?: ReactNode;
}

/**
 * VideoTile — a participant: their video (or a big avatar when the camera is
 * off), name, mic state, a ring while speaking and a raised hand. The state
 * is in the accessible name ("Sam Lee, muted, hand raised"), not only icons.
 */
export const VideoTile = ({ name, initials, tone, muted, cameraOff, speaking, handRaised, you, label, className, children, ...props }: VideoTileProps) => {
  const states = [you ? "you" : null, muted ? "muted" : null, cameraOff ? "camera off" : null, speaking ? "speaking" : null, handRaised ? "hand raised" : null].filter(Boolean).join(", ");
  return (
    <figure
      data-slot="video-tile"
      aria-label={`${label ?? name}${states ? `, ${states}` : ""}`}
      className={cn(
        "relative m-0 grid aspect-video min-w-0 place-items-center overflow-hidden rounded-card bg-[#1d1f1e] text-white transition-shadow duration-300 motion-reduce:transition-none",
        speaking && "ring-4 ring-primary",
        className,
      )}
      {...props}
    >
      {!cameraOff && children ? <div className="absolute inset-0 [&>*]:size-full [&>*]:object-cover">{children}</div> : null}
      {cameraOff || !children ? (
        <Avatar aria-hidden="true" className="size-14 text-lg sm:size-20 sm:text-2xl"><AvatarFallback tone={tone}>{initials}</AvatarFallback></Avatar>
      ) : null}
      {handRaised ? <span aria-hidden="true" className="absolute start-3 top-3 grid size-8 place-items-center rounded-full bg-[var(--yay-color-warning,var(--yay-color-accent))] text-base">✋</span> : null}
      <figcaption aria-hidden="true" className="absolute bottom-2 start-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-[min(var(--yay-radius-pill),0.875rem)] bg-black/55 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm">
        {muted ? (
          <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 text-[#ff8a7a]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M9 9v3a3 3 0 0 0 5.1 2.1M15 9.3V5a3 3 0 0 0-5.9-.7M19 11a7 7 0 0 1-1.2 3.9M5 11a7 7 0 0 0 11.3 5.5M12 18v3M3 3l18 18" /></svg>
        ) : speaking ? (
          <span className="flex h-3 items-end gap-[2px]">{[0, 1, 2].map((k) => <span key={k} className="w-[3px] animate-pulse rounded-full bg-[#c6f432] motion-reduce:animate-none" style={{ height: `${[60, 100, 40][k]}%`, animationDelay: `${k * 120}ms` }} />)}</span>
        ) : null}
        <span className="truncate">{label ?? name}{you ? " (you)" : ""}</span>
      </figcaption>
    </figure>
  );
};

/* ==========================================================================
   CallControls — the toolbar at the bottom of a call
   ========================================================================== */

export type CallControl = "mic" | "camera" | "screen" | "hand" | "captions" | "chat" | "people";

export interface CallControlsProps extends Omit<ComponentProps<"div">, "onToggle"> {
  /** Which toggles are on. Mic/camera "on" means live. */
  state: Partial<Record<CallControl, boolean>>;
  onToggle: (control: CallControl) => void;
  onLeave: () => void;
  /** Which controls to show, in order. */
  controls?: CallControl[];
  /** Unread chat messages, shown on the chat button. */
  unread?: number;
}

const meta: Record<CallControl, { on: string; off: string; icon: (on: boolean) => ReactNode }> = {
  mic: { on: "Mute microphone", off: "Unmute microphone", icon: (on) => (on ? "🎙️" : "🔇") },
  camera: { on: "Turn camera off", off: "Turn camera on", icon: (on) => (on ? "📷" : "🚫") },
  screen: { on: "Stop sharing screen", off: "Share screen", icon: () => "🖥️" },
  hand: { on: "Lower hand", off: "Raise hand", icon: () => "✋" },
  captions: { on: "Turn captions off", off: "Turn captions on", icon: () => "CC" },
  chat: { on: "Close chat", off: "Open chat", icon: () => "💬" },
  people: { on: "Close people", off: "Show people", icon: () => "👥" },
};

/**
 * CallControls — a toolbar: one Tab stop, ←/→ between buttons. Every button
 * says what it will do ("Mute microphone") and is a toggle with aria-pressed.
 * Mic and camera turn red when off, with an icon change too.
 */
export const CallControls = ({ state, onToggle, onLeave, controls = ["mic", "camera", "screen", "hand", "captions", "chat", "people"], unread = 0, className, ...props }: CallControlsProps) => {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [focus, setFocus] = useState(0);
  const all = controls.length + 1;
  const move = (d: number) => {
    const i = (focus + d + all) % all;
    setFocus(i);
    refs.current[i]?.focus();
  };
  const btn = "relative grid h-12 min-w-12 place-items-center rounded-pill px-3 text-lg font-bold outline-none transition-[color,background-color,border-color,filter] focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";
  return (
    <div
      role="toolbar"
      aria-label="Call controls"
      data-slot="call-controls"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
        if (e.key === "Home") { e.preventDefault(); move(-focus); }
        if (e.key === "End") { e.preventDefault(); move(all - 1 - focus); }
      }}
      className={cn("flex flex-wrap items-center justify-center gap-2", className)}
      {...props}
    >
      {controls.map((c, i) => {
        const on = !!state[c];
        const live = c === "mic" || c === "camera";
        const label = on ? meta[c].on : meta[c].off;
        return (
          <button
            key={c}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            tabIndex={i === focus ? 0 : -1}
            aria-pressed={on}
            aria-label={c === "chat" && unread && !on ? `${label}, ${unread} unread` : label}
            title={label}
            onFocus={() => setFocus(i)}
            onClick={() => onToggle(c)}
            className={cn(
              btn,
              live ? (on ? "bg-sunken text-fg hover:bg-line" : "bg-danger text-on-danger") : on ? "bg-primary text-on-primary" : "bg-sunken text-fg hover:bg-line",
              c === "captions" && "text-sm",
            )}
          >
            <span aria-hidden="true">{meta[c].icon(on)}</span>
            {c === "chat" && unread && !on ? <span aria-hidden="true" className="absolute -end-0.5 -top-0.5 grid min-w-5 place-items-center rounded-pill bg-danger px-1 text-[11px] text-on-danger">{unread}</span> : null}
          </button>
        );
      })}
      <button
        ref={(el) => { refs.current[controls.length] = el; }}
        type="button"
        tabIndex={focus === controls.length ? 0 : -1}
        onFocus={() => setFocus(controls.length)}
        onClick={onLeave}
        className={cn(btn, "whitespace-nowrap bg-danger px-5 text-base text-on-danger hover:brightness-110")}
      >
        <span className="flex items-center gap-1.5 min-w-0 wrap-anywhere"><span aria-hidden="true">📞</span>Leave</span>
      </button>
    </div>
  );
};
