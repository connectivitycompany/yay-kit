"use client";

import { Fragment, useEffect, useId, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { StreamingText } from "./ai";

/* ==========================================================================
   InlineSuggestion — a suggested rewrite, word by word
   ========================================================================== */

export type WordChange = { type: "same" | "add" | "remove"; text: string };

/** Word-level diff (LCS). Keeps spaces attached so the text reads naturally. */
export const diffWords = (a: string, b: string): WordChange[] => {
  const A = a.match(/\S+\s*/g) ?? [];
  const B = b.match(/\S+\s*/g) ?? [];
  const n = A.length;
  const m = B.length;
  const key = (s: string) => s.trim();
  const L = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i]![j] = key(A[i]!) === key(B[j]!) ? L[i + 1]![j + 1]! + 1 : Math.max(L[i + 1]![j]!, L[i]![j + 1]!);
  const out: WordChange[] = [];
  const push = (type: WordChange["type"], text: string) => {
    const last = out[out.length - 1];
    // keep words apart when a change follows a word with no space after it
    if (last && last.type !== type && !/\s$/.test(last.text) && !/^\s/.test(text)) text = ` ${text}`;
    if (last && last.type === type) last.text += text;
    else out.push({ type, text });
  };
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (key(A[i]!) === key(B[j]!)) { push("same", B[j]!); i++; j++; }
    else if (L[i + 1]![j]! >= L[i]![j + 1]!) push("remove", A[i++]!);
    else push("add", B[j++]!);
  }
  while (i < n) push("remove", A[i++]!);
  while (j < m) push("add", B[j++]!);
  return out;
};

export interface InlineSuggestionProps extends ComponentProps<"section"> {
  original: string;
  suggestion: string;
  /** What was asked for, e.g. "Shorter" or "Friendlier". */
  label: string;
  onAccept: () => void;
  onReject: () => void;
  onRetry?: () => void;
  /** While a new suggestion is being written. */
  busy?: boolean;
  /** "changes" shows struck-out and added words; "clean" shows only the new text. */
  view?: "changes" | "clean";
}

/**
 * InlineSuggestion — an AI rewrite shown as changes: removed words struck
 * out, added words highlighted, both also said in words for screen readers
 * (“removed: … added: …”). Accept, Reject or Try again. Never applied
 * without a press.
 */
export const InlineSuggestion = ({ original, suggestion, label, onAccept, onReject, onRetry, busy = false, view: viewProp, className, ...props }: InlineSuggestionProps) => {
  const [view, setView] = useState<"changes" | "clean">(viewProp ?? "changes");
  const parts = useMemo(() => diffWords(original, suggestion), [original, suggestion]);
  const id = useId();
  const added = parts.filter((p) => p.type === "add").reduce((a, p) => a + (p.text.match(/\S+/g)?.length ?? 0), 0);
  const removed = parts.filter((p) => p.type === "remove").reduce((a, p) => a + (p.text.match(/\S+/g)?.length ?? 0), 0);
  return (
    <section aria-labelledby={id} aria-busy={busy || undefined} data-slot="inline-suggestion" className={cn("flex flex-col gap-3 rounded-card border-2 border-primary/50 bg-surface p-4 shadow-sm", className)} {...props}>
      <header className="flex flex-wrap items-center gap-2">
        <h3 id={id} className="m-0 flex items-center gap-1.5 text-sm font-bold"><span aria-hidden="true">✨</span>Suggestion · {label}</h3>
        <span className="text-xs text-fg-muted min-w-0 wrap-anywhere">{busy ? "Writing…" : `${removed} words out, ${added} in`}</span>
        <div role="group" aria-label="Show" className="ms-auto flex rounded-pill bg-sunken p-0.5 text-xs font-semibold">
          {(["changes", "clean"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="rounded-[min(var(--yay-radius-pill),0.875rem)] px-2.5 py-0.5 outline-none aria-pressed:bg-surface aria-pressed:shadow-sm focus-visible:outline-2 focus-visible:outline-focus min-w-0 wrap-anywhere">
              {v === "changes" ? "Changes" : "Result"}
            </button>
          ))}
        </div>
      </header>
      <p className={cn("m-0 leading-relaxed", busy && "opacity-50")}>
        {view === "clean"
          ? suggestion
          : parts.map((p, i) =>
              p.type === "same" ? (
                <Fragment key={i}>{p.text}</Fragment>
              ) : p.type === "remove" ? (
                <del key={i} className="rounded-[3px] bg-danger/10 text-fg-muted decoration-danger decoration-2"><span className="sr-only">[removed: </span>{p.text}<span className="sr-only">]</span></del>
              ) : (
                <ins key={i} className="rounded-[3px] bg-success/20 no-underline"><span className="sr-only">[added: </span>{p.text}<span className="sr-only">]</span></ins>
              ),
            )}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={busy} onClick={onAccept}>Accept</Button>
        <Button size="sm" variant="ghost" onClick={onReject}>Reject</Button>
        {onRetry ? <Button size="sm" variant="paper" disabled={busy} onClick={onRetry} className="ms-auto">↻ Try again</Button> : null}
      </div>
    </section>
  );
};

/* ==========================================================================
   ResponsePanel — one model's answer, with speed, size and cost
   ========================================================================== */

export interface ResponseStats {
  /** Time to the first word, ms. */
  firstTokenMs?: number;
  /** Whole answer, ms. */
  totalMs?: number;
  tokensIn?: number;
  tokensOut?: number;
  /** In dollars (or pass currency). */
  cost?: number;
}

export interface ResponsePanelProps extends ComponentProps<"article"> {
  model: string;
  /** e.g. "temp 0.7 · max 400". */
  settings?: string;
  text: string;
  streaming?: boolean;
  error?: string;
  stats?: ResponseStats;
  verdict?: "up" | "down" | null;
  onVerdict?: (v: "up" | "down" | null) => void;
  best?: boolean;
  onBest?: () => void;
  currency?: string;
  locale?: string;
}

/**
 * ResponsePanel — one model's answer in a side-by-side comparison: the text
 * (streaming), how fast it started and finished, tokens in and out, cost,
 * thumbs up / down and “Pick as best”. Errors are shown, not hidden.
 */
export const ResponsePanel = ({ model, settings, text, streaming = false, error, stats, verdict = null, onVerdict, best = false, onBest, currency = "USD", locale, className, ...props }: ResponsePanelProps) => {
  const id = useId();
  const n = (v: number) => new Intl.NumberFormat(locale).format(v);
  const secs = (ms: number) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(ms / 1000)} s`;
  // tiny per-call costs: keep 2 significant digits so $0.000012 doesn't read as $0.00
  const money = (v: number) => new Intl.NumberFormat(locale, v > 0 && v < 0.01 ? { style: "currency", currency, maximumSignificantDigits: 2 } : { style: "currency", currency, maximumFractionDigits: 3 }).format(v);
  const items = [
    stats?.firstTokenMs !== undefined ? ["First word", secs(stats.firstTokenMs)] : null,
    stats?.totalMs !== undefined ? ["Total", secs(stats.totalMs)] : null,
    stats?.tokensIn !== undefined || stats?.tokensOut !== undefined ? ["Tokens", `${n(stats?.tokensIn ?? 0)} in · ${n(stats?.tokensOut ?? 0)} out`] : null,
    stats?.cost !== undefined ? ["Cost", money(stats.cost)] : null,
  ].filter(Boolean) as [string, string][];
  return (
    <article aria-labelledby={id} data-slot="response-panel" data-best={best || undefined} className={cn("flex min-w-0 flex-col rounded-card border-2 bg-surface", best ? "border-primary shadow-[0_0_0_3px_color-mix(in_oklab,var(--yay-color-primary)_25%,transparent)]" : "border-line", className)} {...props}>
      <header className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
        <h3 id={id} className="m-0 text-sm font-bold">{model}</h3>
        {settings ? <span className="text-xs text-fg-muted min-w-0 wrap-anywhere">{settings}</span> : null}
        {best ? <span className="ms-auto rounded-[min(var(--yay-radius-pill),0.875rem)] bg-primary px-2 py-0.5 text-xs font-bold text-on-primary">★ Best</span> : null}
      </header>
      <div className="min-h-32 flex-1 px-4 py-3 text-sm leading-relaxed">
        {error ? (
          <p role="alert" className="m-0 font-semibold text-danger"><span aria-hidden="true">⚠ </span>{error}</p>
        ) : text || streaming ? (
          <StreamingText text={text} streaming={streaming} />
        ) : (
          <p className="m-0 text-fg-muted">Not run yet.</p>
        )}
      </div>
      {items.length ? (
        <dl className="m-0 flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-4 py-2 text-xs">
          {items.map(([k, v]) => (
            <div key={k} className="flex gap-1"><dt className="text-fg-muted">{k}</dt><dd className="m-0 font-semibold tabular-nums">{v}</dd></div>
          ))}
        </dl>
      ) : null}
      {onVerdict || onBest ? (
        <footer className="flex items-center gap-1 border-t border-line px-3 py-2">
          {onVerdict ? (
            <>
              <button type="button" aria-pressed={verdict === "up"} disabled={streaming || !text} onClick={() => onVerdict(verdict === "up" ? null : "up")} className="grid size-9 place-items-center rounded-full outline-none hover:bg-sunken disabled:opacity-40 aria-pressed:bg-success/20 focus-visible:outline-2 focus-visible:outline-focus"><span aria-hidden="true">👍</span><span className="sr-only">Good answer from {model}</span></button>
              <button type="button" aria-pressed={verdict === "down"} disabled={streaming || !text} onClick={() => onVerdict(verdict === "down" ? null : "down")} className="grid size-9 place-items-center rounded-full outline-none hover:bg-sunken disabled:opacity-40 aria-pressed:bg-danger/15 focus-visible:outline-2 focus-visible:outline-focus"><span aria-hidden="true">👎</span><span className="sr-only">Bad answer from {model}</span></button>
            </>
          ) : null}
          {onBest ? <Button size="sm" variant={best ? "solid" : "paper"} aria-pressed={best} disabled={streaming || !text} className="ms-auto" onClick={onBest}>{best ? "Picked" : "Pick as best"}<span className="sr-only">: {model}</span></Button> : null}
        </footer>
      ) : null}
    </article>
  );
};

/* ==========================================================================
   TokenMeter — how much of the model's context a prompt uses
   ========================================================================== */

export interface TokenPart { label: string; tokens: number }

export interface TokenMeterProps extends ComponentProps<"div"> {
  parts: TokenPart[];
  limit: number;
  label?: string;
  locale?: string;
}

const partTone = ["bg-[var(--yay-chart-1,var(--yay-color-primary))]", "bg-[var(--yay-chart-2,var(--yay-color-accent))]", "bg-[var(--yay-chart-3,var(--yay-color-sky))]", "bg-[var(--yay-chart-4,var(--yay-color-success))]"];

/**
 * TokenMeter — a token budget bar split into parts (system prompt, your
 * prompt, room for the answer). A meter with the total in words; amber near
 * the limit, red and “over the limit” past it.
 */
export const TokenMeter = ({ parts, limit, label = "Context used", locale, className, ...props }: TokenMeterProps) => {
  const used = parts.reduce((a, p) => a + p.tokens, 0);
  const pct = Math.round((used / limit) * 100);
  const n = (v: number) => new Intl.NumberFormat(locale).format(v);
  const state = used > limit ? "over" : pct >= 85 ? "near" : "ok";
  const id = useId();
  return (
    <div data-slot="token-meter" data-state={state} className={cn("flex flex-col gap-1.5 text-xs", className)} {...props}>
      <div className="flex flex-wrap justify-between gap-x-2">
        <span id={id} className="max-w-full wrap-anywhere font-semibold">{label}</span>
        <span className={cn("max-w-full wrap-anywhere tabular-nums", state === "over" ? "font-bold text-danger" : "text-fg-muted")}>{n(used)} / {n(limit)} tokens{state === "over" ? " · over the limit" : state === "near" ? " · nearly full" : ""}</span>
      </div>
      <div role="meter" aria-labelledby={id} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={Math.min(used, limit)} aria-valuetext={`${n(used)} of ${n(limit)} tokens, ${pct}%${state === "over" ? ", over the limit" : ""}`} className={cn("flex h-2.5 gap-[2px] overflow-hidden rounded-pill bg-sunken", state === "over" && "outline outline-2 outline-danger")}>
        {parts.map((p, i) => <span key={p.label} className={cn("h-full first:rounded-s-pill", partTone[i % partTone.length])} style={{ width: `${Math.min(100, (p.tokens / limit) * 100)}%` }} />)}
      </div>
      <ul className="m-0 flex list-none flex-wrap gap-x-3 gap-y-0.5 p-0 text-fg-muted">
        {parts.map((p, i) => <li key={p.label} className="flex items-center gap-1 min-w-0 wrap-anywhere"><span aria-hidden="true" className={cn("size-2 rounded-full", partTone[i % partTone.length])} />{p.label} {n(p.tokens)}</li>)}
      </ul>
    </div>
  );
};

/* ==========================================================================
   SourcePassage — the bit of a document an answer came from
   ========================================================================== */

export interface SourcePassageProps extends ComponentProps<"article"> {
  title: string;
  /** e.g. "Page 4 · Refunds" or "Updated 3 Nov". */
  location?: string;
  /** The surrounding text. */
  text: string;
  /** The exact words the answer used; highlighted in the text. */
  quote?: string;
  index?: number;
  icon?: ReactNode;
  onOpen?: () => void;
  openLabel?: string;
}

/**
 * SourcePassage — shows where an answer came from: the document, where in
 * it, and the passage with the quoted words marked (<mark>, also said as
 * “quoted:” for screen readers). Scrolls the quote into view when shown.
 */
export const SourcePassage = ({ title, location, text, quote, index, icon = "📄", onOpen, openLabel = "Open document", className, ...props }: SourcePassageProps) => {
  const id = useId();
  const markRef = useRef<HTMLElement>(null);
  const at = quote ? text.toLowerCase().indexOf(quote.toLowerCase()) : -1;
  useEffect(() => {
    markRef.current?.scrollIntoView({ block: "nearest" });
  }, [quote, text]);
  return (
    <article aria-labelledby={id} data-slot="source-passage" className={cn("flex min-h-0 flex-col gap-3 rounded-card border-2 border-line bg-surface p-4", className)} {...props}>
      <header className="flex items-start gap-3">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-sunken text-lg">{icon}</span>
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 id={id} className="m-0 text-sm font-bold">{index !== undefined ? <span className="me-1.5 rounded-[min(var(--yay-radius-pill),0.875rem)] bg-accent px-1.5 text-xs text-on-accent">{index}</span> : null}{title}</h3>
          {location ? <p className="m-0 text-xs text-fg-muted">{location}</p> : null}
        </div>
      </header>
      <blockquote className="m-0 min-h-0 overflow-auto whitespace-pre-line rounded-[12px] bg-sunken p-3 text-sm leading-relaxed">
        {at >= 0 ? (
          <>
            {text.slice(0, at)}
            <mark ref={markRef} className="rounded-[3px] bg-accent px-0.5 text-on-accent"><span className="sr-only">[quoted: </span>{text.slice(at, at + quote!.length)}<span className="sr-only">]</span></mark>
            {text.slice(at + quote!.length)}
          </>
        ) : text}
      </blockquote>
      {onOpen ? <Button size="sm" variant="paper" className="self-start" onClick={onOpen}>{openLabel} ↗</Button> : null}
    </article>
  );
};
