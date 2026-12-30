"use client";

import { useEffect, useLayoutEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { ScrollPre } from "../lib/scroll-pre";
import { useCalm } from "./motion/hooks";

const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

/* ---- PromptInput ------------------------------------------------------------- */

export interface PromptInputProps extends Omit<ComponentProps<"form">, "onSubmit"> {
  value: string;
  onValueChange: (v: string) => void;
  onSubmit: (v: string) => void;
  /** While a reply is streaming the send button becomes Stop. */
  busy?: boolean;
  onStop?: () => void;
  placeholder?: string;
  /** Extra controls on the left of the bar (attach, model picker…). */
  tools?: ReactNode;
  /** Shown above the text (attachment chips). */
  attachments?: ReactNode;
  label?: string;
}

/**
 * PromptInput — the message box for AI chats. It grows with your text; Enter
 * sends, Shift+Enter adds a line, and while a reply streams Send turns into Stop.
 */
export const PromptInput = ({ value, onValueChange, onSubmit, busy = false, onStop, placeholder = "Ask anything…", tools, attachments, label = "Message", className, ...props }: PromptInputProps) => {
  const ta = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ta.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [value]);
  const send = () => {
    if (busy || !value.trim()) return;
    onSubmit(value.trim());
  };
  return (
    <form
      data-slot="prompt-input"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className={cn(
        "flex w-full flex-col gap-2 rounded-[22px] border-[3px] border-edge bg-surface p-2 shadow-sticker transition-shadow",
        "has-[textarea:focus-visible]:shadow-sticker-lift has-[textarea:focus-visible]:outline-3 has-[textarea:focus-visible]:outline-dashed has-[textarea:focus-visible]:outline-offset-3 has-[textarea:focus-visible]:outline-focus",
        className,
      )}
      {...props}
    >
      {attachments ? <div className="flex flex-wrap gap-2 px-1 pt-1">{attachments}</div> : null}
      <textarea
        ref={ta}
        aria-label={label}
        rows={1}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
          }
        }}
        className="max-h-56 w-full resize-none bg-transparent px-3 py-2 text-base outline-none placeholder:text-fg-muted"
      />
      <div className="flex items-center gap-1">
        <div className="flex flex-1 items-center gap-1">{tools}</div>
        {busy ? (
          <button type="button" onClick={onStop} aria-label="Stop generating" className={cn("grid size-10 place-items-center rounded-full border-[3px] border-edge bg-fg text-canvas shadow-sticker", focusRing)}>
            <span aria-hidden="true" className="size-3 rounded-[3px] bg-current" />
          </button>
        ) : (
          <button type="submit" disabled={!value.trim()} aria-label="Send" className={cn("grid size-10 place-items-center rounded-full border-[3px] border-edge bg-primary text-on-primary shadow-sticker transition-[opacity,background-color] hover:bg-primary-hover disabled:opacity-40", focusRing)}>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
          </button>
        )}
      </div>
    </form>
  );
};

/* ---- StreamingText ----------------------------------------------------------- */

export interface StreamingTextProps extends ComponentProps<"div"> {
  /** The full text so far; as it grows, new words fade in. */
  text: string;
  /** Show the blinking cursor. */
  streaming?: boolean;
}

/**
 * StreamingText — an AI reply arriving word by word. Screen readers aren't
 * spammed: the region is aria-busy while streaming and read once it's done.
 */
export const StreamingText = ({ text, streaming = false, className, ...props }: StreamingTextProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const prevLen = useRef(0);
  const words = text.split(/(\s+)/);
  let chars = 0;
  const out = words.map((w, i) => {
    const start = chars;
    chars += w.length;
    const fresh = !calm && start >= prevLen.current;
    return (
      <span key={i} className={fresh ? "animate-yay-fade-in" : undefined}>
        {w}
      </span>
    );
  });
  useEffect(() => {
    prevLen.current = text.length;
  }, [text]);
  return (
    <div ref={ref} data-slot="streaming-text" aria-live="polite" aria-busy={streaming || undefined} className={cn("whitespace-pre-wrap leading-relaxed", className)} {...props}>
      {out}
      {streaming ? <span aria-hidden="true" className="yay-caret ms-0.5 inline-block h-[1.1em] w-2 translate-y-0.5 rounded-[2px] bg-primary" /> : null}
    </div>
  );
};

/* ---- ThinkingPanel ----------------------------------------------------------- */

export interface ThinkingPanelProps extends ComponentProps<"details"> {
  /** True while the model is still thinking. */
  active?: boolean;
  /** e.g. "Thought for 6 seconds". */
  summary?: ReactNode;
}

/** ThinkingPanel — the model's reasoning, folded away; peek inside if you want. */
export const ThinkingPanel = ({ active = false, summary, className, children, ...props }: ThinkingPanelProps) => (
  <details data-slot="thinking-panel" className={cn("group rounded-[16px] border-2 border-dashed border-line bg-sunken/60 px-4 py-2", className)} {...props}>
    <summary className={cn("flex cursor-pointer list-none items-center gap-2 py-1 text-sm font-semibold text-fg-muted [&::-webkit-details-marker]:hidden", focusRing)}>
      <span aria-hidden="true" className={cn("grid size-5 place-items-center rounded-full bg-accent text-[10px] text-on-accent", active && "animate-yay-breathe motion-reduce:animate-none")}>✦</span>
      <span>{summary ?? (active ? "Thinking…" : "Thought it through")}</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="ms-auto size-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>
    </summary>
    <div className="border-t-2 border-dashed border-line pb-2 pt-3 text-sm leading-relaxed text-fg-muted">{children}</div>
  </details>
);

/* ---- SuggestionChips --------------------------------------------------------- */

export interface SuggestionChipsProps extends Omit<ComponentProps<"div">, "onSelect"> {
  suggestions: string[];
  onSelect: (s: string) => void;
  label?: string;
}

/** SuggestionChips — "Try asking…" prompts as tilted stickers. */
export const SuggestionChips = ({ suggestions, onSelect, label = "Suggestions", className, ...props }: SuggestionChipsProps) => (
  <div data-slot="suggestion-chips" role="group" aria-label={label} className={cn("flex flex-wrap gap-2", className)} {...props}>
    {suggestions.map((s) => (
      <button
        key={s}
        type="button"
        onClick={() => onSelect(s)}
        className={cn("rounded-[min(var(--yay-radius-pill),1.375rem)] border-2 border-line bg-surface px-3.5 py-1.5 text-sm font-semibold transition-[border-color,background-color] hover:border-fg-muted/60 hover:bg-sunken min-w-0 wrap-anywhere", focusRing)}
      >
        {s}
      </button>
    ))}
  </div>
);

/* ---- ToolCallCard ------------------------------------------------------------ */

export interface ToolCallCardProps extends Omit<ComponentProps<"details">, "title"> {
  name: string;
  status: "running" | "done" | "error";
  input?: unknown;
  output?: unknown;
  icon?: ReactNode;
}

const statusCopy = { running: "Running", done: "Done", error: "Failed" };
const statusTone = { running: "bg-accent text-on-accent", done: "bg-success text-on-success", error: "bg-danger text-on-danger" };
const show = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v, null, 2));

/** ToolCallCard — which tool the assistant used, with what, and what came back. */
export const ToolCallCard = ({ name, status, input, output, icon, className, ...props }: ToolCallCardProps) => (
  <details data-slot="tool-call-card" className={cn("group overflow-hidden rounded-[16px] border-2 border-line bg-surface", className)} {...props}>
    <summary className={cn("flex cursor-pointer list-none items-center gap-3 px-3 py-2.5 [&::-webkit-details-marker]:hidden", focusRing)}>
      <span aria-hidden="true" className="grid size-8 place-items-center rounded-[10px] bg-sky text-ink [&_svg]:size-4">{icon ?? "⚙"}</span>
      <span className="min-w-0 flex-1 truncate font-mono text-sm font-bold">{name}</span>
      <span className={cn("shrink-0 rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 py-0.5 text-xs font-bold", statusTone[status])}>
        {status === "running" ? <span aria-hidden="true" className="me-1 inline-block size-1.5 animate-yay-breathe rounded-full bg-current align-middle motion-reduce:animate-none" /> : null}
        {statusCopy[status]}
      </span>
    </summary>
    <div className="grid gap-2 border-t-2 border-dashed border-line p-3 text-xs">
      {input !== undefined ? (
        <div>
          <p className="m-0 mb-1 font-bold text-fg-muted min-w-0 wrap-anywhere">Input</p>
          <ScrollPre className="m-0 overflow-x-auto rounded-[10px] bg-sunken p-2 font-mono">{show(input)}</ScrollPre>
        </div>
      ) : null}
      {output !== undefined ? (
        <div>
          <p className="m-0 mb-1 font-bold text-fg-muted min-w-0 wrap-anywhere">Result</p>
          <ScrollPre className="m-0 overflow-x-auto rounded-[10px] bg-sunken p-2 font-mono">{show(output)}</ScrollPre>
        </div>
      ) : null}
    </div>
  </details>
);
