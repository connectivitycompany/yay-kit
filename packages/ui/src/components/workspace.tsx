"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Avatar, AvatarFallback, type AvatarTone } from "./avatar";
import { Button } from "./button";
import { EmojiReactions, type Reaction } from "./interactions/press";
import { Timestamp } from "./practical";

export interface Person {
  id: string;
  name: string;
  initials: string;
  tone?: AvatarTone;
  /** Short name used in @mentions; defaults to the first name. */
  handle?: string;
  /** Shows a small "Bot" or "App" tag. */
  bot?: boolean;
}

/* ==========================================================================
   MessageRow — a flat team-chat message (Slack / Discord style)
   ========================================================================== */

export interface MessageRowProps extends Omit<ComponentProps<"article">, "onReset"> {
  author: Person;
  at: Date | string;
  /** Same author a moment ago: hide the avatar and name, keep the time on hover. */
  continued?: boolean;
  edited?: boolean;
  reactions?: Reaction[];
  onReact?: (emoji: string) => void;
  /** Thread under this message. */
  replies?: { count: number; people?: Person[]; last?: Date | string };
  onOpenThread?: () => void;
  /** Highlights the row (e.g. a message that mentions you). */
  highlight?: boolean;
  locale?: string;
}

/**
 * MessageRow — one message in a channel. Name and time on top, text, then
 * reactions and a "3 replies" link. Actions (react, reply in thread) appear on
 * hover and on keyboard focus. Grouped messages from the same person hide the
 * repeated avatar and name.
 */
export const MessageRow = ({ author, at, continued = false, edited, reactions, onReact, replies, onOpenThread, highlight, locale, className, children, ...props }: MessageRowProps) => {
  const nameId = useId();
  return (
    <article
      aria-labelledby={nameId}
      data-slot="message-row"
      className={cn(
        "group/msg relative flex gap-3 px-4 py-1 hover:bg-sunken/60 focus-within:bg-sunken/60",
        !continued && "mt-2 pt-2",
        highlight && "border-s-4 border-accent bg-accent/10 hover:bg-accent/15",
        className,
      )}
      {...props}
    >
      <div className="w-9 shrink-0">
        {continued ? (
          <span className="invisible block pt-1 text-end text-[10px] tabular-nums text-fg-muted group-hover/msg:visible group-focus-within/msg:visible">
            <Timestamp date={at} format="time" locale={locale} live={false} />
          </span>
        ) : (
          <Avatar size="sm" aria-hidden="true"><AvatarFallback tone={author.tone}>{author.initials}</AvatarFallback></Avatar>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p id={nameId} className={cn("m-0 flex flex-wrap items-baseline gap-x-2 text-sm", continued && "sr-only")}>
          <span className="font-semibold text-fg">{author.name}</span>
          {author.bot ? <span className="rounded-[4px] bg-sunken px-1 text-[10px] font-bold uppercase tracking-wide text-fg-muted">Bot</span> : null}
          <span className="text-xs text-fg-muted"><Timestamp date={at} format="time" locale={locale} live={false} /></span>
        </p>
        <div className="whitespace-pre-line break-words leading-relaxed text-fg [&_a]:font-semibold [&_a]:underline">
          {children}
          {edited ? <span className="ms-1 text-xs text-fg-muted">(edited)</span> : null}
        </div>
        {reactions?.length && onReact ? <EmojiReactions className="mt-1" reactions={reactions} onReact={onReact} /> : null}
        {replies?.count ? (
          <button
            type="button"
            onClick={onOpenThread}
            className="mt-1 flex items-center gap-2 rounded-[8px] px-1 py-0.5 text-sm outline-none hover:bg-surface focus-visible:outline-2 focus-visible:outline-focus"
          >
            {replies.people?.length ? (
              <span aria-hidden="true" className="flex -space-x-1.5 rtl:space-x-reverse">
                {replies.people.slice(0, 3).map((p) => (
                  <Avatar key={p.id} size="sm" className="size-5 text-[8px]"><AvatarFallback tone={p.tone}>{p.initials}</AvatarFallback></Avatar>
                ))}
              </span>
            ) : null}
            <span className="font-semibold text-primary min-w-0 wrap-anywhere">{replies.count} {replies.count === 1 ? "reply" : "replies"}</span>
            {replies.last ? <span className="text-xs text-fg-muted">Last <Timestamp date={replies.last} locale={locale} /></span> : null}
          </button>
        ) : null}
      </div>
      {onOpenThread || onReact ? (
        <div className="absolute -top-3 end-4 hidden gap-0.5 rounded-[10px] border border-line bg-surface p-0.5 shadow-sticker group-hover/msg:flex group-focus-within/msg:flex">
          {onReact ? (
            <button type="button" aria-label={`React to ${author.name}'s message with thumbs up`} onClick={() => onReact("👍")} className="grid size-7 place-items-center rounded-[8px] text-sm outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus">
              <span aria-hidden="true">👍</span>
            </button>
          ) : null}
          {onOpenThread ? (
            <button type="button" aria-label={`Reply in thread to ${author.name}`} onClick={onOpenThread} className="grid size-7 place-items-center rounded-[8px] text-sm outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus">
              <span aria-hidden="true">💬</span>
            </button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
};

/* ==========================================================================
   MentionComposer — a message box with @mention suggestions
   ========================================================================== */

export interface MentionComposerProps extends Omit<ComponentProps<"form">, "onSubmit"> {
  value: string;
  onValueChange: (v: string) => void;
  onSubmit: (v: string) => void;
  people: Person[];
  placeholder?: string;
  label?: string;
  /** Buttons shown under the box (attach, emoji…). */
  tools?: ReactNode;
  disabled?: boolean;
}

const handleOf = (p: Person) => (p.handle ?? p.name.split(" ")[0]!).toLowerCase();

/**
 * MentionComposer — type @ and the people you can mention pop up. ↑/↓ choose,
 * Enter or Tab inserts, Esc closes. Enter sends; Shift+Enter is a new line.
 * The box keeps focus the whole time (aria-activedescendant), and the number
 * of suggestions is announced.
 */
export const MentionComposer = ({ value, onValueChange, onSubmit, people, placeholder = "Write a message…", label = "Message", tools, disabled, className, ...props }: MentionComposerProps) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  const listId = useId();
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  const matches = query === null ? [] : people.filter((p) => handleOf(p).startsWith(query) || p.name.toLowerCase().split(/\s+/).some((w) => w.startsWith(query))).slice(0, 6);
  const open = matches.length > 0;

  const update = (v: string, caret: number) => {
    onValueChange(v);
    const m = /(^|\s)@([\p{L}\p{N}_.-]*)$/u.exec(v.slice(0, caret));
    setQuery(m ? m[2]!.toLowerCase() : null);
    setActive(0);
  };

  const insert = (p: Person) => {
    const el = ref.current!;
    const caret = el.selectionStart;
    const before = value.slice(0, caret).replace(/@([\p{L}\p{N}_.-]*)$/u, `@${handleOf(p)} `);
    const next = before + value.slice(caret);
    onValueChange(next);
    setQuery(null);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(before.length, before.length);
    });
  };

  const send = () => {
    if (!value.trim()) return;
    onSubmit(value.trim());
    setQuery(null);
  };

  return (
    <form
      data-slot="mention-composer"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className={cn("relative flex flex-col gap-2 rounded-card border-2 border-line bg-surface p-2 focus-within:border-fg", className)}
      {...props}
    >
      {open ? (
        <ul id={listId} role="listbox" aria-label="People to mention" className="yay-popup absolute inset-x-2 bottom-full mb-2 flex max-h-64 flex-col overflow-y-auto rounded-[14px] border-2 border-line bg-surface p-1 shadow-sticker-lift">
          {matches.map((p, i) => (
            <li
              key={p.id}
              id={`${listId}-${p.id}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                insert(p);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn("flex cursor-pointer items-center gap-2 rounded-[10px] px-2 py-1.5 text-sm", i === active && "bg-sunken")}
            >
              <Avatar size="sm" aria-hidden="true" className="size-6 text-[9px]"><AvatarFallback tone={p.tone}>{p.initials}</AvatarFallback></Avatar>
              <span className="font-semibold">{p.name}</span>
              <span className="text-fg-muted">@{handleOf(p)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <label className="sr-only" htmlFor={`${listId}-input`}>{label}</label>
      <textarea
        id={`${listId}-input`}
        ref={ref}
        rows={1}
        disabled={disabled}
        value={value}
        placeholder={placeholder}
        aria-autocomplete="list"
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${matches[active]!.id}` : undefined}
        onChange={(e) => update(e.target.value, e.target.selectionStart)}
        onKeyDown={(e) => {
          if (open) {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % matches.length); return; }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + matches.length) % matches.length); return; }
            if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); insert(matches[active]!); return; }
            if (e.key === "Escape") { e.preventDefault(); setQuery(null); return; }
          }
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
          }
        }}
        className="field-sizing-content max-h-48 min-h-10 w-full resize-none bg-transparent px-2 py-1.5 text-fg outline-none placeholder:text-fg-muted"
      />
      <div className="flex items-center gap-1">
        <div className="flex flex-1 items-center gap-1">{tools}</div>
        <span className="hidden text-xs text-fg-muted sm:inline">Shift + Enter for a new line</span>
        <Button type="submit" size="sm" disabled={disabled || !value.trim()}>Send</Button>
      </div>
      <span role="status" className="sr-only">{open ? `${matches.length} ${matches.length === 1 ? "person" : "people"} to mention. Use up and down arrows.` : ""}</span>
    </form>
  );
};

/* ==========================================================================
   ApprovalCard — an agent asks before it acts
   ========================================================================== */

export type ApprovalStatus = "pending" | "approved" | "denied" | "expired";

export interface ApprovalCardProps extends ComponentProps<"section"> {
  /** What the agent wants to do, e.g. "Send 3 emails". */
  action: string;
  agent?: string;
  description?: ReactNode;
  /** The exact thing it will do: recipients, a diff, a command. */
  details?: ReactNode;
  risk?: "low" | "medium" | "high";
  status: ApprovalStatus;
  /** `always` is true when "Always allow this" was ticked. */
  onApprove?: (always: boolean) => void;
  onDeny?: () => void;
}

const riskCopy = { low: "Low risk", medium: "Check this", high: "High risk — can't be undone" } as const;
const riskTone = { low: "bg-sunken text-fg", medium: "bg-[var(--yay-color-warning,var(--yay-color-accent))] text-[var(--yay-color-on-warning,var(--yay-color-on-accent))]", high: "bg-danger text-on-danger" } as const;
const statusCopy = { approved: "✓ Approved — the agent is doing it now.", denied: "✕ Denied — the agent won't do this.", expired: "Expired — ask the agent again if you still want this." } as const;

/**
 * ApprovalCard — a human-in-the-loop check. The agent says what it wants to
 * do and exactly how; you approve, deny or always allow. The risk level is in
 * words, and the decision is announced.
 */
export const ApprovalCard = ({ action, agent = "The agent", description, details, risk = "medium", status, onApprove, onDeny, className, ...props }: ApprovalCardProps) => {
  const [always, setAlways] = useState(false);
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      data-slot="approval-card"
      data-status={status}
      className={cn("flex flex-col gap-3 rounded-card border-2 bg-surface p-4 text-fg", status === "pending" ? "border-fg" : "border-line", className)}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-sunken text-sm">✋</span>
        <p className="m-0 text-sm text-fg-muted">{agent} wants to:</p>
        <span className={cn("ms-auto rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 py-0.5 text-xs font-bold min-w-0 wrap-anywhere", riskTone[risk])}>{riskCopy[risk]}</span>
      </div>
      <h3 id={id} className="m-0 font-display text-lg font-extrabold">{action}</h3>
      {description ? <div className="text-sm text-fg-muted">{description}</div> : null}
      {details ? <div className="max-h-56 overflow-auto rounded-[12px] bg-sunken p-3 font-mono text-xs leading-relaxed">{details}</div> : null}
      {status === "pending" ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => onApprove?.(always)}>Approve</Button>
          <Button size="sm" variant="paper" onClick={onDeny}>Deny</Button>
          <label className="ms-auto flex cursor-pointer items-center gap-2 text-sm min-w-0 wrap-anywhere">
            <input type="checkbox" checked={always} onChange={(e) => setAlways(e.target.checked)} className="size-4 accent-[var(--yay-color-primary)]" />
            Always allow this
          </label>
        </div>
      ) : null}
      <p role="status" className={cn("m-0 text-sm font-semibold", status === "approved" && "text-success", status === "denied" && "text-danger", status === "expired" && "text-fg-muted", status === "pending" && "sr-only")}>
        {status === "pending" ? "Waiting for your answer." : statusCopy[status]}
      </p>
    </section>
  );
};

/* ==========================================================================
   GanttChart — tasks as bars across days
   ========================================================================== */

export interface GanttTask {
  id: string;
  title: string;
  start: Date;
  end: Date;
  /** 0–100. */
  progress?: number;
  /** Bar colour group, e.g. a project or assignee. */
  group?: string;
  assignee?: Person;
}

export interface GanttChartProps extends ComponentProps<"section"> {
  tasks: GanttTask[];
  /** First day shown (default: a day before the earliest task). */
  from?: Date;
  /** How many days to show (default: fits the tasks). */
  days?: number;
  onTaskClick?: (task: GanttTask) => void;
  title?: string;
  locale?: string;
  /** Draws a "today" line. */
  today?: Date;
}

const dayMs = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const groupTone = ["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success", "bg-chart-4 text-white", "bg-chart-3 text-white"];

/**
 * GanttChart — a timeline of tasks. Each row says its dates and progress in
 * words, so it reads well as a list; the bars are for looking. With
 * onTaskClick each bar is a button. Scrolls sideways on small screens.
 */
export const GanttChart = ({ tasks, from, days, onTaskClick, title = "Timeline", locale, today, className, ...props }: GanttChartProps) => {
  const id = useId();
  const first = startOfDay(from ?? new Date(Math.min(...tasks.map((t) => +t.start)) - dayMs));
  const lastTask = Math.max(...tasks.map((t) => +t.end));
  const span = days ?? Math.max(7, Math.ceil((lastTask - +first) / dayMs) + 2);
  const cols = Array.from({ length: span }, (_, i) => new Date(+first + i * dayMs));
  const groups = [...new Set(tasks.map((t) => t.group ?? ""))];
  const dShort = new Intl.DateTimeFormat(locale, { day: "numeric" });
  const wd = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const long = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
  const pos = (d: Date) => ((+startOfDay(d) - +first) / dayMs / span) * 100;
  const todayPct = today ? pos(today) + 100 / span / 2 : null;
  const colW = 2.5; // rem per day
  const scroller = useRef<HTMLDivElement>(null);
  // open with today in view (a little in from the start)
  useEffect(() => {
    const el = scroller.current;
    if (!el || todayPct === null) return;
    const label = el.firstElementChild?.firstElementChild as HTMLElement | null;
    const lw = label?.offsetWidth ?? 0;
    const x = ((el.scrollWidth - lw) * todayPct) / 100 - (el.clientWidth - lw) * 0.25;
    el.scrollLeft = Math.max(0, x) * (getComputedStyle(el).direction === "rtl" ? -1 : 1);
  }, [todayPct]);

  return (
    <section aria-labelledby={id} data-slot="gantt-chart" className={cn("flex flex-col gap-3 text-fg", className)} {...props}>
      <h3 id={id} className="m-0 font-display text-lg font-extrabold">{title}</h3>
      <div ref={scroller} className="relative overflow-x-auto rounded-card border-2 border-line bg-surface">
        <div className="grid [--gantt-label:9rem] sm:[--gantt-label:14rem]" style={{ gridTemplateColumns: `var(--gantt-label) ${span * colW}rem`, minWidth: "fit-content" }}>
          <div className="sticky start-0 z-10 border-b-2 border-e-2 border-line bg-surface px-3 py-2 text-xs font-bold uppercase tracking-wide text-fg-muted">Task</div>
          <div aria-hidden="true" className="flex border-b-2 border-line">
            {cols.map((c) => {
              const weekend = c.getDay() === 0 || c.getDay() === 6;
              return (
                <span key={+c} className={cn("flex flex-col items-center py-1 text-[10px] leading-tight text-fg-muted", weekend && "bg-sunken/70")} style={{ width: `${colW}rem` }}>
                  <span>{wd.format(c)}</span>
                  <span className="font-semibold text-fg">{dShort.format(c)}</span>
                </span>
              );
            })}
          </div>
          <ol className="contents">
            {tasks.map((t) => {
              const left = Math.max(0, pos(t.start));
              const width = Math.max(100 / span, pos(t.end) - left + 100 / span);
              const tone = groupTone[groups.indexOf(t.group ?? "") % groupTone.length];
              const words = `${t.title}: ${long.format(t.start)} to ${long.format(t.end)}${t.progress !== undefined ? `, ${t.progress}% done` : ""}${t.assignee ? `, ${t.assignee.name}` : ""}`;
              const bar = (
                <span className="relative flex h-full items-center overflow-hidden rounded-[8px] px-2 text-xs font-semibold">
                  {t.progress ? <span aria-hidden="true" className="absolute inset-y-0 start-0 bg-black/15" style={{ width: `${t.progress}%` }} /> : null}
                  <span className="relative truncate">{t.title}</span>
                </span>
              );
              return (
                <li key={t.id} className="contents">
                  <span className="sticky start-0 z-10 flex min-w-0 items-center gap-2 border-e-2 border-line bg-surface px-3 py-2 text-sm">
                    {t.assignee ? <Avatar size="sm" aria-hidden="true" className="size-6 text-[9px]"><AvatarFallback tone={t.assignee.tone}>{t.assignee.initials}</AvatarFallback></Avatar> : null}
                    <span className="truncate font-medium">{t.title}</span>
                    <span className="sr-only">{words}</span>
                  </span>
                  <span className="relative h-11 border-b border-line/60">
                    {todayPct !== null && todayPct >= 0 && todayPct <= 100 ? <span aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-danger/70" style={{ insetInlineStart: `${todayPct}%` }} /> : null}
                    <span className="absolute inset-y-1.5" style={{ insetInlineStart: `${left}%`, width: `${width}%` }}>
                      {onTaskClick ? (
                        <button type="button" aria-label={`Open ${words}`} onClick={() => onTaskClick(t)} className={cn("block size-full rounded-[8px] outline-none transition-[filter] hover:brightness-110 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus", tone)}>
                          {bar}
                        </button>
                      ) : (
                        <span aria-hidden="true" className={cn("block size-full rounded-[8px]", tone)}>{bar}</span>
                      )}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {groups.length > 1 && groups[0] ? (
        <ul aria-label="Legend" className="m-0 flex list-none flex-wrap gap-3 p-0 text-xs text-fg-muted">
          {groups.map((g, i) => <li key={g} className="flex items-center gap-1.5 min-w-0 wrap-anywhere"><span className={cn("size-3 rounded-[3px]", groupTone[i % groupTone.length])} />{g}</li>)}
        </ul>
      ) : null}
    </section>
  );
};
