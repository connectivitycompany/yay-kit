"use client";

import { Children, useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { AlertIcon, CheckIcon, ChevronDownIcon } from "../lib/icons";
import { Button } from "./button";
import { CheckboxCard, RadioCard, RadioCardGroup } from "./choice-cards";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { formatByte, useLocale } from "./i18n";
import { Progress } from "./progress";
import { Spinner } from "./spinner";
import { Textarea } from "./input";

/**
 * Chat & AI — Message (bubble), MessageScroller, Attachment, Marker,
 * Questionnaire and Trace.
 */

/* ---- Message ------------------------------------------------------------------------- */

export interface MessageProps extends ComponentProps<"article"> {
  /** "end" for messages from the current user. */
  side?: "start" | "end";
  avatar?: ReactNode;
  author?: ReactNode;
  /** Shown under the bubble, e.g. "09:14". Pass a <time> for machine-readable dates. */
  meta?: ReactNode;
  tone?: "paper" | "sunny" | "mint" | "ink";
}

const bubbleTone = {
  paper: "bg-surface text-fg",
  sunny: "bg-accent text-on-accent",
  mint: "bg-success text-on-success",
  ink: "bg-fg text-canvas",
} as const;

/** Message — one chat bubble: a sticker speech bubble with a little tail. */
export const Message = ({ side = "start", avatar, author, meta, tone, className, children, ...props }: MessageProps) => {
  const mine = side === "end";
  const t = tone ?? (mine ? "sunny" : "paper");
  return (
    <article
      data-slot="message"
      data-side={side}
      className={cn("flex max-w-full items-end gap-2.5", mine && "flex-row-reverse", className)}
      {...props}
    >
      {avatar ? <div className="shrink-0">{avatar}</div> : null}
      <div className={cn("flex min-w-0 max-w-[min(34rem,85%)] flex-col gap-1", mine ? "items-end" : "items-start")}>
        {author ? <p className="px-2 font-display text-xs font-bold text-fg-muted">{author}</p> : null}
        <div
          className={cn(
            "relative rounded-[20px] border-[3px] border-edge px-4 py-2.5 leading-relaxed shadow-sticker [overflow-wrap:anywhere]",
            bubbleTone[t],
            mine ? "rounded-ee-[6px]" : "rounded-es-[6px]",
          )}
        >
          {children}
        </div>
        {meta ? <p className="px-2 text-xs text-fg-muted">{meta}</p> : null}
      </div>
    </article>
  );
};

/* ---- MessageScroller ------------------------------------------------------------------- */

export interface MessageScrollerProps extends ComponentProps<"div"> {
  /** Accessible name of the conversation log. */
  label: string;
  jumpLabel?: string;
}

/**
 * MessageScroller — a chat log that sticks to the newest message while you're
 * at the bottom, and shows a "New messages" sticker when you've scrolled up.
 * It's a polite live region (role="log") so new messages are announced.
 */
export const MessageScroller = ({ label, jumpLabel = "New messages", className, children, ...props }: MessageScrollerProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const [hasNew, setHasNew] = useState(false);
  const count = Children.count(children);

  const scrollToBottom = useCallback((smooth: boolean) => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo?.({ top: el.scrollHeight, behavior: smooth && !reduced ? "smooth" : "auto" });
    setHasNew(false);
  }, []);

  useLayoutEffect(() => {
    if (atBottom.current) scrollToBottom(false);
    else setHasNew(true);
  }, [count, scrollToBottom]);

  return (
    <div className={cn("relative flex min-h-0 flex-col", className)}>
      <div
        ref={ref}
        role="log"
        aria-label={label}
        aria-live="polite"
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
          if (atBottom.current) setHasNew(false);
        }}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:-outline-offset-3 focus-visible:outline-focus"
        {...props}
      >
        {children}
      </div>
      {hasNew ? (
        <button
          type="button"
          onClick={() => scrollToBottom(true)}
          className="absolute bottom-3 left-1/2 z-10 inline-flex -translate-x-1/2 -rotate-2 items-center gap-1.5 rounded-[min(var(--yay-radius-pill),1.375rem)] border-[3px] border-edge bg-primary px-3.5 py-1.5 font-display text-sm font-bold text-on-primary shadow-sticker-lift animate-yay-pop-in outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:animate-none"
        >
          {jumpLabel}
          <ChevronDownIcon className="size-4" />
        </button>
      ) : null}
    </div>
  );
};

/* ---- Attachment ------------------------------------------------------------------------- */

export interface AttachmentProps extends ComponentProps<"div"> {
  name: string;
  /** Size in bytes. */
  size?: number;
  /** Image URL for a thumbnail. */
  preview?: string;
  /** 0–100 while uploading; omit when done. */
  progress?: number;
  error?: string;
  actions?: ReactNode;
}

/** Attachment — a file stuck onto a message: type badge or thumbnail, name, size, progress. */
export const Attachment = ({ name, size, preview, progress, error, actions, className, ...props }: AttachmentProps) => {
  const locale = useLocale();
  const ext = name.includes(".") ? name.split(".").pop()!.slice(0, 4) : "file";
  const uploading = progress !== undefined && progress < 100 && !error;
  return (
    <div
      data-slot="attachment"
      data-state={error ? "error" : uploading ? "uploading" : "done"}
      className={cn(
        "flex w-full max-w-sm flex-wrap items-center gap-3 rounded-[16px] border-[3px] border-edge bg-surface p-2.5 shadow-sticker",
        error && "border-danger/60",
        className,
      )}
      {...props}
    >
      {preview ? (
        <img src={preview} alt="" className="size-12 shrink-0 rounded-[10px] border-2 border-edge object-cover shadow-sticker" />
      ) : (
        <span aria-hidden="true" className="grid size-12 shrink-0 -rotate-3 place-items-center rounded-[10px] border-2 border-edge bg-accent font-mono text-xs font-bold uppercase text-on-accent shadow-sticker">
          {ext}
        </span>
      )}
      <div className="flex min-w-0 flex-1 basis-24 flex-col gap-1">
        <span className="truncate font-semibold">{name}</span>
        {error ? (
          <span className="flex items-center gap-1 text-xs font-semibold text-danger min-w-0 wrap-anywhere"><AlertIcon className="size-3.5" />{error}</span>
        ) : uploading ? (
          <Progress value={progress} size="sm" aria-label={`Uploading ${name}`} />
        ) : size !== undefined ? (
          <span className="text-xs text-fg-muted">{formatByte(size, locale)}</span>
        ) : null}
      </div>
      {actions ? <div className="flex max-w-full shrink-0 flex-wrap items-center gap-1">{actions}</div> : null}
    </div>
  );
};

/* ---- Marker --------------------------------------------------------------------------- */

export interface MarkerProps extends ComponentProps<"div"> {
  tone?: "new" | "date" | "info";
}

/** Marker — a labelled cut line in a conversation: "New messages", "Today"… */
export const Marker = ({ tone = "date", className, children, ...props }: MarkerProps) => (
  <div data-slot="marker" role="separator" aria-label={typeof children === "string" ? children : undefined} className={cn("flex items-center gap-3", className)} {...props}>
    <span aria-hidden="true" className={cn("h-0 flex-1 border-t-2 border-dashed", tone === "new" ? "border-primary" : "border-line")} />
    <span
      className={cn(
        "rounded-[min(var(--yay-radius-pill),0.875rem)] border-2 border-edge px-3 py-0.5 font-display text-xs font-bold uppercase tracking-[0.08em] shadow-sticker min-w-0 wrap-anywhere",
        tone === "new" ? "-rotate-2 bg-primary text-on-primary" : tone === "info" ? "bg-sky text-ink" : "bg-surface text-fg-muted",
      )}
    >
      {children}
    </span>
    <span aria-hidden="true" className={cn("h-0 flex-1 border-t-2 border-dashed", tone === "new" ? "border-primary" : "border-line")} />
  </div>
);

/* ---- Questionnaire --------------------------------------------------------------------------- */

export interface QuestionnaireQuestion {
  id: string;
  title: string;
  description?: string;
  type: "single" | "multiple" | "text";
  options?: { value: string; label: string; description?: string }[];
  required?: boolean;
}

export type QuestionnaireAnswers = Record<string, string | string[]>;

export interface QuestionnaireProps extends Omit<ComponentProps<"section">, "onSubmit"> {
  questions: QuestionnaireQuestion[];
  onComplete?: (answers: QuestionnaireAnswers) => void;
  labels?: { back?: string; next?: string; finish?: string; progress?: (step: number, total: number) => string };
}

/**
 * Questionnaire — asks a few questions one at a time, with a progress bar.
 * Each step moves focus to its question so screen-reader users know where they are.
 */
export const Questionnaire = ({ questions, onComplete, labels, className, ...props }: QuestionnaireProps) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const q = questions[step]!;
  const total = questions.length;
  const last = step === total - 1;
  const value = answers[q.id];
  const answered = Array.isArray(value) ? value.length > 0 : Boolean(value && String(value).trim());

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const set = (v: string | string[]) => setAnswers((a) => ({ ...a, [q.id]: v }));
  const progressText = labels?.progress?.(step + 1, total) ?? `Question ${step + 1} of ${total}`;

  return (
    <section data-slot="questionnaire" aria-label={props["aria-label"] ?? "Questionnaire"} className={cn("flex w-full flex-col gap-5", className)} {...props}>
      <div className="flex flex-col gap-2">
        <p className="font-display text-xs font-bold uppercase tracking-[0.1em] text-fg-muted">{progressText}</p>
        <Progress value={((step + (answered ? 1 : 0)) / total) * 100} size="sm" aria-label={progressText} animated={false} />
      </div>

      <div className="flex flex-col gap-1.5">
        <h3 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-extrabold tracking-[-0.02em] outline-none">
          {q.title}
        </h3>
        {q.description ? <p className="text-fg-muted">{q.description}</p> : null}
      </div>

      {q.type === "single" ? (
        <RadioCardGroup aria-label={q.title} value={(value as string) ?? ""} onValueChange={set} key={q.id}>
          {q.options?.map((o) => <RadioCard key={o.value} value={o.value} title={o.label} description={o.description} />)}
        </RadioCardGroup>
      ) : q.type === "multiple" ? (
        <div role="group" aria-label={q.title} className="grid gap-3 sm:grid-cols-2" key={q.id}>
          {q.options?.map((o) => {
            const list = (value as string[]) ?? [];
            return (
              <CheckboxCard
                key={o.value}
                title={o.label}
                description={o.description}
                checked={list.includes(o.value)}
                onCheckedChange={(c) => set(c ? [...list, o.value] : list.filter((x) => x !== o.value))}
              />
            );
          })}
        </div>
      ) : (
        <Textarea key={q.id} aria-label={q.title} value={(value as string) ?? ""} onChange={(e) => set(e.target.value)} />
      )}

      <div className="flex flex-wrap justify-between gap-3">
        <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          {labels?.back ?? "Back"}
        </Button>
        <Button
          disabled={q.required !== false && !answered}
          onClick={() => (last ? onComplete?.(answers) : setStep((s) => s + 1))}
        >
          {last ? (labels?.finish ?? "Finish") : (labels?.next ?? "Next")}
        </Button>
      </div>
    </section>
  );
};

/* ---- Trace --------------------------------------------------------------------------------- */

export interface TraceStep {
  id: string;
  title: ReactNode;
  status: "pending" | "running" | "done" | "error";
  /** e.g. "1.2 s" */
  duration?: ReactNode;
  /** Expandable detail: inputs, outputs, logs. */
  detail?: ReactNode;
}

export interface TraceProps extends ComponentProps<"ol"> {
  steps: TraceStep[];
  statusLabels?: Partial<Record<TraceStep["status"], string>>;
}

const statusWord = { pending: "Waiting", running: "Running", done: "Done", error: "Failed" };

/** Trace — the steps an AI assistant (or any job) took, each expandable. */
export const Trace = ({ steps, statusLabels, className, ...props }: TraceProps) => {
  const words = { ...statusWord, ...statusLabels };
  return (
    <ol data-slot="trace" className={cn("flex flex-col", className)} {...props}>
      {steps.map((s, i) => {
        const marker = (
          <span
            aria-hidden="true"
            className={cn(
              "relative z-10 grid size-7 shrink-0 place-items-center rounded-full border-2 [&_svg]:size-3.5",
              s.status === "done" && "border-edge bg-success text-on-success shadow-sticker",
              s.status === "running" && "border-edge bg-accent text-on-accent shadow-sticker",
              s.status === "error" && "border-edge bg-danger text-on-danger shadow-sticker",
              s.status === "pending" && "border-dashed border-fg-muted/50 bg-surface",
            )}
          >
            {s.status === "done" ? <CheckIcon /> : s.status === "error" ? <AlertIcon /> : s.status === "running" ? <Spinner size="sm" label="" /> : null}
          </span>
        );
        const header = (
          <span className="flex min-w-0 flex-1 items-center gap-2 text-start">
            <span className={cn("min-w-0 flex-1 truncate font-semibold", s.status === "pending" && "text-fg-muted")}>{s.title}</span>
            <span className="sr-only">, {words[s.status]}</span>
            {s.duration ? <span className="shrink-0 font-mono text-xs text-fg-muted">{s.duration}</span> : null}
          </span>
        );
        return (
          <li key={s.id} data-status={s.status} className="group/trace relative flex gap-3 pb-4 last:pb-0">
            {i < steps.length - 1 ? (
              <span aria-hidden="true" className={cn("absolute start-[13px] top-7 bottom-0 border-s-2", s.status === "done" ? "border-success" : "border-dashed border-line")} />
            ) : null}
            {marker}
            {s.detail ? (
              <Collapsible className="min-w-0 flex-1">
                <CollapsibleTrigger className="group/trig flex w-full items-center gap-2 rounded-[10px] py-0.5 outline-none hover:bg-fg/4 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
                  {header}
                  <ChevronDownIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted transition-[rotate] group-data-[state=open]/trig:rotate-180 motion-reduce:transition-none" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="mt-2 rounded-[12px] border-2 border-dashed border-line bg-sunken p-3 font-mono text-xs leading-relaxed">{s.detail}</div>
                </CollapsibleContent>
              </Collapsible>
            ) : (
              <div className="flex min-w-0 flex-1 items-center py-0.5">{header}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
};
