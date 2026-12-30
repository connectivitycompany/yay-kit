"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { isTouchDevice } from "../lib/input-modality";
import { Avatar, AvatarFallback } from "./avatar";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Timestamp } from "./practical";
import type { SocialAuthor } from "./social";

/* ==========================================================================
   CommentThread — nested comments with reply, like and collapse
   ========================================================================== */

export interface Comment {
  id: string;
  author: SocialAuthor;
  at: Date | string;
  text: string;
  likes?: number;
  liked?: boolean;
  /** Marks the post's author or a moderator. */
  badge?: string;
  replies?: Comment[];
}

export interface CommentThreadProps extends Omit<ComponentProps<"section">, "onSubmit"> {
  comments: Comment[];
  /** Called with the parent id (null = top level) and the text. */
  onReply?: (parentId: string | null, text: string) => void;
  onLikeChange?: (id: string, liked: boolean) => void;
  title?: string;
  /** Deepest level that still indents; deeper replies stay at this level. */
  maxDepth?: number;
  locale?: string;
}

const countAll = (cs: Comment[]): number => cs.reduce((n, c) => n + 1 + countAll(c.replies ?? []), 0);

const ReplyBox = ({ label, onSend, onCancel, autoFocus }: { label: string; onSend: (t: string) => void; onCancel?: () => void; autoFocus?: boolean }) => {
  const [text, setText] = useState("");
  const id = useId();
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onSend(text.trim());
        setText("");
      }}
    >
      <label htmlFor={id} className="sr-only">{label}</label>
      <textarea
        id={id}
        rows={2}
        autoFocus={autoFocus && !isTouchDevice()}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && onCancel) onCancel();
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit();
        }}
        placeholder={label}
        className="w-full resize-y rounded-[calc(12px*var(--yay-radius-scale,1))] border-2 border-line bg-surface px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-muted focus-visible:border-fg"
      />
      <div className="flex justify-end gap-2">
        {onCancel ? <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button> : null}
        <Button type="submit" size="sm" disabled={!text.trim()}>Post</Button>
      </div>
    </form>
  );
};

const CommentItem = ({ c, depth, ctx }: { c: Comment; depth: number; ctx: { onReply?: CommentThreadProps["onReply"]; onLikeChange?: CommentThreadProps["onLikeChange"]; maxDepth: number; locale?: string } }) => {
  const [liked, setLiked] = useState(!!c.liked);
  const [replying, setReplying] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const likes = (c.likes ?? 0) - (c.liked ? 1 : 0) + (liked ? 1 : 0);
  const kids = c.replies ?? [];
  const nameId = useId();
  return (
    <li aria-labelledby={nameId} className="flex flex-col gap-2">
      <div className="flex gap-3">
        <Avatar size="sm" className="shrink-0"><AvatarFallback tone={c.author.tone}>{c.author.initials}</AvatarFallback></Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="m-0 flex flex-wrap items-baseline gap-x-2 text-sm">
            <span id={nameId} className="font-semibold">{c.author.name}</span>
            {c.badge ? <span className="rounded-[min(var(--yay-radius-pill),0.875rem)] bg-sunken px-2 text-xs font-semibold">{c.badge}</span> : null}{" "}
            <span className="text-xs text-fg-muted"><Timestamp date={c.at} locale={ctx.locale} /></span>
          </p>
          <p className="m-0 whitespace-pre-line break-words">{c.text}</p>
          <div className="flex flex-wrap items-center gap-1 text-sm">
            <button
              type="button"
              aria-pressed={liked}
              aria-label={`Like ${c.author.name}'s comment, ${likes} ${likes === 1 ? "like" : "likes"}`}
              onClick={() => {
                setLiked(!liked);
                ctx.onLikeChange?.(c.id, !liked);
              }}
              className={cn("flex items-center gap-1 rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 py-1 font-semibold outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus", liked ? "text-danger" : "text-fg-muted")}
            >
              <span aria-hidden="true">{liked ? "♥" : "♡"}</span>
              <span aria-hidden="true" className="tabular-nums">{likes || ""}</span>
            </button>
            {ctx.onReply ? (
              <button type="button" aria-expanded={replying} onClick={() => setReplying((r) => !r)} className="rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 py-1 font-semibold text-fg-muted outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus min-w-0 wrap-anywhere">
                Reply{" "}<span className="sr-only">to {c.author.name}</span>
              </button>
            ) : null}
            {kids.length ? (
              <button type="button" aria-expanded={!collapsed} onClick={() => setCollapsed((v) => !v)} className="rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 py-1 font-semibold text-fg-muted outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus min-w-0 wrap-anywhere">
                {collapsed ? `Show ${countAll(kids)} ${countAll(kids) === 1 ? "reply" : "replies"}` : "Hide replies"}
              </button>
            ) : null}
          </div>
          {replying && ctx.onReply ? (
            <ReplyBox
              autoFocus={!isTouchDevice()}
              label={`Reply to ${c.author.name}`}
              onCancel={() => setReplying(false)}
              onSend={(t) => {
                ctx.onReply?.(c.id, t);
                setReplying(false);
                setCollapsed(false);
              }}
            />
          ) : null}
        </div>
      </div>
      {kids.length && !collapsed ? (
        <ul className={cn("m-0 flex list-none flex-col gap-4 p-0", depth < ctx.maxDepth && "ms-4 border-s-2 border-dashed border-line ps-4 sm:ms-[18px]")}>
          {kids.map((k) => <CommentItem key={k.id} c={k} depth={depth + 1} ctx={ctx} />)}
        </ul>
      ) : null}
    </li>
  );
};

/**
 * CommentThread — comments with replies under them. Each comment is a list
 * item named by its author; Like is a toggle with the count; Reply opens a box
 * right there (⌘/Ctrl+Enter posts, Esc cancels); long threads collapse.
 */
export const CommentThread = ({ comments, onReply, onLikeChange, title = "Comments", maxDepth = 3, locale, className, ...props }: CommentThreadProps) => {
  const id = useId();
  const total = countAll(comments);
  return (
    <section aria-labelledby={id} data-slot="comment-thread" className={cn("flex flex-col gap-5 text-fg", className)} {...props}>
      <h3 id={id} className="m-0 font-display text-lg font-extrabold">
        {title} <span className="text-fg-muted">({total})</span>
      </h3>
      {onReply ? <ReplyBox label="Add a comment" onSend={(t) => onReply(null, t)} /> : null}
      {comments.length ? (
        <ul className="m-0 flex list-none flex-col gap-5 p-0">
          {comments.map((c) => <CommentItem key={c.id} c={c} depth={1} ctx={{ onReply, onLikeChange, maxDepth, locale }} />)}
        </ul>
      ) : (
        <p className="m-0 text-sm text-fg-muted">No comments yet. Say something nice!</p>
      )}
    </section>
  );
};

/** Add a reply to a comment tree without mutating it. */
export const addReply = (comments: Comment[], parentId: string | null, reply: Comment): Comment[] => {
  if (parentId === null) return [...comments, reply];
  return comments.map((c) => (c.id === parentId ? { ...c, replies: [...(c.replies ?? []), reply] } : { ...c, replies: c.replies ? addReply(c.replies, parentId, reply) : c.replies }));
};

/* ==========================================================================
   NotificationCenter — a bell with an inbox popover
   ========================================================================== */

export interface AppNotification {
  id: string;
  title: string;
  body?: string;
  at: Date | string;
  read?: boolean;
  /** A small emoji or icon on the left. */
  icon?: ReactNode;
  href?: string;
}

export interface NotificationCenterProps {
  notifications: AppNotification[];
  onRead?: (id: string) => void;
  onReadAll?: () => void;
  onOpen?: (n: AppNotification) => void;
  locale?: string;
  className?: string;
  /** Shown when the list is empty. */
  empty?: ReactNode;
}

/**
 * NotificationCenter — a bell button that says how many are unread, opening a
 * list with All / Unread tabs and "Mark all as read". Unread items have a dot
 * and the words "Unread" for screen readers.
 */
export const NotificationCenter = ({ notifications, onRead, onReadAll, onOpen, locale, className, empty = "You're all caught up." }: NotificationCenterProps) => {
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;
  const list = tab === "unread" ? notifications.filter((n) => !n.read) : notifications;
  const headingId = useId();
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        className={cn("relative grid size-10 place-items-center rounded-full border-2 border-line bg-surface text-lg outline-none hover:border-fg focus-visible:outline-2 focus-visible:outline-focus", className)}
      >
        <span aria-hidden="true">🔔</span>
        {unread ? (
          <span aria-hidden="true" className="absolute -end-1 -top-1 grid min-w-5 place-items-center rounded-pill border-2 border-surface bg-primary px-1 text-[11px] font-bold text-on-primary">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent align="end" aria-labelledby={headingId} className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-line px-4 py-3">
          <h2 id={headingId} className="m-0 font-display text-base font-extrabold">Notifications</h2>
          {unread && onReadAll ? <button type="button" onClick={onReadAll} className="min-w-0 wrap-anywhere text-sm font-semibold underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-focus">Mark all as read</button> : null}
        </div>
        <div role="tablist" aria-label="Show" className="flex gap-1 px-3 pt-2">
          {(["all", "unread"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn("max-w-full wrap-anywhere rounded-[min(var(--yay-radius-pill),1rem)] px-3 py-1 text-sm font-semibold outline-none focus-visible:outline-2 focus-visible:outline-focus", tab === t ? "bg-fg text-surface" : "text-fg-muted hover:bg-sunken")}
            >
              {t === "all" ? "All" : `Unread (${unread})`}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="max-h-[22rem] overflow-y-auto p-2">
          {list.length ? (
            <ul className="m-0 flex list-none flex-col p-0">
              {list.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!n.read) onRead?.(n.id);
                      if (onOpen) {
                        setOpen(false);
                        onOpen(n);
                      }
                    }}
                    className={cn("flex w-full gap-3 rounded-[calc(12px*var(--yay-radius-scale,1))] p-2 text-start outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus", !n.read && "bg-sunken/60")}
                  >
                    {n.icon ? <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-lg">{n.icon}</span> : null}
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{!n.read ? <><span className="sr-only">Unread:</span>{" "}</> : null}{n.title}</span>
                      {n.body ? <span className="block text-sm text-fg-muted">{n.body}</span> : null}
                      <span className="block text-xs text-fg-muted"><Timestamp date={n.at} locale={locale} /></span>
                    </span>
                    {!n.read ? <span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full bg-primary" /> : null}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 p-6 text-center text-sm text-fg-muted">{empty}</p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

/* ==========================================================================
   Poll — vote, then see results
   ========================================================================== */

export interface PollOption { id: string; label: string; votes: number }

export interface PollProps extends Omit<ComponentProps<"form">, "onSubmit"> {
  question: string;
  options: PollOption[];
  /** The id you voted for, if any; results show when set. */
  value?: string | null;
  onVote?: (id: string) => void;
  /** Footnote, e.g. "Closes in 2 days". */
  meta?: ReactNode;
  locale?: string;
}

/**
 * Poll — pick one answer and vote; then each answer shows its share as a bar
 * with the percent and count in words. Your pick is marked with ✓.
 */
export const Poll = ({ question, options, value: valueProp, onVote, meta, locale, className, ...props }: PollProps) => {
  const [picked, setPicked] = useState<string | null>(null);
  const [own, setOwn] = useState<string | null>(null);
  const voted = valueProp !== undefined ? valueProp : own;
  const qid = useId();
  const n = new Intl.NumberFormat(locale);
  const total = options.reduce((a, o) => a + o.votes, 0) + (voted && valueProp === undefined ? 1 : 0);
  const votesFor = (o: PollOption) => o.votes + (voted === o.id && valueProp === undefined ? 1 : 0);
  return (
    <form
      aria-labelledby={qid}
      data-slot="poll"
      className={cn("flex flex-col gap-3 rounded-card border-2 border-line bg-surface p-5 text-fg", className)}
      onSubmit={(e) => {
        e.preventDefault();
        if (!picked) return;
        setOwn(picked);
        onVote?.(picked);
      }}
      {...props}
    >
      <p id={qid} className="m-0 font-display text-lg font-extrabold">{question}</p>
      {voted ? (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {options.map((o) => {
            const v = votesFor(o);
            const pct = total ? Math.round((v / total) * 100) : 0;
            const mine = voted === o.id;
            return (
              <li key={o.id} className="relative overflow-hidden rounded-[calc(12px*var(--yay-radius-scale,1))] border-2 border-line px-3 py-2">
                <span aria-hidden="true" className={cn("absolute inset-y-0 start-0 transition-[width] duration-500 motion-reduce:transition-none", mine ? "bg-primary/25" : "bg-sunken")} style={{ width: `${pct}%` }} />
                <span className="relative flex items-center gap-2 text-sm">
                  <span className={cn("flex-1", mine && "font-semibold")}>{mine ? <span aria-hidden="true">✓ </span> : null}{o.label}{mine ? <>{" "}<span className="sr-only">(your vote)</span></> : null}</span>
                  <span className="font-semibold tabular-nums">{pct}%</span>
                  <span className="sr-only">, {n.format(v)} {v === 1 ? "vote" : "votes"}</span>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="sr-only">{question}</legend>
          {options.map((o) => (
            <label key={o.id} className={cn("flex cursor-pointer items-center gap-3 rounded-[calc(12px*var(--yay-radius-scale,1))] border-2 px-3 py-2 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus min-w-0 wrap-anywhere", picked === o.id ? "border-fg bg-sunken font-semibold" : "border-line hover:border-fg")}>
              <input type="radio" name={qid} value={o.id} checked={picked === o.id} onChange={() => setPicked(o.id)} className="size-4 accent-[var(--yay-color-primary)]" />
              {o.label}
            </label>
          ))}
        </fieldset>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-fg-muted wrap-anywhere">
        <span role="status">{voted ? `${n.format(total)} votes · thanks for voting` : `${n.format(total)} votes`}{meta ? <> · {meta}</> : null}</span>
        {!voted ? <Button type="submit" size="sm" disabled={!picked}>Vote</Button> : null}
      </div>
    </form>
  );
};

/* ==========================================================================
   Leaderboard — ranked people with a podium for the top three
   ========================================================================== */

export interface LeaderboardEntry {
  id: string;
  name: string;
  initials: string;
  tone?: SocialAuthor["tone"];
  score: number;
  /** Places moved since last time (+2 up, -1 down). */
  change?: number;
  /** Highlights "you". */
  me?: boolean;
}

export interface LeaderboardProps extends ComponentProps<"section"> {
  entries: LeaderboardEntry[];
  title?: string;
  unit?: string;
  locale?: string;
  /** How many to list (the "you" row is always shown). */
  limit?: number;
}

const medal = ["🥇", "🥈", "🥉"];

/**
 * Leaderboard — an ordered list, highest first. The top three get medals;
 * your own row is highlighted and always shown, even below the limit.
 * Rank, name, score and movement are all read out in words.
 */
export const Leaderboard = ({ entries, title = "Leaderboard", unit = "points", locale, limit = 10, className, ...props }: LeaderboardProps) => {
  const id = useId();
  const n = new Intl.NumberFormat(locale);
  const ranked = [...entries].sort((a, b) => b.score - a.score).map((e, i) => ({ ...e, rank: i + 1 }));
  const shown = ranked.slice(0, limit);
  const me = ranked.find((e) => e.me);
  if (me && me.rank > limit) shown.push(me);
  return (
    <section aria-labelledby={id} data-slot="leaderboard" className={cn("flex flex-col gap-3 text-fg", className)} {...props}>
      <h3 id={id} className="m-0 font-display text-lg font-extrabold">{title}</h3>
      <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
        {shown.map((e, i) => (
          <li
            key={e.id}
            aria-label={`${e.rank}. ${e.name}${e.me ? " (you)" : ""}, ${n.format(e.score)} ${unit}${e.change ? `, ${e.change > 0 ? "up" : "down"} ${Math.abs(e.change)}` : ""}`}
            className={cn(
              "flex items-center gap-3 rounded-[calc(14px*var(--yay-radius-scale,1))] border-2 px-3 py-2",
              e.me ? "border-primary bg-primary/10" : "border-line bg-surface",
              i > 0 && shown[i - 1]!.rank !== e.rank - 1 && "mt-4",
            )}
          >
            <span aria-hidden="true" className="w-7 text-center font-display font-extrabold tabular-nums">{e.rank <= 3 ? medal[e.rank - 1] : e.rank}</span>
            <Avatar size="sm" aria-hidden="true"><AvatarFallback tone={e.tone}>{e.initials}</AvatarFallback></Avatar>
            <span aria-hidden="true" className="min-w-0 flex-1 truncate font-semibold">{e.name}{e.me ? " (you)" : ""}</span>
            {e.change ? <span aria-hidden="true" className={cn("text-xs font-bold", e.change > 0 ? "text-success" : "text-danger")}>{e.change > 0 ? "▲" : "▼"}{Math.abs(e.change)}</span> : null}
            <span aria-hidden="true" className="font-display font-extrabold tabular-nums">{n.format(e.score)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
};

/* ==========================================================================
   CookieConsent — a fair cookie banner
   ========================================================================== */

export interface ConsentCategory {
  id: string;
  label: string;
  description: string;
  /** Always on (e.g. needed to log in). */
  required?: boolean;
}

export interface CookieConsentProps extends Omit<ComponentProps<"section">, "onChange"> {
  categories?: ConsentCategory[];
  /** Called with the ids people allowed. */
  onDecide: (allowed: string[]) => void;
  policyHref?: string;
  /** Where it sits. "inline" is for docs and settings pages. */
  position?: "bottom" | "inline";
}

const defaultCategories: ConsentCategory[] = [
  { id: "needed", label: "Needed", description: "Log-in, your basket and security. The site can't work without these.", required: true },
  { id: "preferences", label: "Preferences", description: "Remembers things like your language and theme." },
  { id: "analytics", label: "Analytics", description: "Counts visits so we can see what to improve. No ads." },
  { id: "marketing", label: "Marketing", description: "Lets partners show you ads elsewhere." },
];

/**
 * CookieConsent — "Accept all" and "Only needed" are equally big and come
 * first, so saying no is as easy as saying yes. "Choose" opens switches for
 * each kind. It's a labelled region, not a modal, so the page stays usable.
 */
export const CookieConsent = ({ categories = defaultCategories, onDecide, policyHref, position = "bottom", className, ...props }: CookieConsentProps) => {
  const [choosing, setChoosing] = useState(false);
  const [on, setOn] = useState<string[]>(categories.filter((c) => c.required).map((c) => c.id));
  const id = useId();
  const needed = categories.filter((c) => c.required).map((c) => c.id);
  return (
    <section
      aria-labelledby={id}
      data-slot="cookie-consent"
      className={cn(
        "flex flex-col gap-3 rounded-card border-2 border-line bg-surface p-5 text-fg shadow-sticker",
        position === "bottom" && "fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl",
        className,
      )}
      {...props}
    >
      <h2 id={id} className="m-0 flex items-center gap-2 font-display text-lg font-extrabold"><span aria-hidden="true">🍪</span>Cookies, your call</h2>
      <p className="m-0 text-sm text-fg-muted">
        We use a few cookies to run the site, and some only if you say yes.
        {policyHref ? <> <a href={policyHref} className="font-semibold text-fg underline underline-offset-4">Read the cookie policy</a>.</> : null}
      </p>
      {choosing ? (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {categories.map((c) => {
            const checked = c.required || on.includes(c.id);
            return (
              <li key={c.id}>
                <label className="flex items-start gap-3 rounded-[calc(12px*var(--yay-radius-scale,1))] border-2 border-line p-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus">
                  <input
                    type="checkbox"
                    role="switch"
                    checked={checked}
                    disabled={c.required}
                    onChange={(e) => setOn((v) => (e.target.checked ? [...v, c.id] : v.filter((x) => x !== c.id)))}
                    className="mt-1 size-4 accent-[var(--yay-color-primary)]"
                  />
                  <span className="text-sm">
                    <span className="block font-semibold">{c.label}{c.required ? <span className="font-normal text-fg-muted"> · always on</span> : null}</span>
                    <span className="text-fg-muted">{c.description}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {choosing ? (
          <Button onClick={() => onDecide([...new Set([...needed, ...on])])}>Save my choices</Button>
        ) : (
          <>
            <Button onClick={() => onDecide(categories.map((c) => c.id))}>Accept all</Button>
            <Button variant="solid" onClick={() => onDecide(needed)}>Only needed</Button>
            <Button variant="ghost" onClick={() => setChoosing(true)}>Choose</Button>
          </>
        )}
      </div>
    </section>
  );
};
