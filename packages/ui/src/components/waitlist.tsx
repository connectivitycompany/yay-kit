"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { CheckIcon } from "../lib/icons";
import { Button } from "./button";
import { ClipboardInput } from "./clipboard";
import { Field } from "./field";
import { useLocale } from "./i18n";
import { Input } from "./input";
import { RollingNumber } from "./motion/text";

/**
 * Waitlist — an email form that turns into a numbered ticket once you've joined:
 * your place in line, a link to invite friends, and what they earn you.
 * The numbers are yours to supply; nothing is made up.
 */

export interface WaitlistPlace {
  /** Place in line, starting at 1. */
  position?: number;
  /** Personal link to share. */
  inviteUrl?: string;
  /** Friends who joined through the link so far. */
  invited?: number;
}

export interface WaitlistReward {
  /** How many friends it takes. */
  friends: number;
  label: string;
}

export interface WaitlistLabels {
  email: string;
  placeholder: string;
  join: string;
  joining: string;
  badEmail: string;
  failed: string;
  /** Under the form, when `count` is set. Gets the formatted number. */
  waiting: (count: string, n: number) => string;
  joined: string;
  /** Above the number on the ticket. */
  place: string;
  invite: string;
  /** Read out for each reward. */
  reward: (friends: string, n: number) => string;
  unlocked: string;
}

const english: WaitlistLabels = {
  email: "Email",
  placeholder: "you@example.com",
  join: "Join the waitlist",
  joining: "Joining…",
  badEmail: "Enter an email like name@example.com.",
  failed: "That didn't work. Please try again.",
  waiting: (count, n) => (n === 1 ? "1 person is waiting" : `${count} people are waiting`),
  joined: "You're on the list",
  place: "Your place",
  invite: "Your invite link",
  reward: (friends, n) => (n === 1 ? "1 friend" : `${friends} friends`),
  unlocked: "unlocked",
};

export interface WaitlistProps extends Omit<ComponentProps<"section">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Save the email. Return the person's place, or a message to show if it didn't work. */
  onJoin: (email: string) => Promise<WaitlistPlace | string | void> | WaitlistPlace | string | void;
  /** Shows the ticket straight away, for people who joined before. */
  place?: WaitlistPlace;
  /** How many are waiting. Leave it out until you have a number worth showing. */
  count?: number;
  /** Shown beside the count, e.g. an AvatarGroup. */
  people?: ReactNode;
  /** What inviting friends earns. */
  rewards?: WaitlistReward[];
  labels?: Partial<WaitlistLabels>;
  locale?: string;
}

export const Waitlist = ({ title, description, onJoin, place, count, people, rewards = [], labels, locale: localeProp, className, ...props }: WaitlistProps) => {
  const l = { ...english, ...labels };
  const locale = useLocale(localeProp);
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState<WaitlistPlace | null>(null);
  const ticket = place ?? mine;
  const number = (n: number) => new Intl.NumberFormat(locale).format(n);

  // the form and its button are gone, so focus goes to the news instead of getting lost
  useEffect(() => {
    if (mine) heading.current?.focus();
  }, [mine]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError(l.badEmail);
      input.current?.focus();
      return;
    }
    setError("");
    setBusy(true);
    try {
      const result = await onJoin(address);
      if (typeof result === "string") setError(result);
      else setMine(result ?? {});
    } catch {
      setError(l.failed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section data-slot="waitlist" data-state={ticket ? "joined" : "open"} aria-labelledby={id} className={cn("@container w-full max-w-lg", className)} {...props}>
      {ticket ? (
        <div className="flex animate-yay-pop-in flex-col rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker-lift motion-reduce:animate-none">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 p-4 @sm:p-6">
            <div className="flex min-w-0 flex-col gap-1.5">
              <span aria-hidden="true" className="mb-1 grid size-9 place-items-center rounded-full bg-success text-on-success [&_svg]:size-5"><CheckIcon /></span>
              <h2 ref={heading} id={id} tabIndex={-1} className="m-0 font-display text-2xl font-extrabold leading-tight tracking-[-0.02em] outline-none">{l.joined}</h2>
              {email ? <p className="m-0 break-all text-sm text-fg-muted">{email.trim()}</p> : null}
            </div>
            {ticket.position !== undefined ? (
              <p className="m-0 flex flex-col">
                <span className="text-sm font-semibold text-fg-muted">{l.place}</span>
                <RollingNumber value={ticket.position} locale={locale} className="font-display text-5xl font-extrabold leading-none tracking-[-0.04em] text-primary" />
              </p>
            ) : null}
          </div>
          {ticket.inviteUrl || rewards.length ? (
            <div className="flex flex-col gap-4 border-t-2 border-dashed border-line p-4 @sm:p-6">
              {ticket.inviteUrl ? (
                <Field label={l.invite}>
                  <ClipboardInput value={ticket.inviteUrl} />
                </Field>
              ) : null}
              {rewards.length ? (
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {rewards.map((r) => {
                    const got = (ticket.invited ?? 0) >= r.friends;
                    return (
                      <li key={r.friends} data-state={got ? "unlocked" : "locked"} className={cn("flex items-center gap-3 rounded-[12px] border-2 px-3 py-2.5 text-sm", got ? "border-success" : "border-dashed border-line")}>
                        <span aria-hidden="true" className={cn("grid h-7 min-w-7 shrink-0 place-items-center rounded-full px-1.5 font-display text-xs font-extrabold tabular-nums [&_svg]:size-4", got ? "bg-success text-on-success" : "bg-fg/8 text-fg-muted")}>
                          {got ? <CheckIcon /> : number(r.friends)}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col @sm:flex-row @sm:items-center @sm:justify-between @sm:gap-3">
                          <span className="font-semibold min-w-0 wrap-anywhere">{r.label}</span>
                          <span className="shrink-0 text-fg-muted max-w-full wrap-anywhere">{got ? l.unlocked : l.reward(number(r.friends), r.friends)}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h2 id={id} className="m-0 font-display text-3xl font-extrabold leading-tight tracking-[-0.03em] text-balance">{title}</h2>
            {description ? <p className="m-0 leading-relaxed text-fg-muted text-pretty">{description}</p> : null}
          </div>
          <Field label={l.email} error={error || undefined}>
            <div className="flex flex-col gap-2.5 @sm:flex-row">
              <Input ref={input} name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} autoCapitalize="none" placeholder={l.placeholder} value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} className="min-w-0 @sm:flex-1" />
              <Button type="submit" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? l.joining : l.join}</Button>
            </div>
          </Field>
          {count !== undefined ? (
            <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-fg-muted wrap-anywhere">
              {people}
              <span>{l.waiting(number(count), count)}</span>
            </div>
          ) : null}
        </form>
      )}
    </section>
  );
};
