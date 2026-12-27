"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { CheckIcon, CloseIcon } from "../lib/icons";
import { Button } from "./button";
import { ClipboardInput } from "./clipboard";
import { Field } from "./field";
import { useLocale } from "./i18n";
import { Textarea } from "./input";
import { RollingNumber } from "./motion/text";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { Slider } from "./slider";

const card = "rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker-lift";
const titleClass = "m-0 font-display text-2xl font-extrabold leading-tight tracking-[-0.02em] text-balance";
// "paper" is white on a white card in the calm look; this keeps the second choice looking like a button
const quiet = "bg-sunken hover:bg-fg/12";

/* ---- UpgradePrompt ----------------------------------------------------------- */

export interface UpgradePromptProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** What the better plan adds. Three or four short lines work best. */
  features?: string[];
  /** The button or link to your checkout. */
  action: React.ReactNode;
  /** A quiet second choice, e.g. "Not now" or a link to compare plans. */
  secondary?: React.ReactNode;
  /** Small print under the buttons: the price, or how to cancel. */
  note?: React.ReactNode;
  /** Set to false once they've upgraded, and only `children` is left. */
  locked?: boolean;
  /** The locked feature, shown faded behind. It's still in the page, so use sample data, never the real thing. */
  children?: React.ReactNode;
}

/** UpgradePrompt — says what a locked feature does and what it takes to get it. */
export function UpgradePrompt({ title, description, features = [], action, secondary, note, locked = true, className, children, ...props }: UpgradePromptProps) {
  const id = React.useId();
  if (!locked) return <>{children}</>;
  return (
    <section data-slot="upgrade-prompt" aria-labelledby={id} className={cn("@container grid w-full items-center justify-items-center", !children && "max-w-md", className)} {...props}>
      {children ? (
        <div inert data-slot="upgrade-preview" className="col-start-1 row-start-1 h-full w-full select-none overflow-hidden rounded-card opacity-45 [mask-image:linear-gradient(to_bottom,#000_30%,transparent)]">
          {children}
        </div>
      ) : null}
      <div className={cn(card, "relative col-start-1 row-start-1 flex w-full max-w-md flex-col gap-4 p-5 @sm:p-6", children && "my-8 w-[calc(100%-2rem)]")}>
        <div className="flex flex-col gap-2">
          <span aria-hidden="true" className="mb-1 grid size-9 place-items-center rounded-full bg-accent text-on-accent">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
          </span>
          <h2 id={id} className={titleClass}>{title}</h2>
          {description ? <p className="m-0 leading-relaxed text-fg-muted text-pretty">{description}</p> : null}
        </div>
        {features.length ? (
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm font-semibold">
            {features.map((f) => (
              <li key={f} className="flex items-start gap-2.5"><CheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />{f}</li>
            ))}
          </ul>
        ) : null}
        <div className="flex flex-wrap items-center gap-3">{action}{secondary}</div>
        {note ? <p className="m-0 text-sm text-fg-muted">{note}</p> : null}
      </div>
    </section>
  );
}

/* ---- TrialBanner ------------------------------------------------------------- */

const DAY = 86_400_000;
const HOUR = 3_600_000;

export interface TrialBannerLabels {
  region: string;
  days: (n: number) => string;
  hours: (n: number) => string;
  ended: string;
  /** Gets the end date, already written out. */
  until: (date: string) => string;
  dismiss: string;
}

const trialEnglish: TrialBannerLabels = {
  region: "Free trial",
  days: (n) => (n === 1 ? "1 day left in your trial" : `${n} days left in your trial`),
  hours: (n) => (n === 1 ? "Less than an hour left in your trial" : `${n} hours left in your trial`),
  ended: "Your trial has ended",
  until: (date) => `Ends ${date}`,
  dismiss: "Hide until it's nearly over",
};

export interface TrialBannerProps extends React.ComponentProps<"section"> {
  endsAt: Date | string | number;
  /** Draws one tick for each day of the trial, up to 31. */
  startedAt?: Date | string | number;
  /** From this many days left, it stands out more and can't be hidden. */
  soon?: number;
  /** The button or link to your plans. */
  action?: React.ReactNode;
  /** Shown once it's over, e.g. "Your work is safe. Pick a plan to keep editing." */
  endedMessage?: React.ReactNode;
  /** Can be hidden while there's plenty of time. It comes back near the end. */
  dismissible?: boolean;
  labels?: Partial<TrialBannerLabels>;
  locale?: string;
}

/** TrialBanner — how long the trial has left: quiet at first, clearer near the end. */
export function TrialBanner({ endsAt, startedAt, soon = 3, action, endedMessage, dismissible = false, labels, locale: localeProp, className, ...props }: TrialBannerProps) {
  const l = { ...trialEnglish, ...labels };
  const locale = useLocale(localeProp);
  // the server's clock and time zone aren't the visitor's, so the words wait for the browser
  const [now, setNow] = React.useState<number | null>(null);
  const [hidden, setHidden] = React.useState(false);
  React.useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  const end = new Date(endsAt).getTime();
  const left = now === null ? null : end - now;
  const days = left === null ? null : Math.ceil(left / DAY);
  const stage = left === null ? "calm" : left <= 0 ? "ended" : days! <= soon ? "soon" : "calm";
  if (hidden && stage === "calm") return null;

  const text = left === null ? "\u00a0" : left <= 0 ? l.ended : left < DAY ? l.hours(Math.ceil(left / HOUR)) : l.days(days!);
  const total = startedAt === undefined ? 0 : Math.min(31, Math.max(0, Math.round((end - new Date(startedAt).getTime()) / DAY)));
  const used = days === null ? 0 : total - Math.min(total, Math.max(0, days));

  return (
    <section
      data-slot="trial-banner"
      data-stage={stage}
      aria-label={l.region}
      className={cn(
        "@container w-full rounded-[14px] border-2 text-fg",
        stage === "calm" ? "border-line bg-surface" : stage === "soon" ? "border-primary bg-surface" : "border-danger bg-surface",
        className,
      )}
      {...props}
    >
      <div className="flex min-h-14 flex-wrap items-center gap-x-5 gap-y-3 px-4 py-2.5">
        <div className="flex min-w-0 flex-1 basis-48 flex-col gap-0.5">
          <p className="m-0 font-display font-extrabold leading-tight">{text}</p>
          <p className="m-0 text-sm text-fg-muted">
            {left === null ? "\u00a0" : left <= 0 && endedMessage ? endedMessage : left <= 0 ? null : l.until(new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(end))}
          </p>
        </div>
        {total > 0 && stage !== "ended" ? (
          <div aria-hidden="true" className="hidden items-center gap-[3px] @lg:flex">
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={cn("h-5 w-1.5 rounded-pill", i < used ? "bg-fg/15" : stage === "soon" ? "bg-primary" : "bg-fg")} />
            ))}
          </div>
        ) : null}
        {action || (dismissible && stage === "calm") ? (
          <div className="flex items-center gap-2">
            {action}
            {dismissible && stage === "calm" ? (
              <button type="button" aria-label={l.dismiss} title={l.dismiss} onClick={() => setHidden(true)} className="grid size-9 place-items-center rounded-full text-fg-muted outline-none hover:bg-fg/8 hover:text-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
                <CloseIcon aria-hidden="true" className="size-4" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ---- ReferralCard ------------------------------------------------------------ */

export type ReferralStatus = "invited" | "joined" | "earned";

export interface ReferralFriend {
  id: string;
  name: string;
  status: ReferralStatus;
  /** What this friend earned you, in `currency`. */
  amount?: number;
}

export interface ReferralCardLabels {
  youGet: string;
  theyGet: string;
  link: string;
  share: string;
  earned: string;
  friends: string;
  empty: string;
  status: Record<ReferralStatus, string>;
}

const referralEnglish: ReferralCardLabels = {
  youGet: "You get",
  theyGet: "They get",
  link: "Your link",
  share: "Share",
  earned: "Earned so far",
  friends: "Friends you invited",
  empty: "Nobody yet. Send your link to the first friend.",
  status: { invited: "Invited", joined: "Joined", earned: "Reward earned" },
};

export interface ReferralCardProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  url: string;
  /** Short, e.g. "$10" or "1 month free". */
  youGet: string;
  theyGet: string;
  friends?: ReferralFriend[];
  currency?: string;
  /** Sent with the link by the phone's share menu. */
  shareText?: string;
  labels?: Partial<Omit<ReferralCardLabels, "status">> & { status?: Partial<Record<ReferralStatus, string>> };
  locale?: string;
}

/** ReferralCard — what both friends get, the link to send, and who has joined so far. */
export function ReferralCard({ title, description, url, youGet, theyGet, friends = [], currency = "USD", shareText, labels, locale: localeProp, className, ...props }: ReferralCardProps) {
  const l = { ...referralEnglish, ...labels, status: { ...referralEnglish.status, ...labels?.status } };
  const locale = useLocale(localeProp);
  const id = React.useId();
  const [canShare, setCanShare] = React.useState(false);
  React.useEffect(() => setCanShare(typeof navigator.share === "function"), []);
  const total = friends.reduce((sum, f) => sum + (f.amount ?? 0), 0);
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);

  return (
    <section data-slot="referral-card" aria-labelledby={id} className={cn(card, "@container w-full max-w-lg", className)} {...props}>
      <div className="flex flex-col gap-5 p-4 @sm:p-6">
        <div className="flex flex-col gap-2">
          <h2 id={id} className={titleClass}>{title}</h2>
          {description ? <p className="m-0 leading-relaxed text-fg-muted text-pretty">{description}</p> : null}
        </div>
        <dl className="m-0 grid grid-cols-2 rounded-[14px] bg-accent text-on-accent">
          {[[l.youGet, youGet], [l.theyGet, theyGet]].map(([k, v], i) => (
            <div key={i} className={cn("flex min-w-0 flex-col gap-0.5 px-4 py-3.5", i === 1 && "border-s-2 border-dashed border-on-accent/40")}>
              <dt className="text-sm font-semibold">{k}</dt>
              <dd className="m-0 font-display text-lg font-extrabold leading-tight tracking-[-0.02em] @sm:text-2xl">{v}</dd>
            </div>
          ))}
        </dl>
        <Field label={l.link}>
          <ClipboardInput value={url} />
        </Field>
        {canShare ? (
          <Button variant="paper" className={quiet} onClick={() => void navigator.share({ url, text: shareText }).catch(() => {})}>{l.share}</Button>
        ) : null}
      </div>
      <div className="flex flex-col gap-3 border-t-2 border-dashed border-line p-4 @sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 id={`${id}-f`} className="m-0 font-display text-base font-extrabold">{l.friends}</h3>
          {total > 0 ? <p className="m-0 text-sm text-fg-muted">{l.earned} <strong className="font-display text-lg font-extrabold tabular-nums text-fg">{money(total)}</strong></p> : null}
        </div>
        {friends.length ? (
          <ul aria-labelledby={`${id}-f`} className="m-0 flex list-none flex-col p-0">
            {friends.map((f) => (
              <li key={f.id} className="flex items-center gap-3 border-t border-line py-2.5 first:border-t-0">
                <span aria-hidden="true" className={cn("grid size-7 shrink-0 place-items-center rounded-full", f.status === "earned" ? "bg-success text-on-success" : f.status === "joined" ? "border-2 border-success text-success" : "border-2 border-dashed border-fg-muted/60")}>
                  {f.status === "invited" ? null : <CheckIcon className="size-3.5" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-semibold">{f.name}</span>
                  <span className="text-sm text-fg-muted">{l.status[f.status]}</span>
                </span>
                {f.amount ? <span className="font-display font-extrabold tabular-nums">{money(f.amount)}</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-sm text-fg-muted">{l.empty}</p>
        )}
      </div>
    </section>
  );
}

/* ---- CancelFlow -------------------------------------------------------------- */

export interface CancelOffer {
  title: string;
  description?: string;
  /** The button that takes it, e.g. "Pause for a month". */
  accept: string;
}

export interface CancelReason {
  id: string;
  label: string;
  /** Shown once, and only if this reason is picked. */
  offer?: CancelOffer;
}

export interface CancelFlowLabels {
  why: string;
  whyHint: string;
  note: string;
  next: string;
  keep: string;
  back: string;
  decline: string;
  confirmTitle: string;
  cancel: string;
  working: string;
  failed: string;
  cancelledTitle: string;
  savedTitle: string;
}

const cancelEnglish: CancelFlowLabels = {
  why: "Why are you leaving?",
  whyHint: "It helps us get better. You can skip this.",
  note: "Anything else? (optional)",
  next: "Continue to cancel",
  keep: "Keep my plan",
  back: "Back",
  decline: "No thanks, continue",
  confirmTitle: "Cancel your plan?",
  cancel: "Cancel my plan",
  working: "One moment…",
  failed: "That didn't work. Please try again.",
  cancelledTitle: "Your plan is cancelled",
  savedTitle: "All set",
};

type CancelStep = "why" | "offer" | "confirm" | "cancelled" | "saved";

export interface CancelFlowProps extends React.ComponentProps<"section"> {
  reasons: CancelReason[];
  /** What happens next, in plain words: when it ends and what they keep. Shown before and after cancelling. */
  consequences: React.ReactNode;
  /** Do the cancelling. Return a message if it didn't work. */
  onCancel: (answer: { reason: string | null; note: string }) => Promise<string | void> | string | void;
  /** Apply the offer. Return a message if it didn't work. */
  onAccept?: (reason: string) => Promise<string | void> | string | void;
  /** They changed their mind: close the dialog or go back. */
  onKeep?: () => void;
  /** Shown after taking an offer. */
  savedMessage?: React.ReactNode;
  labels?: Partial<CancelFlowLabels>;
}

/** CancelFlow — asks why, makes one fair offer, then cancels. Leaving is never more than three clicks away. */
export function CancelFlow({ reasons, consequences, onCancel, onAccept, onKeep, savedMessage, labels, className, ...props }: CancelFlowProps) {
  const l = { ...cancelEnglish, ...labels };
  const id = React.useId();
  const heading = React.useRef<HTMLHeadingElement>(null);
  const [step, setStep] = React.useState<CancelStep>("why");
  const [reason, setReason] = React.useState<string | null>(null);
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const picked = reasons.find((r) => r.id === reason);
  const offer = onAccept ? picked?.offer : undefined;

  const go = (next: CancelStep) => {
    setError("");
    setStep(next);
  };
  // the button just pressed is gone, so each new step starts from its heading
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) first.current = false;
    else heading.current?.focus();
  }, [step]);

  const run = async (work: () => Promise<string | void> | string | void, then: CancelStep) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const problem = await work();
      if (problem) setError(problem);
      else go(then);
    } catch {
      setError(l.failed);
    } finally {
      setBusy(false);
    }
  };

  const title = { why: l.why, offer: offer?.title, confirm: l.confirmTitle, cancelled: l.cancelledTitle, saved: l.savedTitle }[step];
  const wait = { "aria-disabled": busy || undefined, "aria-busy": busy || undefined } as const;

  return (
    <section data-slot="cancel-flow" data-step={step} aria-labelledby={id} className={cn("@container w-full max-w-md text-fg", className)} {...props}>
      <div key={step} className="flex animate-yay-fade-in flex-col gap-5 motion-reduce:animate-none">
        <div className="flex flex-col gap-2">
          <h2 ref={heading} id={id} tabIndex={-1} className={cn(titleClass, "outline-none in-data-[slot=dialog-content]:pe-12")}>{title}</h2>
          {step === "why" ? <p id={`${id}-h`} className="m-0 text-fg-muted">{l.whyHint}</p> : null}
          {step === "offer" && offer?.description ? <p className="m-0 leading-relaxed text-fg-muted text-pretty">{offer.description}</p> : null}
          {step === "confirm" || step === "cancelled" ? <div className="leading-relaxed text-fg-muted text-pretty">{consequences}</div> : null}
          {step === "saved" && savedMessage ? <div className="leading-relaxed text-fg-muted text-pretty">{savedMessage}</div> : null}
        </div>

        {step === "why" ? (
          <>
            <RadioGroup aria-labelledby={id} aria-describedby={`${id}-h`} value={reason ?? ""} onValueChange={setReason} className="gap-2">
              {reasons.map((r) => (
                <label key={r.id} htmlFor={`${id}-${r.id}`} className="flex cursor-pointer items-center gap-3 rounded-[14px] border-2 border-line bg-surface px-3.5 py-3 text-sm font-semibold hover:border-fg-muted/60 has-[[data-state=checked]]:border-fg">
                  <RadioGroupItem id={`${id}-${r.id}`} value={r.id} />
                  {r.label}
                </label>
              ))}
            </RadioGroup>
            <Field label={l.note}>
              <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
          </>
        ) : null}

        {error ? <p role="alert" className="m-0 text-sm font-semibold text-danger">{error}</p> : null}

        {/* both choices are always the same size and side by side: leaving isn't hidden in small print */}
        {step === "why" ? (
          <Choices>
            {onKeep ? <Button variant="paper" className={quiet} onClick={onKeep}>{l.keep}</Button> : null}
            <Button onClick={() => go(offer ? "offer" : "confirm")}>{l.next}</Button>
          </Choices>
        ) : step === "offer" && offer ? (
          <Choices>
            <Button variant="paper" className={quiet} onClick={() => !busy && go("confirm")}>{l.decline}</Button>
            <Button {...wait} onClick={() => run(() => onAccept!(reason!), "saved")}>{busy ? l.working : offer.accept}</Button>
          </Choices>
        ) : step === "confirm" ? (
          <Choices>
            <Button variant="paper" className={quiet} onClick={() => !busy && (onKeep ? onKeep() : go("why"))}>{onKeep ? l.keep : l.back}</Button>
            <Button {...wait} className="bg-danger text-on-danger hover:bg-danger/90" onClick={() => run(() => onCancel({ reason, note: note.trim() }), "cancelled")}>{busy ? l.working : l.cancel}</Button>
          </Choices>
        ) : null}
      </div>
    </section>
  );
}

const Choices = ({ children }: { children: React.ReactNode }) => <div className="flex flex-col gap-2.5 @xs:flex-row @xs:*:flex-1">{children}</div>;

/* ---- SavingsCalculator ------------------------------------------------------- */

export interface SavingsInput {
  id: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  defaultValue: number;
  /** Writes the value, e.g. (n) => `${n} hours`. */
  format?: (value: number) => string;
}

export interface SavingsCalculatorLabels {
  /** Above the big number. */
  save: string;
  before: string;
  after: string;
  /** Shown when there's nothing to save, instead of a made-up win. */
  none: string;
}

const savingsEnglish: SavingsCalculatorLabels = {
  save: "You'd save each year",
  before: "Today",
  after: "With us",
  none: "At this size you wouldn't save money yet.",
};

export interface SavingsCalculatorProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  inputs: SavingsInput[];
  /** The two costs for these answers. The saving is the difference. */
  calculate: (values: Record<string, number>) => { before: number; after: number };
  currency?: string;
  /** How you worked it out. People trust a number they can check. */
  note?: React.ReactNode;
  action?: React.ReactNode;
  labels?: Partial<SavingsCalculatorLabels>;
  locale?: string;
}

/** SavingsCalculator — visitors move the sliders and see the two costs side by side. */
export function SavingsCalculator({ title, description, inputs, calculate, currency = "USD", note, action, labels, locale: localeProp, className, ...props }: SavingsCalculatorProps) {
  const l = { ...savingsEnglish, ...labels };
  const locale = useLocale(localeProp);
  const id = React.useId();
  const [values, setValues] = React.useState<Record<string, number>>(() => Object.fromEntries(inputs.map((i) => [i.id, i.defaultValue])));
  const { before, after } = calculate(values);
  const saving = Math.round(before - after);
  const format = { style: "currency", currency, maximumFractionDigits: 0 } as const;
  const money = (n: number) => new Intl.NumberFormat(locale, format).format(n);
  const most = Math.max(before, after, 1);

  // read the result out once the slider rests, not at every step
  const spoken = saving > 0 ? `${l.save}: ${money(saving)}` : l.none;
  const [said, setSaid] = React.useState("");
  const start = React.useRef(values);
  React.useEffect(() => {
    if (start.current === values) return;
    const t = setTimeout(() => setSaid(spoken), 600);
    return () => clearTimeout(t);
  }, [spoken, values]);

  return (
    <section data-slot="savings-calculator" aria-labelledby={id} className={cn("@container w-full max-w-3xl", className)} {...props}>
      <div className={cn(card, "grid overflow-hidden @2xl:grid-cols-[1.1fr_1fr]")}>
        <div className="flex flex-col gap-6 p-4 @sm:p-6">
          <div className="flex flex-col gap-2">
            <h2 id={id} className={titleClass}>{title}</h2>
            {description ? <p className="m-0 leading-relaxed text-fg-muted text-pretty">{description}</p> : null}
          </div>
          {inputs.map((i) => {
            const text = i.format?.(values[i.id]!) ?? new Intl.NumberFormat(locale).format(values[i.id]!);
            return (
              <div key={i.id} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span id={`${id}-${i.id}`} className="text-sm font-semibold">{i.label}</span>
                  <span className="shrink-0 font-display text-lg font-extrabold tabular-nums">{text}</span>
                </div>
                <Slider aria-labelledby={`${id}-${i.id}`} min={i.min} max={i.max} step={i.step ?? 1} value={[values[i.id]!]} onValueChange={([v]) => setValues((x) => ({ ...x, [i.id]: v! }))} getValueText={() => text} />
              </div>
            );
          })}
        </div>
        <div className="flex flex-col justify-between gap-6 border-t-2 border-dashed border-line bg-sunken p-4 @sm:p-6 @2xl:border-s-2 @2xl:border-t-0">
          <div className="flex min-h-20 flex-col justify-center gap-1">
            {saving > 0 ? (
              <>
                <p className="m-0 text-sm font-semibold text-fg-muted">{l.save}</p>
                <RollingNumber value={saving} format={format} locale={locale} className="font-display text-5xl font-extrabold leading-none tracking-[-0.04em]" />
              </>
            ) : (
              <p className="m-0 font-display text-xl font-extrabold leading-snug text-balance">{l.none}</p>
            )}
          </div>
          <dl className="m-0 flex flex-col gap-3">
            {([[l.before, before, "bg-fg/25"], [l.after, after, "bg-primary"]] as const).map(([k, v, tone], i) => (
              <div key={i} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-sm">
                <dt className="font-semibold">{k}</dt>
                <dd className="m-0 font-semibold tabular-nums">{money(v)}</dd>
                <dd aria-hidden="true" className="col-span-2 m-0 h-3">
                  <span className={cn("block h-full rounded-pill transition-[width] duration-300 ease-out motion-reduce:transition-none", tone)} style={{ width: `${Math.max(1.5, (Math.max(0, v) / most) * 100)}%` }} />
                </dd>
              </div>
            ))}
          </dl>
          {action || note ? <div className="flex flex-col items-start gap-3">{action}{note ? <p className="m-0 text-sm text-fg-muted text-pretty">{note}</p> : null}</div> : null}
          <output aria-live="polite" className="sr-only">{said}</output>
        </div>
      </div>
    </section>
  );
}
