"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { Avatar, AvatarFallback, type AvatarTone } from "./avatar";
import { MorphIcon } from "./delight";
import { useCalm } from "./motion/hooks";
import { Timestamp } from "./practical";
import { usePortalContainer } from "./utilities";

export interface SocialAuthor {
  name: string;
  initials: string;
  tone?: AvatarTone;
  handle?: string;
}

/* ==========================================================================
   Stories: a row of rings + a full-screen viewer
   ========================================================================== */

export interface StoryItem {
  id: string;
  /** What shows full screen (an image, a gradient, text…). */
  content: React.ReactNode;
  /** Spoken description of this story frame. */
  label: string;
  /** How long it shows, in ms. */
  duration?: number;
}

export interface Story {
  id: string;
  author: SocialAuthor;
  items: StoryItem[];
  seen?: boolean;
}

export interface StoryRingProps extends React.ComponentProps<"ul"> {
  stories: Story[];
  onOpenStory: (index: number) => void;
  label?: string;
}

/** StoryRing — round avatars with a coloured ring until they're seen. */
export function StoryRing({ stories, onOpenStory, label = "Stories", className, ...props }: StoryRingProps) {
  return (
    <ul aria-label={label} data-slot="story-ring" className={cn("m-0 flex list-none gap-3 overflow-x-auto p-1 pb-2", className)} {...props}>
      {stories.map((s, i) => (
        <li key={s.id} className="shrink-0">
          <button
            type="button"
            onClick={() => onOpenStory(i)}
            aria-label={`${s.author.name}'s story, ${s.items.length} ${s.items.length === 1 ? "part" : "parts"}${s.seen ? ", seen" : ""}`}
            className="flex w-[4.5rem] flex-col items-center gap-1.5 rounded-[14px] outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <span className={cn("rounded-full p-[3px]", s.seen ? "bg-line" : "bg-[conic-gradient(from_200deg,var(--yay-chart-1),var(--yay-color-accent),var(--yay-chart-4),var(--yay-chart-1))]")}>
              <span className="block rounded-full bg-canvas p-[2px]">
                <Avatar size="lg" aria-hidden="true" className="shadow-none"><AvatarFallback tone={s.author.tone}>{s.author.initials}</AvatarFallback></Avatar>
              </span>
            </span>
            <span className={cn("max-w-full truncate text-xs", s.seen ? "text-fg-muted" : "font-semibold")}>{s.author.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export interface StoryViewerProps {
  stories: Story[];
  /** Which story is open (null = closed). */
  openIndex: number | null;
  onOpenIndexChange: (index: number | null) => void;
  /** Called when a story has been shown, to mark it seen. */
  onSeen?: (storyId: string) => void;
  /** Reply box under the story; gets the text. */
  onReply?: (storyId: string, text: string) => void;
}

/**
 * StoryViewer — full-screen stories that move on by themselves. Tap the left
 * or right half (or ← →) to go back or forward, hold (or Space) to pause,
 * Escape to close. Each frame's description is read out. In calm mode
 * nothing advances on its own.
 */
export function StoryViewer({ stories, openIndex, onOpenIndexChange, onSeen, onReply }: StoryViewerProps) {
  const [item, setItem] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [reply, setReply] = React.useState("");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const calm = useCalm(rootRef);
  const story = openIndex !== null ? stories[openIndex] : undefined;
  const frame = story?.items[item];
  const duration = frame?.duration ?? 5000;

  React.useEffect(() => {
    setItem(0);
    setProgress(0);
    if (story) onSeen?.(story.id);
  }, [openIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = React.useCallback(() => {
    if (!story) return;
    setProgress(0);
    if (item < story.items.length - 1) setItem((i) => i + 1);
    else if (openIndex! < stories.length - 1) onOpenIndexChange(openIndex! + 1);
    else onOpenIndexChange(null);
  }, [story, item, openIndex, stories.length, onOpenIndexChange]);
  const prev = () => {
    setProgress(0);
    if (item > 0) setItem((i) => i - 1);
    else if (openIndex! > 0) onOpenIndexChange(openIndex! - 1);
  };

  // auto-advance
  React.useEffect(() => {
    if (!story || paused || calm || reply) return;
    const started = performance.now() - progress * duration;
    let raf = 0;
    const tick = (t: number) => {
      const p = (t - started) / duration;
      if (p >= 1) {
        next();
        return;
      }
      setProgress(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [story, item, paused, calm, reply, duration, next]); // eslint-disable-line react-hooks/exhaustive-deps

  const press = React.useRef<number | null>(null);

  return (
    <DialogPrimitive.Root open={openIndex !== null} onOpenChange={(o) => !o && onOpenIndexChange(null)}>
      <DialogPrimitive.Portal container={usePortalContainer()}>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[rgb(10_10_14/0.92)] data-[state=open]:animate-yay-fade-in motion-reduce:animate-none!" />
        <DialogPrimitive.Content
          ref={rootRef}
          data-slot="story-viewer"
          aria-describedby={undefined}
          onKeyDown={(e) => {
            if (e.target instanceof HTMLInputElement) return;
            if (e.key === "ArrowRight") next();
            else if (e.key === "ArrowLeft") prev();
            else if (e.key === " ") setPaused((p) => !p);
            else return;
            e.preventDefault();
          }}
          className="fixed inset-0 z-50 m-auto flex h-[min(100dvh,52rem)] w-full max-w-md flex-col overflow-hidden bg-[#111] text-white outline-none sm:h-[min(92dvh,52rem)] sm:rounded-[24px]"
        >
          {story && frame ? (
            <>
              <DialogPrimitive.Title className="sr-only">
                {story.author.name}'s story, part {item + 1} of {story.items.length}
              </DialogPrimitive.Title>
              <div className="absolute inset-x-0 top-0 z-20 flex flex-col gap-3 bg-gradient-to-b from-black/60 to-transparent p-3 pb-8">
                <div className="flex gap-1" aria-hidden="true">
                  {story.items.map((it, i) => (
                    <span key={it.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                      <span className="block h-full bg-white" style={{ width: `${i < item ? 100 : i === item ? progress * 100 : 0}%` }} />
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Avatar size="sm"><AvatarFallback tone={story.author.tone}>{story.author.initials}</AvatarFallback></Avatar>
                  <span className="flex-1 text-sm font-semibold">{story.author.name}</span>
                  <button type="button" aria-label={paused ? "Play" : "Pause"} aria-pressed={paused} onClick={() => setPaused((p) => !p)} className="grid size-9 place-items-center rounded-full outline-none hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white">
                    <MorphIcon icon="play" active={!paused} className="size-4" />
                  </button>
                  <DialogPrimitive.Close aria-label="Close" className="grid size-9 place-items-center rounded-full text-lg outline-none hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white">✕</DialogPrimitive.Close>
                </div>
              </div>

              <div
                className="relative min-h-0 flex-1 select-none"
                onPointerDown={() => {
                  press.current = Date.now();
                  setPaused(true);
                }}
                onPointerUp={(e) => {
                  const held = press.current ? Date.now() - press.current : 0;
                  press.current = null;
                  setPaused(false);
                  if (held > 250) return; // a hold just pauses
                  const r = e.currentTarget.getBoundingClientRect();
                  if (e.clientX - r.left < r.width / 3) prev();
                  else next();
                }}
                onPointerCancel={() => setPaused(false)}
              >
                <div role="img" aria-label={frame.label} className="absolute inset-0">
                  {frame.content}
                </div>
                <span role="status" className="sr-only">{frame.label}</span>
              </div>

              <div className="z-20 flex gap-2 bg-gradient-to-t from-black/60 to-transparent p-3 pt-6">
                <button type="button" aria-label="Previous" onClick={prev} className="grid size-10 place-items-center rounded-full bg-white/15 outline-none hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white">‹</button>
                {onReply ? (
                  <form
                    className="flex flex-1"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!reply.trim()) return;
                      onReply(story.id, reply.trim());
                      setReply("");
                    }}
                  >
                    <input
                      aria-label={`Reply to ${story.author.name}`}
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder={`Reply to ${story.author.name.split(" ")[0]}…`}
                      className="h-10 w-full rounded-full border-2 border-white/40 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/60 focus-visible:border-white"
                    />
                  </form>
                ) : <span className="flex-1" />}
                <button type="button" aria-label="Next" onClick={next} className="grid size-10 place-items-center rounded-full bg-white/15 outline-none hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white">›</button>
              </div>
            </>
          ) : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/* ==========================================================================
   PostCard — a social post
   ========================================================================== */

export interface Post {
  id: string;
  author: SocialAuthor;
  at: Date | string;
  text?: string;
  /** Photos or other media, each with a description. */
  media?: { content: React.ReactNode; label: string }[];
  likes: number;
  comments: number;
  liked?: boolean;
  saved?: boolean;
  place?: string;
}

export interface PostCardProps extends Omit<React.ComponentProps<"article">, "onToggle"> {
  post: Post;
  onLikeChange?: (liked: boolean) => void;
  onSaveChange?: (saved: boolean) => void;
  onComment?: () => void;
  onShare?: () => void;
  locale?: string;
}

/**
 * PostCard — author, photos you can swipe through, the caption with “more”,
 * and like / comment / share / save. Counts are read with their action.
 */
export function PostCard({ post, onLikeChange, onSaveChange, onComment, onShare, locale, className, ...props }: PostCardProps) {
  const [liked, setLiked] = React.useState(Boolean(post.liked));
  const [saved, setSaved] = React.useState(Boolean(post.saved));
  const [slide, setSlide] = React.useState(0);
  const [expanded, setExpanded] = React.useState(false);
  const likes = post.likes + (liked && !post.liked ? 1 : !liked && post.liked ? -1 : 0);
  const n = new Intl.NumberFormat(locale, { notation: "compact" });
  const media = post.media ?? [];
  const long = (post.text?.length ?? 0) > 140;
  const swipe = React.useRef<number | null>(null);
  const titleId = React.useId();

  return (
    <article aria-labelledby={titleId} data-slot="post-card" className={cn("flex flex-col overflow-hidden rounded-card border-2 border-line bg-surface text-fg", className)} {...props}>
      <header className="flex items-center gap-3 px-4 py-3">
        <Avatar size="sm"><AvatarFallback tone={post.author.tone}>{post.author.initials}</AvatarFallback></Avatar>
        <div className="min-w-0 flex-1">
          <h3 id={titleId} className="m-0 truncate text-sm font-semibold">
            {post.author.name}
            <span className="sr-only">'s post</span>
          </h3>
          <p className="m-0 truncate text-xs text-fg-muted">
            <Timestamp date={post.at} locale={locale} />
            {post.place ? ` · ${post.place}` : ""}
          </p>
        </div>
      </header>

      {media.length ? (
        <div
          role="group"
          aria-roledescription="carousel"
          aria-label={`Photos, ${slide + 1} of ${media.length}`}
          className="relative aspect-square touch-pan-y overflow-hidden bg-sunken"
          onPointerDown={(e) => (swipe.current = e.clientX)}
          onPointerUp={(e) => {
            if (swipe.current === null) return;
            const dx = e.clientX - swipe.current;
            swipe.current = null;
            if (Math.abs(dx) > 40) setSlide((s) => Math.max(0, Math.min(media.length - 1, s + (dx < 0 ? 1 : -1))));
          }}
          onDoubleClick={() => {
            if (!liked) {
              setLiked(true);
              onLikeChange?.(true);
            }
          }}
        >
          <div className="flex h-full transition-transform duration-300 motion-reduce:transition-none" style={{ transform: `translateX(${-slide * 100}%)` }}>
            {media.map((m, i) => (
              <div key={i} role="img" aria-label={m.label} aria-hidden={i !== slide || undefined} className="h-full w-full shrink-0">
                {m.content}
              </div>
            ))}
          </div>
          {media.length > 1 ? (
            <>
              <button type="button" aria-label="Previous photo" disabled={slide === 0} onClick={() => setSlide((s) => s - 1)} className={navBtn("start-2")}>‹</button>
              <button type="button" aria-label="Next photo" disabled={slide === media.length - 1} onClick={() => setSlide((s) => s + 1)} className={navBtn("end-2")}>›</button>
              <span aria-hidden="true" className="absolute inset-x-0 bottom-2 flex justify-center gap-1">
                {media.map((_, i) => <span key={i} className={cn("size-1.5 rounded-full", i === slide ? "bg-white" : "bg-white/50")} />)}
              </span>
            </>
          ) : null}
        </div>
      ) : null}

      <div className="flex items-center gap-1 px-2 pt-2">
        <button type="button" aria-pressed={liked} aria-label={`Like, ${n.format(likes)} likes`} onClick={() => { setLiked(!liked); onLikeChange?.(!liked); }} className={actionBtn}>
          <MorphIcon icon="heart" active={liked} className="size-6" />
          <span aria-hidden="true" className="text-sm font-semibold tabular-nums">{n.format(likes)}</span>
        </button>
        <button type="button" aria-label={`Comment, ${n.format(post.comments)} comments`} onClick={onComment} className={actionBtn}>
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>
          <span aria-hidden="true" className="text-sm font-semibold tabular-nums">{n.format(post.comments)}</span>
        </button>
        <button type="button" aria-label="Share" onClick={onShare} className={actionBtn}>
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" /></svg>
        </button>
        <button type="button" aria-pressed={saved} aria-label="Save" onClick={() => { setSaved(!saved); onSaveChange?.(!saved); }} className={cn(actionBtn, "ms-auto")}>
          <svg viewBox="0 0 24 24" className="size-6" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
        </button>
      </div>

      {post.text ? (
        <div className="px-4 pb-4 pt-1 text-sm leading-relaxed">
          <p className={cn("m-0", long && !expanded && "line-clamp-2")}>
            <span className="font-semibold">{post.author.handle ?? post.author.name}</span> {post.text}
          </p>
          {long ? (
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded((x) => !x)} className="mt-0.5 rounded text-sm font-semibold text-fg-muted outline-none hover:text-fg focus-visible:outline-2 focus-visible:outline-focus">
              {expanded ? "less" : "more"}
            </button>
          ) : null}
        </div>
      ) : <div className="pb-2" />}
    </article>
  );
}

const actionBtn =
  "inline-flex h-10 items-center gap-1.5 rounded-pill px-2.5 outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus aria-pressed:text-primary";
const navBtn = (side: string) =>
  cn("absolute top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-lg text-white outline-none hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-0", side);
