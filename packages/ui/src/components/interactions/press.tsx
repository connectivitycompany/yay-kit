"use client";

import { useCallback, useEffect, useId, useRef, useState, type ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { useCalm } from "../motion/hooks";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { useSound } from "../sounds";

const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

/* ---- LikeButton -------------------------------------------------------------- */

export interface LikeButtonProps extends Omit<ComponentProps<"button">, "onChange"> {
  liked?: boolean;
  defaultLiked?: boolean;
  onLikedChange?: (liked: boolean) => void;
  /** Count before your own like. */
  count?: number;
  label?: string;
  locale?: string;
}

/** LikeButton — the heart pops, a little burst flies out, and the count ticks up. */
export const LikeButton = ({ liked: likedProp, defaultLiked = false, onLikedChange, count = 0, label = "Like", locale, className, ...props }: LikeButtonProps) => {
  const ref = useRef<HTMLButtonElement>(null);
  const calm = useCalm(ref);
  const [inner, setInner] = useState(defaultLiked);
  const liked = likedProp ?? inner;
  const [burst, setBurst] = useState(0);
  const play = useSound();
  const total = count + (liked ? 1 : 0);
  const shown = new Intl.NumberFormat(locale ?? "en-US", { notation: total >= 10000 ? "compact" : "standard" }).format(total);
  return (
    <button
      ref={ref}
      type="button"
      data-slot="like-button"
      aria-pressed={liked}
      aria-label={`${label}, ${shown}`}
      onClick={() => {
        const next = !liked;
        if (likedProp === undefined) setInner(next);
        onLikedChange?.(next);
        if (next) {
          setBurst((b) => b + 1);
          play("pop");
        }
      }}
      className={cn(
        "relative inline-flex h-11 items-center gap-2 rounded-pill border-2 border-line bg-surface px-4 text-fg font-display font-bold tabular-nums transition-[background-color,border-color,scale] duration-300 active:scale-95",
        "aria-pressed:border-edge aria-pressed:bg-primary aria-pressed:text-on-primary",
        focusRing,
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="relative grid place-items-center">
        <svg key={liked ? `on-${burst}` : "off"} viewBox="0 0 24 24" className={cn("size-5", liked && !calm && "animate-yay-stamp")} fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">
          <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z" />
        </svg>
        {liked && burst && !calm ? (
          <span key={burst} className="pointer-events-none absolute inset-0">
            {Array.from({ length: 7 }, (_, i) => (
              <span
                key={i}
                className="absolute left-1/2 top-1/2 size-1.5 rounded-full animate-[yay-like-burst_520ms_var(--yay-ease-settle)_forwards]"
                style={{ background: ["#ffc531", "#3fc1a0", "#5aa9ff", "#e2569c"][i % 4], ["--a" as string]: `${(i / 7) * 360}deg` }}
              />
            ))}
          </span>
        ) : null}
      </span>
      <span aria-hidden="true">{shown}</span>
    </button>
  );
};

/* ---- EmojiReactions ---------------------------------------------------------- */

export interface Reaction {
  emoji: string;
  label: string;
  count: number;
  reacted?: boolean;
}

export interface EmojiReactionsProps extends Omit<ComponentProps<"div">, "onChange"> {
  reactions: Reaction[];
  onReact: (emoji: string) => void;
  /** Emoji people can add from the "+" picker. */
  choices?: { emoji: string; label: string }[];
  addLabel?: string;
}

/** EmojiReactions — reaction stickers with counts; yours is stamped on. Add more from the picker. */
export const EmojiReactions = ({ reactions, onReact, choices, addLabel = "Add reaction", className, ...props }: EmojiReactionsProps) => {
  const [open, setOpen] = useState(false);
  return (
    <div data-slot="emoji-reactions" role="group" aria-label="Reactions" className={cn("flex flex-wrap items-center gap-1.5", className)} {...props}>
      {reactions
        .filter((r) => r.count > 0 || r.reacted)
        .map((r) => (
          <button
            key={r.emoji}
            type="button"
            aria-pressed={!!r.reacted}
            aria-label={`${r.label}: ${r.count}`}
            onClick={() => onReact(r.emoji)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-pill border-2 border-line bg-surface px-2.5 text-sm font-bold tabular-nums transition-[scale,border-color] hover:border-fg-muted/60 duration-300 active:scale-90",
              "aria-pressed:-rotate-2 aria-pressed:border-edge aria-pressed:bg-accent aria-pressed:text-on-accent aria-pressed:shadow-sticker",
              focusRing,
            )}
          >
            <span aria-hidden="true" className="text-base leading-none">{r.emoji}</span>
            <span aria-hidden="true">{r.count}</span>
          </button>
        ))}
      {choices?.length ? (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button type="button" aria-label={addLabel} className={cn("grid size-8 place-items-center rounded-pill border-2 border-dashed border-fg/30 text-fg-muted hover:text-fg", focusRing)}>
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-2">
            <div role="group" aria-label="Pick a reaction" className="flex gap-1">
              {choices.map((c) => (
                <button
                  key={c.emoji}
                  type="button"
                  aria-label={c.label}
                  onClick={() => {
                    onReact(c.emoji);
                    setOpen(false);
                  }}
                  className={cn("grid size-10 place-items-center rounded-[10px] text-2xl transition-[background-color] hover:bg-sunken", focusRing)}
                >
                  <span aria-hidden="true">{c.emoji}</span>
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
};

/* ---- HoldToConfirm ----------------------------------------------------------- */

export interface HoldToConfirmProps extends Omit<ComponentProps<"button">, "onClick"> {
  onConfirm: () => void;
  /** ms to hold. */
  duration?: number;
  hint?: string;
  tone?: "danger" | "primary";
}

/**
 * HoldToConfirm — for actions you can't undo: press and hold (mouse, touch, or
 * Space/Enter) while it fills. Letting go early cancels.
 */
export const HoldToConfirm = ({ onConfirm, duration = 1200, hint = "Press and hold to confirm", tone = "danger", className, children, ...props }: HoldToConfirmProps) => {
  const [p, setP] = useState(0);
  const raf = useRef(0);
  const start = useRef<number | null>(null);
  const done = useRef(false);
  const hintId = useId();
  const play = useSound();

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    start.current = null;
    if (!done.current) setP(0);
  }, []);
  const begin = () => {
    if (start.current !== null) return;
    done.current = false;
    start.current = performance.now();
    const tick = (now: number) => {
      const v = Math.min(1, (now - start.current!) / duration);
      setP(v);
      if (v >= 1) {
        done.current = true;
        start.current = null;
        play("stamp");
        onConfirm();
        setTimeout(() => {
          done.current = false;
          setP(0);
        }, 700);
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <>
    <button
      type="button"
      data-slot="hold-to-confirm"
      aria-describedby={hintId}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        begin();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerLeave={stop}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") stop();
      }}
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        "relative isolate inline-flex min-h-12 max-w-full select-none items-center justify-center overflow-hidden rounded-[14px] border-[3px] border-edge px-6 py-1 font-display font-extrabold shadow-sticker touch-none",
        tone === "danger" ? "bg-surface text-danger" : "bg-surface text-fg",
        focusRing,
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className={cn("absolute inset-y-0 start-0 -z-10", tone === "danger" ? "bg-danger" : "bg-primary")} style={{ width: `${p * 100}%` }} />
      <span className={cn("transition-colors min-w-0 wrap-anywhere", p > 0.5 && "text-[#fff]")}>{p >= 1 ? "✓" : children}</span>
    </button>
    <span id={hintId} className="sr-only">{hint}</span>
    </>
  );
};

/* ---- GenerateButton ---------------------------------------------------------- */

export interface GenerateButtonProps extends ComponentProps<"button"> {
  status?: "idle" | "working" | "done";
  workingLabel?: string;
  doneLabel?: string;
}

/** GenerateButton — sparkles while it works, then stamps "done". You control `status`. */
export const GenerateButton = ({ status = "idle", workingLabel = "Generating…", doneLabel = "Done!", className, children = "Generate", disabled, ...props }: GenerateButtonProps) => (
  <button
    type="button"
    data-slot="generate-button"
    data-status={status}
    aria-busy={status === "working" || undefined}
    disabled={disabled || status === "working"}
    className={cn(
      "relative isolate inline-flex min-h-12 items-center gap-2 overflow-hidden rounded-[14px] border-[3px] border-edge bg-ink px-6 font-display font-extrabold text-[#fff] shadow-sticker py-1 max-w-full wrap-anywhere",
      "disabled:cursor-progress data-[status=done]:bg-success data-[status=done]:text-on-success",
      focusRing,
      className,
    )}
    {...props}
  >
    {status === "working" ? <span aria-hidden="true" className="yay-holo-sheen yay-holo-anim absolute inset-0 -z-10 opacity-60" /> : null}
    <svg aria-hidden="true" viewBox="0 0 24 24" className={cn("size-5 shrink-0", status === "working" && "animate-yay-breathe")} fill="currentColor">
      <path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 14l.9 2.6L22.5 17.5l-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z" />
    </svg>
    <span key={status} className={cn("min-w-0", status === "done" && "animate-yay-stamp")}>
      {status === "working" ? workingLabel : status === "done" ? doneLabel : children}
    </span>
    <span className="sr-only" role="status">{status === "working" ? workingLabel : status === "done" ? doneLabel : ""}</span>
  </button>
);
