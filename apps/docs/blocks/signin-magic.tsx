"use client";

import { useState } from "react";
import { Button, Field, Input, LabelText } from "@yaykit/ui";

export default function SignInMagicBlock() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <section className="mx-auto flex w-full max-w-sm flex-col items-center gap-5 rounded-card border-[4px] border-edge bg-surface p-8 text-center shadow-sticker-lift">
      <LabelText tone="tomato">NO PASSWORDS</LabelText>
      {sent ? (
        <div role="status" className="flex flex-col gap-2">
          <h2 className="m-0 font-display text-2xl font-extrabold">Check your inbox ✉️</h2>
          <p className="m-0 text-fg-muted">We sent a sign-in link to <strong>{sent}</strong>. It works for 15 minutes.</p>
          <Button variant="ghost" onClick={() => setSent(null)}>Use a different email</Button>
        </div>
      ) : (
        <form
          className="flex w-full flex-col gap-4 text-start"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(String(new FormData(e.currentTarget).get("email")));
          }}
        >
          <h2 className="m-0 text-center font-display text-2xl font-extrabold">Sign in with a link</h2>
          <Field label="Email" required><Input name="email" type="email" autoComplete="email" required /></Field>
          <Button type="submit" size="lg">Email me a link</Button>
        </form>
      )}
    </section>
  );
}
