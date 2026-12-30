"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { ScrollPre } from "../lib/scroll-pre";
import { Button } from "./button";

/* ==========================================================================
   LogViewer — live logs with filters, search and pause
   ========================================================================== */

export type LogLevel = "debug" | "info" | "warn" | "error";
export interface LogLine {
  id: string;
  at: Date;
  level: LogLevel;
  message: string;
  /** e.g. "api", "worker", "POST /orders". */
  source?: string;
  /** Extra detail shown when the line is opened. */
  meta?: Record<string, unknown>;
}

export interface LogViewerProps extends ComponentProps<"section"> {
  lines: LogLine[];
  title?: string;
  /** Shows "Live" and keeps the newest line in view while you're at the bottom. */
  live?: boolean;
  /** Called when Pause / Resume is pressed. */
  onPausedChange?: (paused: boolean) => void;
  paused?: boolean;
  locale?: string;
  /** Most lines to draw (newest kept). */
  max?: number;
}

const levelLook: Record<LogLevel, { label: string; mark: string; cls: string }> = {
  debug: { label: "Debug", mark: "·", cls: "text-white/65" },
  info: { label: "Info", mark: "i", cls: "text-[#7cc4ff]" },
  warn: { label: "Warning", mark: "!", cls: "text-[#ebb85a]" },
  error: { label: "Error", mark: "✕", cls: "text-[#ff8a7a]" },
};

/**
 * LogViewer — a dark, monospaced log. Filter by level, search, pause, and
 * open a line to see its details. It follows new lines only while you're
 * at the bottom, and never reads every line aloud — the count of new lines
 * and errors is announced instead.
 */
export const LogViewer = ({ lines, title = "Logs", live = false, paused = false, onPausedChange, locale, max = 500, className, ...props }: LogViewerProps) => {
  const [levels, setLevels] = useState<LogLevel[]>(["info", "warn", "error"]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const id = useId();
  const time = useMemo(() => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }), [locale]);

  const shown = lines.filter((l) => levels.includes(l.level) && (!q || `${l.message} ${l.source ?? ""}`.toLowerCase().includes(q.toLowerCase()))).slice(-max);
  const errors = lines.filter((l) => l.level === "error").length;

  useLayoutEffect(() => {
    if (atBottom.current && box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [shown.length]);

  return (
    <section aria-labelledby={id} data-slot="log-viewer" className={cn("flex min-h-0 flex-col overflow-hidden rounded-card border-2 border-line bg-[#111312] text-[#e9ece6]", className)} {...props}>
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2">
        <h3 id={id} className="m-0 flex items-center gap-2 text-sm font-bold">
          {title}
          {live ? <span className={cn("flex items-center gap-1 rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 text-[11px]", paused ? "bg-white/10" : "bg-[#c6f432] text-[#141615]")}><span aria-hidden="true" className={cn("size-1.5 rounded-full", paused ? "bg-white/60" : "animate-pulse bg-[#141615] motion-reduce:animate-none")} />{paused ? "Paused" : "Live"}</span> : null}
        </h3>
        <div role="group" aria-label="Show levels" className="flex flex-wrap gap-1">
          {(Object.keys(levelLook) as LogLevel[]).map((lv) => (
            <button
              key={lv}
              type="button"
              aria-pressed={levels.includes(lv)}
              onClick={() => setLevels((ls) => (ls.includes(lv) ? ls.filter((x) => x !== lv) : [...ls, lv]))}
              className="rounded-[min(var(--yay-radius-pill),0.875rem)] border border-white/20 px-2 py-0.5 text-xs font-semibold text-white/60 outline-none aria-pressed:border-white/60 aria-pressed:bg-white/10 aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-[#c6f432]"
            >
              {levelLook[lv].label}{lv === "error" && errors ? ` (${errors})` : ""}
            </button>
          ))}
        </div>
        <label className="sr-only" htmlFor={`${id}-q`}>Search logs</label>
        <input id={`${id}-q`} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="ms-auto h-8 w-40 rounded-[8px] border border-white/20 bg-transparent px-2 text-xs text-white outline-none placeholder:text-white/40 focus-visible:border-[#c6f432]" />
        {onPausedChange ? (
          <button type="button" onClick={() => onPausedChange(!paused)} className="min-h-8 rounded-[8px] border border-white/20 px-2.5 text-xs font-semibold outline-none hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#c6f432]">
            {paused ? "▶ Resume" : "⏸ Pause"}
          </button>
        ) : null}
      </div>
      <div
        ref={box}
        role="log"
        aria-live="off"
        aria-label={`${title} lines`}
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        }}
        className="min-h-0 flex-1 overflow-auto py-1 font-mono text-xs leading-5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#c6f432]"
      >
        {shown.length === 0 ? <p className="m-0 px-3 py-6 text-center text-white/50">No lines match.</p> : null}
        <ol className="m-0 list-none p-0">
          {shown.map((l) => {
            const lk = levelLook[l.level];
            const isOpen = open === l.id;
            return (
              <li key={l.id} className={cn(l.level === "error" && "bg-[#ff8a7a]/10", l.level === "warn" && "bg-[#ebb85a]/5")}>
                <button
                  type="button"
                  aria-expanded={l.meta ? isOpen : undefined}
                  disabled={!l.meta}
                  onClick={() => setOpen(isOpen ? null : l.id)}
                  className="flex w-full gap-3 px-3 text-start outline-none hover:bg-white/5 disabled:cursor-text focus-visible:bg-white/10"
                >
                  <time dateTime={l.at.toISOString()} className="shrink-0 text-white/65">{time.format(l.at)}</time>
                  <span className={cn("w-[4.75rem] shrink-0 whitespace-nowrap font-bold", lk.cls)}><span aria-hidden="true">{lk.mark} </span>{lk.label}</span>
                  {l.source ? <span className="shrink-0 text-white/60">{l.source}</span> : null}
                  <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">{l.message}</span>
                  {l.meta ? <span aria-hidden="true" className="shrink-0 text-white/40">{isOpen ? "▾" : "▸"}</span> : null}
                </button>
                {isOpen && l.meta ? <ScrollPre className="m-0 mx-3 mb-2 overflow-auto rounded-[8px] bg-white/5 p-2 text-[11px] text-white/80">{JSON.stringify(l.meta, null, 2)}</ScrollPre> : null}
              </li>
            );
          })}
        </ol>
      </div>
      <p role="status" className="m-0 border-t border-white/10 px-3 py-1.5 text-[11px] text-white/50">
        {shown.length} of {lines.length} lines{errors ? ` · ${errors} errors` : ""}
      </p>
    </section>
  );
};

/* ==========================================================================
   OrderTicket — one order on a kitchen display
   ========================================================================== */

export interface TicketItem { qty: number; name: string; mods?: string[]; done?: boolean }
export interface OrderTicketProps extends Omit<ComponentProps<"article">, "onToggle"> {
  number: string;
  items: TicketItem[];
  placed: Date;
  /** "Dine in · Table 7", "Takeaway", "Delivery". */
  where: string;
  note?: string;
  /** Minutes after which the ticket turns amber, then red. */
  warnAfter?: number;
  lateAfter?: number;
  /** Current time (pass a ticking value so every ticket shares one clock). */
  now?: Date;
  onToggleItem?: (index: number) => void;
  onBump?: () => void;
}

/**
 * OrderTicket — a kitchen ticket: order number, where it goes, a timer that
 * turns amber then red (with “Late” in words), items with their changes, and
 * a big Bump button when it's ready. Tap an item to cross it off.
 */
export const OrderTicket = ({ number, items, placed, where, note, warnAfter = 8, lateAfter = 15, now, onToggleItem, onBump, className, ...props }: OrderTicketProps) => {
  const [tick, setTick] = useState(() => new Date());
  useEffect(() => {
    if (now) return;
    const t = setInterval(() => setTick(new Date()), 15_000);
    return () => clearInterval(t);
  }, [now]);
  const mins = Math.max(0, Math.floor(((now ?? tick).getTime() - placed.getTime()) / 60_000));
  const state = mins >= lateAfter ? "late" : mins >= warnAfter ? "warn" : "ok";
  const done = items.filter((i) => i.done).length;
  const head = { ok: "bg-success text-on-success", warn: "bg-[var(--yay-color-warning,var(--yay-color-accent))] text-[var(--yay-color-on-warning,var(--yay-color-on-accent))]", late: "bg-danger text-on-danger" }[state];
  return (
    <article aria-label={`Order ${number}, ${where}, ${mins} minutes${state === "late" ? ", late" : ""}`} data-slot="order-ticket" data-state={state} className={cn("flex flex-col overflow-hidden rounded-card border-2 border-line bg-surface text-fg", className)} {...props}>
      <header className={cn("flex items-center gap-2 px-4 py-2.5", head)}>
        <span className="font-display text-2xl font-extrabold tabular-nums">#{number}</span>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">{where}</span>
        <span className="text-sm font-bold tabular-nums min-w-0 wrap-anywhere">{state === "late" ? "⚠ Late · " : ""}{mins} min</span>
      </header>
      {note ? <p className="m-0 border-b border-line bg-sunken px-4 py-2 text-sm font-semibold">📝 {note}</p> : null}
      <ul className="m-0 flex list-none flex-col p-0">
        {items.map((it, i) => (
          <li key={i} className="border-b border-line last:border-0">
            <button type="button" aria-pressed={!!it.done} disabled={!onToggleItem} onClick={() => onToggleItem?.(i)} className="flex w-full gap-3 px-4 py-2.5 text-start outline-none hover:bg-sunken/50 disabled:cursor-default focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus">
              <span className={cn("font-display text-lg font-extrabold tabular-nums", it.done && "text-fg-muted line-through")}>{it.qty}×</span>
              <span className="flex flex-col">
                <span className={cn("text-lg font-semibold leading-tight min-w-0 wrap-anywhere", it.done && "text-fg-muted line-through")}>{it.name}</span>
                {it.mods?.map((m) => <span key={m} className="text-sm font-semibold text-danger min-w-0 wrap-anywhere">→ {m}</span>)}
              </span>
              {it.done ? <span className="ms-auto self-center text-success"><span aria-hidden="true">✓</span><span className="sr-only">done</span></span> : null}
            </button>
          </li>
        ))}
      </ul>
      {onBump ? (
        <div className="mt-auto p-3">
          <Button className="w-full" size="lg" variant={done === items.length ? "solid" : "paper"} onClick={onBump}>
            {done === items.length ? "✓ Ready — bump" : `Bump (${done}/${items.length} done)`}
          </Button>
        </div>
      ) : null}
    </article>
  );
};
