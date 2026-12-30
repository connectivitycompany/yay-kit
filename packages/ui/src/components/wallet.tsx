"use client";

import { useId, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { TwoCircles } from "../lib/card-mark";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/play";
import { Problem, useSave } from "../lib/use-save";
import { CardForm, cardBrand, type CardBrand, type CardDraft, type CardFormProps } from "./billing";
import { Button } from "./button";

/* Cards to look at, to fill in and to pay with. Nothing here talks to a bank: that's your payment provider's job. */

const panel = "rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker";
const digitsOf = (text = "") => text.replace(/\D/g, "");
const networks: Record<CardBrand, string> = { visa: "Visa", mastercard: "Mastercard", amex: "American Express", discover: "Discover", unknown: "Card" };

const Tick = ({ className }: { className?: string }) => <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-5", className)} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;

/* ---- BankCard ---------------------------------------------------------------- */

export type BankCardLook = "ink" | "primary" | "accent" | "mint" | "paper";

const looks: Record<BankCardLook, string> = {
  ink: "bg-[#1f1b24] text-[#fbf7ef]",
  primary: "bg-primary text-on-primary",
  accent: "bg-accent text-on-accent",
  mint: "bg-success text-on-success",
  paper: "bg-surface text-fg",
};

export interface BankCardProps extends Omit<ComponentProps<"div">, "children"> {
  /** The number as far as it's been typed. For a saved card, use `last4`. */
  number?: string;
  /** The last four digits of a saved card. */
  last4?: string;
  /** Printed on the front. */
  name?: string;
  /** Like 04/29. */
  expiry?: string;
  /** The security code. On the back, or on the front for American Express. */
  code?: string;
  /** The bank, top left. */
  issuer?: ReactNode;
  /** Worked out from the number if you leave it out. */
  brand?: CardBrand;
  look?: BankCardLook;
  /** Your own art, behind the text. */
  art?: ReactNode;
  /** Show the back. */
  flipped?: boolean;
  /** For screen readers. The full number is never read out. */
  label?: string;
  labels?: Partial<typeof cardWords>;
}

const cardWords = { name: "Your name", expires: "Expires", ending: (brand: string, last: string) => (last ? `${brand} ending ${last}` : brand), code: "Security code" };

const spaced = (digits: string, last4: string, amex: boolean) => {
  const all = last4 ? last4.padStart(amex ? 15 : 16, "•") : digits.padEnd(amex ? 15 : 16, "•");
  return amex ? [all.slice(0, 4), all.slice(4, 10), all.slice(10)] : (all.match(/.{1,4}/g) ?? []);
};

const Network = ({ brand }: { brand: CardBrand }) =>
  brand === "mastercard" ? (
    <svg viewBox="9.5 6 29 20" className="h-[7.8cqw]" aria-hidden="true"><TwoCircles edge /></svg>
  ) : brand === "unknown" ? null : <span className="font-display text-[5.4cqw] font-extrabold leading-none tracking-[-0.03em]">{{ visa: "VISA", amex: "AMEX", discover: "DISCOVER" }[brand]}</span>;

/* a background, so it runs on under the edge */
const ring = "color-mix(in srgb, currentColor 8%, transparent)";
const rings = `radial-gradient(circle at 90% 92%, transparent 10.9cqw, ${ring} 11.1cqw 16.5cqw, transparent 16.7cqw 24cqw, ${ring} 24.2cqw 29.6cqw, transparent 29.8cqw 37cqw, ${ring} 37.2cqw 42.6cqw, transparent 42.8cqw)`;

const Chip = () => (
  <svg viewBox="0 0 44 34" className="h-[10cqw] w-auto" aria-hidden="true"><rect x="1" y="1" width="42" height="32" rx="6" fill="#e2bd6a" /><path d="M1 12h13v10H1M43 12H30v10h13M14 12c0-6 4-5 4-11M30 12c0-6-4-5-4-11M14 22c0 6 4 5 4 11M30 22c0 6-4 5-4 11" fill="none" stroke="#8a682a" strokeWidth="1.6" /></svg>
);

const Waves = ({ className }: { className?: string }) => <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 9.5q1.5 2.5 0 5M10 7q3 5 0 10M14 4.5q4.5 7.5 0 15" /></svg>;

/** BankCard — a payment card, front and back. Everything on it scales with its width. */
export const BankCard = ({ number = "", last4 = "", name = "", expiry = "", code = "", issuer = "YaY Bank", brand, look = "ink", art, flipped = false, label, labels, className, ...props }: BankCardProps) => {
  const l = { ...cardWords, ...labels }, digits = digitsOf(number), kind = brand ?? cardBrand(digits), amex = kind === "amex";
  const last = last4 || (digits.length >= 15 ? digits.slice(-4) : "");
  const side = "absolute inset-0 overflow-hidden rounded-[5cqw] border-(length:--yay-edge-width) border-edge shadow-sticker [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";
  return (
    <div role="img" aria-label={label ?? [l.ending(networks[kind], last), name, expiry && `${l.expires} ${expiry}`].filter(Boolean).join(", ")} data-slot="bank-card" className={cn("w-full max-w-sm [container-type:inline-size]", className)} {...props}>
      <div aria-hidden="true" dir="ltr" className="relative aspect-[1.586] w-full [perspective:1200px]">
        <div className="absolute inset-0 transition-transform duration-[calc(600ms*var(--yay-motion-scale,1))] ease-[cubic-bezier(.3,.9,.3,1)] [transform-style:preserve-3d] motion-reduce:transition-none in-data-[motion=reduce]:transition-none" style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}>
          <div className={cn(side, looks[look], "bg-origin-border")} style={art ? undefined : { backgroundImage: rings }}>
            {art ? <div className="absolute inset-0 [&>*]:size-full [&>*]:object-cover">{art}</div> : null}
            <div className="relative flex size-full flex-col justify-between p-[6cqw]">
              <div className="flex items-start justify-between gap-[4cqw]">
                <span className="truncate font-display text-[5.2cqw] font-extrabold leading-none tracking-[-0.02em]">{issuer}</span>
                <Network brand={kind} />
              </div>
              <div className="flex items-center gap-[2.5cqw]"><Chip /><Waves className="size-[7cqw] opacity-80" />{amex && code ? <span className="ms-auto font-mono text-[4.4cqw] font-semibold">{code}</span> : null}</div>
              <div className="flex flex-col gap-[3.2cqw]">
                <span className="flex justify-between font-mono text-[6.3cqw] font-semibold leading-none tabular-nums">{spaced(digits, last4, amex).map((g, i) => <span key={i}>{g}</span>)}</span>
                <span className="flex items-end justify-between gap-[4cqw] text-[4cqw] font-semibold leading-tight">
                  <span className={cn("truncate", !name && "opacity-75")}>{name || l.name}</span>
                  <span className={cn("shrink-0 font-mono tabular-nums", !expiry && "opacity-75")}>{expiry || "••/••"}</span>
                </span>
              </div>
            </div>
          </div>
          <div className={cn(side, looks[look])} style={{ transform: "rotateY(180deg)" }}>
            <div className="mt-[8cqw] h-[12cqw] bg-black/85" />
            <div className="flex flex-col gap-[2cqw] p-[6cqw]">
              <span className="text-[3.6cqw] font-semibold">{l.code}</span>
              <div className="flex h-[10cqw] items-center rounded-[1.5cqw] bg-[repeating-linear-gradient(-45deg,#f4efe4_0_6px,#e6dfd0_6px_12px)]"><span className="ms-auto flex h-full min-w-[18cqw] items-center justify-center rounded-e-[1.5cqw] bg-white px-[2cqw] font-mono text-[5.2cqw] font-bold text-[#1f1b24]">{(amex ? "" : code) || "•••"}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---- LiveCardForm ------------------------------------------------------------ */

export interface LiveCardFormProps extends Omit<CardFormProps, "onDraft"> {
  /** How the card looks: its colour, bank and art. */
  card?: Pick<BankCardProps, "look" | "issuer" | "art" | "labels">;
}

/**
 * LiveCardForm — type the number, expiry date and code, and watch them land on a card. It turns over for the code.
 * Pass the details straight to your payment provider, never to your own server or logs.
 */
export const LiveCardForm = ({ card, className, onFocus, onBlur, ...props }: LiveCardFormProps) => {
  const [draft, setDraft] = useState<CardDraft>({ number: "", expiry: "", code: "", name: "" });
  const [part, setPart] = useState("");
  return (
    <div data-slot="live-card-form" className={cn("flex w-full max-w-md flex-col gap-6", className)}>
      <BankCard {...card} {...draft} flipped={part === "code" && cardBrand(draft.number) !== "amex"} className="self-center" />
      <CardForm
        {...props}
        onDraft={setDraft}
        onFocus={(e) => { setPart((e.target as HTMLElement).dataset.part ?? ""); onFocus?.(e); }}
        onBlur={(e) => { setPart(""); onBlur?.(e); }}
      />
    </div>
  );
};

const lastOf = ({ last4, number }: Pick<BankCardProps, "last4" | "number">) => last4 || digitsOf(number).slice(-4);

/* ---- CardWallet -------------------------------------------------------------- */

export interface WalletCard extends Omit<BankCardProps, "id" | "flipped" | "className"> {
  id: string;
  /** Shown under the card when it's out: the balance, the last payments, a Freeze button. */
  details?: ReactNode;
}

export interface CardWalletProps extends Omit<ComponentProps<"div">, "children" | "defaultValue"> {
  cards: WalletCard[];
  /** The card that's out, or null when they're all in the wallet. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  label?: string;
  /** Under the wallet while no card is out. */
  hint?: ReactNode;
}

/** CardWallet — cards tucked behind each other. Press one to take it out and see its details. */
export const CardWallet = ({ cards, value, defaultValue = null, onValueChange, label = "Your cards", hint, className, ...props }: CardWalletProps) => {
  const [own, setOwn] = useState(defaultValue), id = useId();
  const picked = value === undefined ? own : value, out = cards.find((c) => c.id === picked);
  const pick = (next: string | null) => { setOwn(next); onValueChange?.(next); };
  const tall = 63.1, gap = 15, rest = cards.length - 1;
  const height = out ? tall + (rest ? 4 + rest * 14 : 0) : tall + rest * gap;
  let tucked = 0;
  return (
    <div role="group" aria-label={label} data-slot="card-wallet" className={cn("flex w-full max-w-sm flex-col gap-4 text-fg", className)} {...props}>
      <div className="[container-type:inline-size]">
        <div className="relative overflow-clip transition-[height] duration-[calc(450ms*var(--yay-motion-scale,1))] ease-[cubic-bezier(.3,.9,.3,1)] [overflow-clip-margin:14px] motion-reduce:transition-none in-data-[motion=reduce]:transition-none" style={{ height: `${height}cqw` }}>
          {cards.map(({ id: key, details, ...card }, i) => {
            const isOut = key === out?.id, y = !out ? i * gap : isOut ? 0 : tall + 4 + tucked++ * 14;
            return (
              <button
                key={key} type="button" aria-expanded={isOut} aria-controls={isOut && details ? `${id}-details` : undefined}
                aria-label={card.label ?? [typeof card.issuer === "string" ? card.issuer : "", lastOf(card) ? `ending ${lastOf(card)}` : ""].filter(Boolean).join(", ")}
                onClick={() => pick(isOut ? null : key)}
                className={cn("absolute inset-x-0 top-0 block w-full cursor-pointer rounded-[5cqw] text-start transition-transform duration-[calc(450ms*var(--yay-motion-scale,1))] ease-[cubic-bezier(.3,.9,.3,1)] motion-reduce:transition-none in-data-[motion=reduce]:transition-none", focusRing, "focus-visible:-outline-offset-6")}
                style={{ transform: `translateY(${y.toFixed(2)}cqw)`, zIndex: i }}
              >
                <BankCard {...card} aria-hidden="true" className="max-w-none" />
              </button>
            );
          })}
        </div>
      </div>
      {out?.details ? <div key={out.id} id={`${id}-details`} className={cn(panel, "animate-yay-fade-in p-4 motion-reduce:animate-none")}>{out.details}</div> : !out && hint ? <p className="m-0 text-center text-sm text-fg-muted">{hint}</p> : null}
    </div>
  );
};

/* ---- PaySheet ---------------------------------------------------------------- */

const sheetWords = { payWith: "Pay with", change: "Change", keep: "Keep this one", total: "Total", pay: (total: string) => `Pay ${total}`, paying: "Paying…", paid: "Paid", failed: "The payment didn't go through. Try again." };

export interface PaySheetProps extends Omit<ComponentProps<"section">, "children"> {
  /** Who gets the money. */
  merchant: ReactNode;
  /** What it's for. The amounts are ready to read, like "€12.00". */
  lines?: { label: string; amount: string }[];
  total: string;
  cards: WalletCard[];
  defaultCard?: string;
  /** Pay with this card. Return a message if it was declined. */
  onPay: (cardId: string) => Promise<string | void> | string | void;
  /** After the tick. */
  paidNote?: ReactNode;
  labels?: Partial<typeof sheetWords>;
}

/** PaySheet — the last step: which card, what for, how much. Put it in a Drawer on phones. */
export const PaySheet = ({ merchant, lines = [], total, cards, defaultCard, onPay, paidNote, labels, className, ...props }: PaySheetProps) => {
  const l = { ...sheetWords, ...labels }, id = useId();
  const [picked, setPicked] = useState(defaultCard ?? cards[0]?.id ?? ""), [choosing, setChoosing] = useState(false), [paid, setPaid] = useState(false);
  const { busy, error, setError, save } = useSave(l.failed);
  const card = cards.find((c) => c.id === picked) ?? cards[0];
  const nameOf = (c: WalletCard) => <span className="flex min-w-0 flex-1 flex-col leading-snug"><span className="truncate font-semibold">{c.issuer}</span> <span className="text-sm tabular-nums text-fg-muted">{lastOf(c) ? `•• ${lastOf(c)}` : null}</span></span>;
  const mini = ({ id: key, details, label, ...c }: WalletCard) => <BankCard {...c} aria-hidden="true" className="w-14 shrink-0 [&_*]:shadow-none" />;
  return (
    <section aria-labelledby={`${id}-to`} data-slot="pay-sheet" className={cn(panel, "flex w-full max-w-sm flex-col gap-4 p-5", className)} {...props}>
      <h3 id={`${id}-to`} className="m-0 font-display text-lg font-extrabold">{merchant}</h3>
      {!card ? null : choosing && !paid ? (
        <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
          <legend className="mb-2 p-0 text-sm font-semibold text-fg-muted">{l.payWith}</legend>
          {cards.map((c) => (
            <label key={c.id} className="flex cursor-pointer items-center gap-3 rounded-[14px] border-2 border-line p-2.5 transition-colors hover:bg-sunken has-checked:border-primary has-focus-visible:outline-3 has-focus-visible:outline-dashed has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
              <input type="radio" name={id} checked={c.id === card.id} onChange={() => { setPicked(c.id); setError(""); }} className="size-5 shrink-0 accent-primary outline-none" />
              {mini(c)}{nameOf(c)}
            </label>
          ))}
          <Button variant="ghost" size="sm" className="self-start" onClick={() => setChoosing(false)}>{l.keep}</Button>
        </fieldset>
      ) : (
        <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-fg-muted min-w-0 wrap-anywhere">{l.payWith}</span>
        <div className="flex items-center gap-3 rounded-[14px] bg-sunken p-3">
          {mini(card)}
          {nameOf(card)}
          {cards.length > 1 && !paid ? <Button variant="ghost" size="sm" aria-disabled={busy || undefined} onClick={() => !busy && setChoosing(true)}>{l.change}</Button> : null}
        </div>
        </div>
      )}
      <dl className="m-0 flex flex-col gap-1.5">
        {lines.map((line, i) => <div key={i} className="flex justify-between gap-4 text-sm text-fg-muted"><dt>{line.label}</dt><dd className="m-0 tabular-nums">{line.amount}</dd></div>)}
        <div className="mt-1 flex items-baseline justify-between gap-4 border-t-2 border-dashed border-line pt-3"><dt className="font-semibold">{l.total}</dt><dd className="m-0 font-display text-2xl font-extrabold tabular-nums">{total}</dd></div>
      </dl>
      <Problem>{error}</Problem>
      <div role="status" className="contents">
        {paid ? <div className="flex min-h-14 animate-yay-fade-in items-center justify-center gap-3 font-display text-lg font-extrabold motion-reduce:animate-none"><span className="grid size-9 place-items-center rounded-full bg-success text-on-success"><Tick /></span><span>{l.paid}{paidNote ? <span className="block text-sm font-medium text-fg-muted">{paidNote}</span> : null}</span></div> : null}
      </div>
      {paid || !card ? null : <Button size="lg" aria-disabled={busy || undefined} aria-busy={busy || undefined} onClick={async () => { setChoosing(false); if (await save(() => onPay(card.id))) setPaid(true); }}>{busy ? l.paying : l.pay(total)}</Button>}
    </section>
  );
};

/* ---- ExpressCheckout --------------------------------------------------------- */

export interface ExpressMethod {
  id: string;
  /** The words on the button, like "Pay with Lark". */
  label: string;
  /** A logo in front of the words. */
  mark?: ReactNode;
  look?: "ink" | "paper" | "primary";
  /** A wallet's own official button. Shown as it is, instead of ours. */
  button?: ReactNode;
}

export interface ExpressCheckoutProps extends Omit<ComponentProps<"section">, "onSelect"> {
  methods: ExpressMethod[];
  /** Open the wallet. Return a message if it didn't work out. */
  onPay: (id: string) => Promise<string | void> | string | void;
  label?: string;
  /** Between the buttons and what's under them. */
  or?: ReactNode;
  opening?: string;
  failed?: string;
}

/** ExpressCheckout — the quick ways to pay on top, and the long way (your card form) underneath. */
export const ExpressCheckout = ({ methods, onPay, label = "Quick ways to pay", or = "or pay by card", opening = "Opening…", failed = "That didn't open. Try again, or pay by card.", className, children, ...props }: ExpressCheckoutProps) => {
  const [going, setGoing] = useState("");
  const { busy, error, save } = useSave(failed);
  return (
    <section aria-label={label} data-slot="express-checkout" className={cn("@container flex w-full max-w-md flex-col gap-4 text-fg", className)} {...props}>
      <div className={cn("grid gap-3", methods.length > 1 && "@xs:grid-cols-2", methods.length % 2 === 1 && "[&>:first-child]:col-span-full")}>
        {methods.map((m) => m.button ? <div key={m.id} className="grid min-h-12 [&>*]:w-full">{m.button}</div> : (
          <button
            key={m.id} type="button" aria-disabled={busy || undefined} aria-busy={(busy && going === m.id) || undefined}
            onClick={() => { if (!busy) { setGoing(m.id); void save(() => onPay(m.id)); } }}
            className={cn("flex h-12 min-w-0 items-center justify-center gap-2 rounded-sticker border-2 px-4 font-display font-bold transition-[background-color,opacity] [&_svg]:size-5 [&_svg]:shrink-0", { ink: "border-[#1f1b24] bg-[#1f1b24] text-[#fbf7ef] hover:bg-[#38323f] dark:border-line", paper: "border-line bg-surface hover:bg-sunken", primary: "border-primary bg-primary text-on-primary hover:bg-primary-hover" }[m.look ?? "ink"], busy && going !== m.id && "opacity-45", focusRing)}
          >
            {m.mark}<span className="truncate">{busy && going === m.id ? opening : m.label}</span>
          </button>
        ))}
      </div>
      <Problem>{error}</Problem>
      {children ? <><p className="m-0 flex items-center gap-3 text-sm font-semibold text-fg-muted before:h-0.5 before:flex-1 before:bg-line after:h-0.5 after:flex-1 after:bg-line">{or}</p>{children}</> : null}
    </section>
  );
};

/* ---- TapToPay ---------------------------------------------------------------- */

export type TapToPayStatus = "ready" | "reading" | "paid" | "failed";

const tapWords: Record<TapToPayStatus, string> = { ready: "Hold your card or phone here", reading: "Keep it there…", paid: "Paid. You can take it away.", failed: "That didn't work. Try once more." };

export interface TapToPayProps extends Omit<ComponentProps<"div">, "children"> {
  /** Ready to read, like "€4.50". */
  amount: string;
  status?: TapToPayStatus;
  /** Who's asking. */
  merchant?: ReactNode;
  labels?: Partial<Record<TapToPayStatus, string>>;
}

/** TapToPay — the screen a shop holds out: the amount, where to tap, and whether it worked. */
export const TapToPay = ({ amount, status = "ready", merchant, labels, className, ...props }: TapToPayProps) => {
  const words = { ...tapWords, ...labels }, over = status === "paid" || status === "failed";
  return (
    <div data-slot="tap-to-pay" data-status={status} className={cn("flex w-full max-w-[17rem] flex-col items-center gap-5 rounded-[36px] border-[6px] border-[#1f1b24] bg-canvas px-5 pb-8 pt-7 text-center text-fg shadow-sticker dark:border-line", className)} {...props}>
      <div className="flex flex-col gap-1">{merchant ? <span className="text-sm font-semibold text-fg-muted min-w-0 wrap-anywhere">{merchant}</span> : null}<strong className="font-display text-4xl font-extrabold tracking-[-0.03em] tabular-nums">{amount}</strong></div>
      <div aria-hidden="true" className="relative grid size-40 place-items-center">
        {over ? null : [0, 1, 2].map((i) => <span key={i} className="yay-tap-wave absolute inset-0 rounded-full border-[3px] border-primary" style={{ "--at": i, "--speed": status === "reading" ? 0.5 : 1 } as CSSProperties} />)}
        <span className={cn("relative grid size-24 place-items-center rounded-full transition-colors duration-300", status === "paid" ? "bg-success text-on-success" : status === "failed" ? "bg-danger text-on-danger" : "bg-primary text-on-primary")}>
          {status === "paid" ? <Tick className="size-12" /> : status === "failed" ? <svg viewBox="0 0 24 24" className="size-12" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round"><path d="M7 7l10 10M17 7L7 17" /></svg> : <Waves className="size-14" />}
        </span>
      </div>
      <p role="status" className="m-0 min-h-12 text-balance font-semibold leading-snug">{words[status]}</p>
    </div>
  );
};
