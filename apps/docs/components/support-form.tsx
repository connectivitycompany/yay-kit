"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button, Field, focusFirstError, Input, Textarea, useClipboard, useSave } from "@yaykit/ui";
import { isAddress, LIMITS, LINK_LIMIT, mailLink, SUPPORT_EMAIL, type SupportMessage } from "@/lib/support";

type Errors = Partial<Record<keyof SupportMessage, string>>;

const tooLong = (message: string, limit: number) => {
  const over = message.length - limit;
  return over > 0 ? `That's ${over} ${over === 1 ? "character" : "characters"} too long. Keep the part that matters most.` : undefined;
};

const check = ({ name, surname, email, message }: SupportMessage, limit: number): Errors => ({
  ...(name.trim() ? {} : { name: "Tell us your name." }),
  ...(surname.trim() ? {} : { surname: "Tell us your surname." }),
  ...(isAddress(email.trim()) ? {} : { email: "Enter an email we can answer, like you@example.com." }),
  ...(!message.trim() ? { message: "Tell us what went wrong." } : tooLong(message, limit) ? { message: tooLong(message, limit) } : {}),
});

/** `direct` sends the message from here. Without it, the visitor's own email app opens with everything filled in. */
export const SupportForm = ({ direct }: { direct: boolean }) => {
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<SupportMessage | null>(null);
  const { busy, error, save } = useSave("It didn’t go through. Please try again, or write to us by email.");
  const { copy, copied } = useClipboard();
  const form = useRef<HTMLFormElement>(null);
  const limit = direct ? LIMITS.message : LINK_LIMIT;

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget)) as unknown as SupportMessage & { website: string };
    const wrong = check(data, limit);
    setSent(null);
    setErrors(wrong);
    if (Object.keys(wrong).length) {
      // once the fields are marked
      requestAnimationFrame(() => form.current && focusFirstError(form.current));
      return;
    }
    if (!direct) {
      setSent(data);
      window.location.href = mailLink(data);
      return;
    }
    await save(async () => {
      const res = await fetch("/api/support", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error(`Support answered ${res.status}`);
      setSent(data);
      form.current?.reset();
    });
  };

  const field = (name: Exclude<keyof SupportMessage, "message">) => ({ name, maxLength: LIMITS[name], onChange: () => errors[name] && setErrors({ ...errors, [name]: undefined }) });

  return (
    <form ref={form} noValidate onSubmit={send} aria-label="Contact support" className="flex flex-col gap-5 rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-5 shadow-sticker sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" required error={errors.name}><Input autoComplete="given-name" {...field("name")} /></Field>
        <Field label="Surname" required error={errors.surname}><Input autoComplete="family-name" {...field("surname")} /></Field>
      </div>
      <Field label="Email" required error={errors.email} hint="We answer to this address."><Input type="email" autoComplete="email" {...field("email")} /></Field>
      <Field label="Message" required error={errors.message} hint="The error text and your framework help us most."><Textarea rows={6} name="message" onChange={({ target }) => setErrors({ ...errors, message: tooLong(target.value, limit) })} /></Field>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Button type="submit" disabled={busy}>{busy ? "Sending…" : direct ? "Send message" : "Write the email"}</Button>
        <p className="m-0 text-sm text-fg-muted">{direct ? "We only use this to answer you." : "Opens your email app with all of this filled in."}</p>
      </div>
      <div role="status">
        {sent ? (
          <div className="flex flex-col items-start gap-3 rounded-[14px] bg-sunken p-4">
            {direct ? <p className="m-0"><b>Thanks, {sent.name.trim()}.</b> Your message is with us. We’ll answer at {sent.email.trim()}.</p> : (
              <>
                <p className="m-0"><b>Press send in your email app.</b> If nothing opened, copy your message and send it to {SUPPORT_EMAIL} yourself.</p>
                <Button type="button" size="sm" variant="paper" onClick={() => copy(sent.message.trim())}>{copied ? "Copied" : "Copy the message"}</Button>
              </>
            )}
          </div>
        ) : null}
      </div>
      <p role="alert" className="m-0 font-semibold text-danger empty:hidden">{error}</p>
    </form>
  );
};
