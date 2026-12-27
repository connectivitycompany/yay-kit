"use client";

import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { CheckIcon, CloseIcon } from "../lib/icons";
import { selectFocusedRadioOnArrow } from "../lib/radio-arrow-fix";
import { Button } from "./button";
import { Field } from "./field";
import { useLocale } from "./i18n";
import { Input, Textarea } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

const card = "rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker-lift";
const titleClass = "m-0 font-display text-2xl font-extrabold leading-tight tracking-[-0.02em] text-balance";
const ring = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

/** Runs a save, keeps one going at a time, and turns a returned message or a throw into an error. */
function useSave(failed: string) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const running = React.useRef(false);
  const save = async (work: () => Promise<string | void> | string | void) => {
    if (running.current) return false;
    running.current = true;
    setBusy(true);
    setError("");
    try {
      const problem = await work();
      if (problem) setError(problem);
      return !problem;
    } catch {
      setError(failed);
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  };
  return { busy, error, setError, save };
}

const Problem = ({ children }: { children: string }) => (children ? <p role="alert" className="m-0 text-sm font-semibold text-danger">{children}</p> : null);

/* ---- WhatsNew ---------------------------------------------------------------- */

export interface WhatsNewItem {
  id: string;
  title: string;
  date: Date | string | number;
  description?: React.ReactNode;
  /** A word like "New" or "Fixed". */
  tag?: string;
  href?: string;
}

export interface WhatsNewLabels {
  trigger: string;
  /** Added to the button's name, so the dot isn't only a colour. */
  unread: (n: number) => string;
  fresh: string;
  all: string;
  empty: string;
  newTab: string;
}

const newsEnglish: WhatsNewLabels = {
  trigger: "What's new",
  unread: (n) => `${n} unread`,
  fresh: "Not read yet",
  all: "See every update",
  empty: "Nothing new yet.",
  newTab: "opens in a new tab",
};

export interface WhatsNewProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** Newest first. */
  items: WhatsNewItem[];
  /** Remembers the last one seen on this device, under this key. */
  storageKey?: string;
  /** Or keep it yourself: the id of the newest item this person has seen. */
  seenId?: string | null;
  onSeen?: (id: string) => void;
  /** Your full changelog. */
  allHref?: string;
  labels?: Partial<WhatsNewLabels>;
  locale?: string;
}

const NewsLink = ({ href, newTab, className, children }: { href: string; newTab: string; className?: string; children: React.ReactNode }) => {
  const away = /^https?:/.test(href);
  return (
    <a href={href} {...(away ? { target: "_blank", rel: "noreferrer" } : {})} className={cn("rounded-[6px] underline decoration-line decoration-2 underline-offset-4 hover:decoration-primary", ring, className)}>
      {children}{away ? <span className="sr-only"> ({newTab})</span> : null}
    </a>
  );
};

/** WhatsNew — a button with an unread dot that opens your latest updates. */
export function WhatsNew({ items, storageKey, seenId, onSeen, allHref, labels, locale: localeProp, className, ...props }: WhatsNewProps) {
  const l = { ...newsEnglish, ...labels };
  const locale = useLocale(localeProp);
  // undefined: not known yet, so no dot flashes up before the browser has looked
  const [stored, setStored] = React.useState<string | null | undefined>(storageKey ? undefined : null);
  React.useEffect(() => {
    if (!storageKey) return;
    try {
      setStored(localStorage.getItem(storageKey));
    } catch {
      setStored(null);
    }
  }, [storageKey]);
  const seen = seenId !== undefined ? seenId : stored;
  const at = items.findIndex((i) => i.id === seen);
  const unread = seen === undefined ? 0 : at < 0 ? items.length : at;
  // what was unread when it opened stays marked until it closes
  const [marked, setMarked] = React.useState(0);

  const change = (open: boolean) => {
    if (!open) return;
    setMarked(unread);
    const newest = items[0]?.id;
    if (!newest || !unread) return;
    setStored(newest);
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, newest);
      } catch {
        // private windows can refuse storage: it's still seen until the page reloads
      }
    }
    onSeen?.(newest);
  };

  return (
    <Popover onOpenChange={change}>
      <PopoverTrigger asChild>
        <Button variant="paper" data-slot="whats-new" className={className} {...props}>
          {l.trigger}
          {unread > 0 ? (
            <span data-slot="whats-new-count" className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-xs font-extrabold leading-none tabular-nums text-on-primary">
              <span aria-hidden="true">{unread > 9 ? "9+" : unread}</span>
              <span className="sr-only">{l.unread(unread)}</span>
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" aria-label={l.trigger} className="flex max-h-[min(30rem,var(--radix-popover-content-available-height))] w-88 flex-col p-0">
        <p className="m-0 border-b-2 border-dashed border-line px-5 py-4 font-display text-lg font-extrabold leading-tight">{l.trigger}</p>
        {items.length ? (
          <ol tabIndex={0} aria-label={l.trigger} className={cn("m-0 flex min-h-0 flex-1 list-none flex-col overflow-y-auto p-0 focus-visible:-outline-offset-4", ring)}>
            {items.map((i, n) => (
              <li key={i.id} data-unread={n < marked || undefined} className="flex flex-col gap-1.5 border-t border-line px-5 py-4 first:border-t-0">
                <span className="flex flex-wrap items-center gap-2 text-xs font-semibold text-fg-muted">
                  {n < marked ? <span className="size-2 rounded-full bg-primary"><span className="sr-only">{l.fresh}</span></span> : null}
                  <time dateTime={new Date(i.date).toISOString()} suppressHydrationWarning>{new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(i.date))}</time>
                  {i.tag ? <span className="rounded-pill bg-fg/8 px-2 py-0.5 text-fg">{i.tag}</span> : null}
                </span>
                <span className="font-display font-extrabold leading-snug">{i.href ? <NewsLink href={i.href} newTab={l.newTab}>{i.title}</NewsLink> : i.title}</span>
                {i.description ? <span className="text-sm leading-relaxed text-fg-muted text-pretty">{i.description}</span> : null}
              </li>
            ))}
          </ol>
        ) : <p className="m-0 px-5 py-6 text-fg-muted">{l.empty}</p>}
        {allHref ? <p className="m-0 border-t-2 border-dashed border-line px-5 py-3 text-sm font-semibold"><NewsLink href={allHref} newTab={l.newTab}>{l.all}</NewsLink></p> : null}
      </PopoverContent>
    </Popover>
  );
}

/* ---- FeedbackButton ----------------------------------------------------------- */

export interface FeedbackKind {
  id: string;
  label: string;
  /** Changes with the kind, so people know what helps. */
  placeholder?: string;
}

export interface Feedback {
  kind: string;
  message: string;
  image: File | null;
}

export interface FeedbackLabels {
  trigger: string;
  title: string;
  kind: string;
  message: string;
  attach: string;
  remove: string;
  tooBig: string;
  empty: string;
  send: string;
  sending: string;
  failed: string;
  thanks: string;
  thanksHint: string;
  again: string;
}

const feedbackEnglish: FeedbackLabels = {
  trigger: "Feedback",
  title: "Tell us what you think",
  kind: "What is it?",
  message: "Your message",
  attach: "Add a screenshot",
  remove: "Remove the screenshot",
  tooBig: "That picture is too big. Try one under 5 MB.",
  empty: "Write a few words first.",
  send: "Send",
  sending: "Sending…",
  failed: "That didn't send. Your message is still here, so please try again.",
  thanks: "Thank you!",
  thanksHint: "We read every message.",
  again: "Send another",
};

const feedbackKinds: FeedbackKind[] = [
  { id: "idea", label: "Idea", placeholder: "It would help if…" },
  { id: "bug", label: "Bug", placeholder: "I pressed… and then…" },
  { id: "other", label: "Other", placeholder: "Anything at all" },
];

export interface FeedbackButtonProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** Save or send it. Return a message if it didn't work. */
  onSend: (feedback: Feedback) => Promise<string | void> | string | void;
  kinds?: FeedbackKind[];
  /** Pins the button to the corner of the window. */
  floating?: boolean;
  /** Lets people add a picture they choose. Nothing is captured on its own. */
  screenshot?: boolean;
  /** In bytes. */
  maxImageSize?: number;
  labels?: Partial<FeedbackLabels>;
}

/** FeedbackButton — an idea or a bug in two clicks, without leaving the page. A half-written message is kept if it's closed. */
export function FeedbackButton({ onSend, kinds = feedbackKinds, floating = false, screenshot = true, maxImageSize = 5 * 1024 * 1024, labels, className, ...props }: FeedbackButtonProps) {
  const l = { ...feedbackEnglish, ...labels };
  const id = React.useId();
  const [kind, setKind] = React.useState(kinds[0]?.id ?? "");
  const [message, setMessage] = React.useState("");
  const [image, setImage] = React.useState<File | null>(null);
  const [sent, setSent] = React.useState(false);
  const { busy, error, setError, save } = useSave(l.failed);
  const text = React.useRef<HTMLTextAreaElement>(null);
  const file = React.useRef<HTMLInputElement>(null);
  const thanks = React.useRef<HTMLParagraphElement>(null);
  React.useEffect(() => {
    if (sent) thanks.current?.focus();
  }, [sent]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError(l.empty);
      text.current?.focus();
      return;
    }
    if (await save(() => onSend({ kind, message: message.trim(), image }))) {
      setMessage("");
      setImage(null);
      setSent(true);
    }
  };

  return (
    <Popover onOpenChange={(open) => open && setSent(false)}>
      <PopoverTrigger asChild>
        <Button variant="paper" data-slot="feedback-button" className={cn(floating && "fixed bottom-4 end-4 z-40", className)} {...props}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z" /></svg>
          {l.trigger}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" aria-labelledby={`${id}-t`} className="w-88">
        {sent ? (
          <div className="flex flex-col items-start gap-3">
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-success text-on-success [&_svg]:size-5"><CheckIcon /></span>
            <p ref={thanks} id={`${id}-t`} tabIndex={-1} className="m-0 font-display text-xl font-extrabold leading-tight outline-none">{l.thanks}</p>
            <p className="m-0 text-fg-muted">{l.thanksHint}</p>
            <Button size="sm" variant="paper" className="bg-sunken hover:bg-fg/12" onClick={() => setSent(false)}>{l.again}</Button>
          </div>
        ) : (
          <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <p id={`${id}-t`} className="m-0 font-display text-xl font-extrabold leading-tight">{l.title}</p>
            {kinds.length > 1 ? (
              <RadioGroupPrimitive.Root aria-label={l.kind} value={kind} onValueChange={setKind} onKeyDown={selectFocusedRadioOnArrow} className="flex flex-wrap gap-2">
                {kinds.map((k) => (
                  <RadioGroupPrimitive.Item key={k.id} value={k.id} className={cn("h-9 rounded-pill border-2 border-line bg-surface px-3.5 text-sm font-semibold text-fg-muted hover:border-fg-muted/60 data-[state=checked]:border-fg data-[state=checked]:bg-fg data-[state=checked]:text-surface", ring)}>{k.label}</RadioGroupPrimitive.Item>
                ))}
              </RadioGroupPrimitive.Root>
            ) : null}
            <Field label={l.message} error={error || undefined}>
              <Textarea ref={text} rows={4} value={message} placeholder={kinds.find((k) => k.id === kind)?.placeholder} onChange={(e) => { setMessage(e.target.value); setError(""); }} />
            </Field>
            {screenshot ? (
              <>
                <input ref={file} type="file" accept="image/*" hidden aria-label={l.attach} onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  if (f.size > maxImageSize) return setError(l.tooBig);
                  setError("");
                  setImage(f);
                }} />
                {image ? (
                  <div className="flex items-center gap-3 rounded-[12px] border-2 border-line py-1.5 ps-3 pe-1.5 text-sm font-semibold">
                    <span className="min-w-0 flex-1 truncate">{image.name}</span>
                    <button type="button" aria-label={l.remove} onClick={() => setImage(null)} className={cn("grid size-8 shrink-0 place-items-center rounded-full text-fg-muted hover:bg-fg/8 hover:text-fg", ring)}><CloseIcon aria-hidden="true" className="size-4" /></button>
                  </div>
                ) : (
                  <button type="button" onClick={() => file.current?.click()} className={cn("w-fit rounded-[6px] text-sm font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-primary", ring)}>{l.attach}</button>
                )}
              </>
            ) : null}
            <Button type="submit" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? l.sending : l.send}</Button>
          </form>
        )}
      </PopoverContent>
    </Popover>
  );
}

/* ---- ScoreSurvey --------------------------------------------------------------- */

export interface ScoreSurveyLabels {
  low: string;
  high: string;
  /** The follow-up, chosen by the score. */
  followUp: (score: number) => string;
  send: string;
  sending: string;
  failed: string;
  thanks: string;
  close: string;
}

const scoreEnglish: ScoreSurveyLabels = {
  low: "Not likely",
  high: "Very likely",
  followUp: (n) => (n >= 9 ? "Great! What do you like most?" : n >= 7 ? "What would make it a 10?" : "Sorry to hear that. What went wrong?"),
  send: "Send",
  sending: "Sending…",
  failed: "That didn't send. Please try again.",
  thanks: "Thank you, that helps.",
  close: "Close",
};

export interface ScoreSurveyProps extends Omit<React.ComponentProps<"section">, "onSubmit"> {
  question: string;
  /** Called as soon as a number is picked, because many people stop there. */
  onScore?: (score: number) => void;
  /** Called with the finished answer. Return a message if it didn't work. */
  onSubmit: (answer: { score: number; comment: string }) => Promise<string | void> | string | void;
  /** Adds a close button. */
  onClose?: () => void;
  labels?: Partial<ScoreSurveyLabels>;
}

/** ScoreSurvey — one question from 0 to 10, then a follow-up that fits the answer. */
export function ScoreSurvey({ question, onScore, onSubmit, onClose, labels, className, ...props }: ScoreSurveyProps) {
  const l = { ...scoreEnglish, ...labels };
  const id = React.useId();
  const [score, setScore] = React.useState<number | null>(null);
  const [comment, setComment] = React.useState("");
  const [done, setDone] = React.useState(false);
  const { busy, error, save } = useSave(l.failed);
  const thanks = React.useRef<HTMLParagraphElement>(null);
  React.useEffect(() => {
    if (done) thanks.current?.focus();
  }, [done]);

  return (
    <section data-slot="score-survey" aria-labelledby={id} className={cn(card, "@container relative w-full max-w-xl p-4 sm:p-6", className)} {...props}>
      {onClose ? (
        <button type="button" aria-label={l.close} onClick={onClose} className={cn("absolute end-3 top-3 grid size-9 place-items-center rounded-full text-fg-muted hover:bg-fg/8 hover:text-fg", ring)}><CloseIcon aria-hidden="true" className="size-4" /></button>
      ) : null}
      {done ? (
        <p ref={thanks} id={id} tabIndex={-1} className={cn(titleClass, "outline-none", onClose && "pe-10")}>{l.thanks}</p>
      ) : (
        <form className="flex flex-col gap-5" onSubmit={async (e) => {
          e.preventDefault();
          if (score !== null && (await save(() => onSubmit({ score, comment: comment.trim() })))) setDone(true);
        }}>
          <h2 id={id} className={cn(titleClass, onClose && "pe-10")}>{question}</h2>
          <div className="flex flex-col gap-2">
            <RadioGroupPrimitive.Root
              aria-labelledby={id}
              aria-describedby={`${id}-ends`}
              value={score === null ? "" : String(score)}
              onValueChange={(v) => { setScore(Number(v)); onScore?.(Number(v)); }}
              onKeyDown={selectFocusedRadioOnArrow}
              className="grid grid-cols-6 gap-1.5 @md:grid-cols-11"
            >
              {Array.from({ length: 11 }, (_, n) => (
                <RadioGroupPrimitive.Item key={n} value={String(n)} className={cn("grid h-11 min-w-0 place-items-center rounded-[10px] border-2 border-line bg-surface font-display text-lg font-extrabold tabular-nums hover:border-fg-muted/60 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-on-primary", ring)}>{n}</RadioGroupPrimitive.Item>
              ))}
            </RadioGroupPrimitive.Root>
            <p id={`${id}-ends`} className="m-0 flex justify-between gap-4 text-sm text-fg-muted"><span>0 · {l.low}</span><span>{l.high} · 10</span></p>
          </div>
          {score !== null ? (
            <div className="flex animate-yay-fade-in flex-col gap-4 motion-reduce:animate-none">
              <Field label={l.followUp(score)}><Textarea rows={2} value={comment} onChange={(e) => setComment(e.target.value)} /></Field>
              <Problem>{error}</Problem>
              <Button type="submit" className="self-start" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? l.sending : l.send}</Button>
            </div>
          ) : null}
        </form>
      )}
    </section>
  );
}

/* ---- ScratchCard ---------------------------------------------------------------- */

export interface ScratchCardProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The prize underneath. It's in the page's code from the start, so check codes on your server. */
  children: React.ReactNode;
  /** Printed on the foil. */
  cover?: string;
  /** For keyboards, screen readers and anyone who'd rather not scratch. */
  revealLabel?: string;
  /** Read out when it opens. */
  revealedLabel?: string;
  /** How much to scratch before the rest falls away, from 0 to 1. */
  threshold?: number;
  /** Start already open, for someone who's been here before. */
  defaultRevealed?: boolean;
  onReveal?: () => void;
}

/** ScratchCard — rub the foil off with a finger or the mouse to see what's underneath. */
export function ScratchCard({ children, cover = "Scratch here", revealLabel = "Show it without scratching", revealedLabel = "Revealed", threshold = 0.45, defaultRevealed = false, onReveal, className, ...props }: ScratchCardProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const prize = React.useRef<HTMLDivElement>(null);
  const last = React.useRef<{ x: number; y: number } | null>(null);
  const touched = React.useRef(false);
  const [open, setOpen] = React.useState(defaultRevealed);
  const byButton = React.useRef(false);

  React.useEffect(() => {
    const el = canvas.current;
    if (!el || open) return;
    const paint = () => {
      const ctx = el.getContext("2d");
      const { width: w, height: h } = el.getBoundingClientRect();
      if (!ctx || !w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.scale(dpr, dpr);
      const css = getComputedStyle(el);
      const ink = css.color;
      ctx.fillStyle = css.getPropertyValue("--yay-color-accent").trim() || "#c9c9c9";
      ctx.fillRect(0, 0, w, h);
      // guilloche waves, like the print on a real ticket
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1.2;
      for (let y = -12; y < h + 12; y += 9) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) ctx.lineTo(x, y + Math.sin(x / 17 + y / 26) * 6);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const size = Math.min(26, w / 11);
      ctx.font = `800 ${size}px ${css.fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const wide = ctx.measureText(cover).width + size * 1.4;
      ctx.fillStyle = css.getPropertyValue("--yay-color-accent").trim() || "#c9c9c9";
      ctx.fillRect((w - wide) / 2, h / 2 - size, wide, size * 2);
      ctx.fillStyle = ink;
      ctx.fillText(cover, w / 2, h / 2 + 1);
    };
    paint();
    // a new size or theme repaints it, but never puts foil back over someone's scratches
    const again = () => !touched.current && paint();
    void document.fonts?.ready.then(again);
    const size = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(again);
    size?.observe(el);
    const look = new MutationObserver(again);
    look.observe(document.documentElement, { attributes: true });
    return () => {
      size?.disconnect();
      look.disconnect();
    };
  }, [cover, open]);

  // the button that was pressed is gone, so focus moves to the prize
  React.useEffect(() => {
    if (open && byButton.current) prize.current?.focus();
  }, [open]);

  const reveal = () => {
    setOpen(true);
    onReveal?.();
  };

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !last.current) return;
    const box = e.currentTarget.getBoundingClientRect();
    const to = { x: e.clientX - box.left, y: e.clientY - box.top };
    touched.current = true;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(26, box.height / 4.5);
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(to.x + 0.01, to.y);
    ctx.stroke();
    last.current = to;
  };

  const lift = () => {
    const el = canvas.current;
    if (!last.current || !el) return;
    last.current = null;
    // counting on a small copy is quick, even for a big card
    const small = document.createElement("canvas");
    small.width = 40;
    small.height = 24;
    const ctx = small.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(el, 0, 0, 40, 24);
    const { data } = ctx.getImageData(0, 0, 40, 24);
    let clear = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i]! < 128) clear++;
    if (clear / (40 * 24) >= threshold) reveal();
  };

  return (
    <div data-slot="scratch-card" data-state={open ? "revealed" : "covered"} className={cn("flex w-full max-w-sm flex-col items-center gap-3", className)} {...props}>
      <div className={cn(card, "relative w-full overflow-hidden")}>
        <div ref={prize} tabIndex={-1} inert={!open} className="grid min-h-44 place-items-center p-6 text-center outline-none">{children}</div>
        <canvas
          ref={canvas}
          aria-hidden="true"
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            const box = e.currentTarget.getBoundingClientRect();
            last.current = { x: e.clientX - box.left, y: e.clientY - box.top };
            scratch(e);
          }}
          onPointerMove={scratch}
          onPointerUp={lift}
          onPointerCancel={lift}
          className={cn("absolute inset-0 size-full cursor-grab touch-none font-display text-on-accent transition-opacity duration-500 active:cursor-grabbing motion-reduce:transition-none", open && "pointer-events-none opacity-0")}
        />
      </div>
      <button type="button" disabled={open} aria-hidden={open || undefined} onClick={() => { byButton.current = true; reveal(); }} className={cn("rounded-[6px] text-sm font-semibold text-fg-muted underline decoration-line decoration-2 underline-offset-4 hover:text-fg", ring, open && "invisible")}>{revealLabel}</button>
      <span role="status" className="sr-only">{open && !defaultRevealed ? revealedLabel : ""}</span>
    </div>
  );
}

/* ---- GiftCard ------------------------------------------------------------------- */

export interface GiftCardDesign {
  id: string;
  label: string;
  /** Classes for the card face. Set a background and a text colour that read well together. */
  className: string;
  /** Drawn behind the words. */
  art?: React.ReactNode;
}

const Art = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full opacity-20" fill="none" stroke="currentColor" strokeWidth="2">{children}</svg>
);

export const giftCardDesigns: GiftCardDesign[] = [
  { id: "ribbon", label: "Ribbon", className: "bg-primary text-on-primary", art: <Art><path strokeWidth="26" d="M232 0v200M0 62h320" /><path strokeWidth="9" d="M232 62c-44-62-78-14 0 0 78-14 44-62 0 0" /></Art> },
  { id: "rings", label: "Rings", className: "bg-accent text-on-accent", art: <Art>{Array.from({ length: 9 }, (_, i) => <circle key={i} cx="290" cy="20" r={24 + i * 26} strokeWidth="7" />)}</Art> },
  { id: "waves", label: "Waves", className: "bg-success text-on-success", art: <Art>{Array.from({ length: 9 }, (_, i) => <path key={i} strokeWidth="5" d={`M-10 ${70 + i * 18}q42-34 85 0t85 0 85 0 85 0`} />)}</Art> },
  { id: "plain", label: "Plain", className: "bg-fg text-canvas" },
];

export interface GiftCardProps extends React.ComponentProps<"div"> {
  /** Already written out, e.g. "$50". */
  amount: string;
  /** Your shop. */
  brand: string;
  design?: GiftCardDesign;
  to?: string;
  from?: string;
  message?: string;
  labels?: Partial<Pick<GiftCardLabels, "to" | "from">>;
}

/** GiftCard — the card itself, for a preview, an email or an order page. */
export function GiftCard({ amount, brand, design = giftCardDesigns[0]!, to, from, message, labels, className, ...props }: GiftCardProps) {
  const l = { ...giftEnglish, ...labels };
  return (
    <div data-slot="gift-card" className={cn("@container relative isolate flex aspect-[8/5] w-full max-w-md flex-col justify-between gap-3 overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge p-4 shadow-sticker-lift", design.className, className)} {...props}>
      <div className="absolute inset-0 -z-10">{design.art}</div>
      <div className="flex items-start justify-between gap-4 font-display font-extrabold">
        <span className="min-w-0 truncate leading-tight @sm:text-lg">{brand}</span>
        <span className="shrink-0 text-3xl leading-none tracking-[-0.04em] tabular-nums @sm:text-5xl">{amount}</span>
      </div>
      <div className="flex flex-col gap-2">
        {message ? <p className="m-0 line-clamp-4 font-display text-[0.8rem] font-bold leading-tight break-words @sm:line-clamp-3 @sm:text-lg @sm:leading-snug">{message}</p> : null}
        {to || from ? (
          <p className="m-0 flex gap-x-4 text-xs font-semibold @sm:text-sm">
            {to ? <span className="min-w-0 truncate">{l.to}: {to}</span> : null}
            {from ? <span className="min-w-0 truncate">{l.from}: {from}</span> : null}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export interface GiftCardValue {
  amount: number;
  design: string;
  to: string;
  from: string;
  message: string;
}

export interface GiftCardLabels {
  amount: string;
  other: string;
  /** Gets both limits, already written out. */
  range: (min: string, max: string) => string;
  design: string;
  to: string;
  from: string;
  message: string;
  /** Gets the amount, already written out. */
  add: (amount: string) => string;
  adding: string;
  failed: string;
  preview: string;
}

const giftEnglish: GiftCardLabels = {
  amount: "Amount",
  other: "Other amount",
  range: (min, max) => `Choose an amount from ${min} to ${max}.`,
  design: "Design",
  to: "To",
  from: "From",
  message: "Message",
  add: (amount) => `Add to cart · ${amount}`,
  adding: "Adding…",
  failed: "That didn't work. Please try again.",
  preview: "Preview",
};

export interface GiftCardFormProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  brand: string;
  amounts?: number[];
  /** Limits for "Other amount". Set `max` to 0 to offer only the fixed amounts. */
  min?: number;
  max?: number;
  currency?: string;
  designs?: GiftCardDesign[];
  maxMessage?: number;
  /** Add it to the cart. Return a message if it didn't work. */
  onAdd: (value: GiftCardValue) => Promise<string | void> | string | void;
  labels?: Partial<GiftCardLabels>;
  locale?: string;
}

/** GiftCardForm — choose an amount, a design and a message, and watch the card change. */
export function GiftCardForm({ brand, amounts = [25, 50, 100], min = 10, max = 500, currency = "USD", designs = giftCardDesigns, maxMessage = 120, onAdd, labels, locale: localeProp, className, ...props }: GiftCardFormProps) {
  const l = { ...giftEnglish, ...labels };
  const locale = useLocale(localeProp);
  const id = React.useId();
  const [pick, setPick] = React.useState(String(amounts[0] ?? "other"));
  const [other, setOther] = React.useState("");
  const [designId, setDesign] = React.useState(designs[0]?.id ?? "");
  const [words, setWords] = React.useState({ to: "", from: "", message: "" });
  const [wrong, setWrong] = React.useState(false);
  const { busy, error, save } = useSave(l.failed);
  const field = React.useRef<HTMLInputElement>(null);
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);

  const typed = Number(other.trim().replace(",", "."));
  const value = pick === "other" ? (other.trim() && Number.isFinite(typed) ? Math.round(typed * 100) / 100 : 0) : Number(pick);
  const ok = pick !== "other" || (value >= min && value <= max);
  const shown = money(ok ? value : 0);
  const chip = cn("h-11 rounded-[12px] border-2 border-line bg-surface px-4 font-display font-extrabold tabular-nums hover:border-fg-muted/60 data-[state=checked]:border-fg data-[state=checked]:bg-fg data-[state=checked]:text-surface", ring);

  return (
    <form
      noValidate
      data-slot="gift-card-form"
      className={cn("@container w-full max-w-4xl text-fg", className)}
      onSubmit={async (e) => {
        e.preventDefault();
        if (!ok) {
          setWrong(true);
          field.current?.focus();
          return;
        }
        await save(() => onAdd({ amount: value, design: designId, to: words.to.trim(), from: words.from.trim(), message: words.message.trim() }));
      }}
      {...props}
    >
      <div className="grid gap-8 @2xl:grid-cols-2 @2xl:items-start">
        <div role="group" aria-label={l.preview}>
          <GiftCard brand={brand} amount={shown} design={designs.find((d) => d.id === designId)} {...words} labels={l} className="max-w-none" />
        </div>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2.5">
            <span id={`${id}-a`} className="font-display text-sm font-bold">{l.amount}</span>
            <RadioGroupPrimitive.Root aria-labelledby={`${id}-a`} value={pick} onValueChange={(v) => { setPick(v); setWrong(false); }} onKeyDown={selectFocusedRadioOnArrow} className="flex flex-wrap gap-2">
              {amounts.map((a) => <RadioGroupPrimitive.Item key={a} value={String(a)} className={chip}>{money(a)}</RadioGroupPrimitive.Item>)}
              {max > 0 ? <RadioGroupPrimitive.Item value="other" className={chip}>{l.other}</RadioGroupPrimitive.Item> : null}
            </RadioGroupPrimitive.Root>
            {pick === "other" ? (
              <Field label={l.other} hint={wrong ? undefined : l.range(money(min), money(max))} error={wrong ? l.range(money(min), money(max)) : undefined}>
                <Input ref={field} inputMode="decimal" autoComplete="off" value={other} onChange={(e) => { setOther(e.target.value); setWrong(false); }} />
              </Field>
            ) : null}
          </div>
          {designs.length > 1 ? (
            <div className="flex flex-col gap-2.5">
              <span id={`${id}-d`} className="font-display text-sm font-bold">{l.design}</span>
              <RadioGroupPrimitive.Root aria-labelledby={`${id}-d`} value={designId} onValueChange={setDesign} onKeyDown={selectFocusedRadioOnArrow} className="grid grid-cols-4 gap-2.5">
                {designs.map((d) => (
                  <RadioGroupPrimitive.Item key={d.id} value={d.id} className={cn("group flex flex-col gap-1.5 rounded-[12px] text-sm font-semibold", ring)}>
                    <span className="block rounded-[12px] border-2 border-transparent p-0.5 group-hover:border-line group-data-[state=checked]:border-fg">
                      <span aria-hidden="true" className={cn("relative isolate block aspect-[8/5] overflow-hidden rounded-[8px]", d.className)}>{d.art}</span>
                    </span>
                    <span className="text-center">{d.label}</span>
                  </RadioGroupPrimitive.Item>
                ))}
              </RadioGroupPrimitive.Root>
            </div>
          ) : null}
          <div className="grid gap-4 @sm:grid-cols-2">
            <Field label={l.to}><Input maxLength={40} autoComplete="off" value={words.to} onChange={(e) => setWords({ ...words, to: e.target.value })} /></Field>
            <Field label={l.from}><Input maxLength={40} autoComplete="name" value={words.from} onChange={(e) => setWords({ ...words, from: e.target.value })} /></Field>
          </div>
          <Field label={l.message}><Textarea rows={2} maxLength={maxMessage} value={words.message} onChange={(e) => setWords({ ...words, message: e.target.value })} /></Field>
          <Problem>{error}</Problem>
          <Button type="submit" size="lg" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? l.adding : l.add(shown)}</Button>
        </div>
      </div>
    </form>
  );
}
