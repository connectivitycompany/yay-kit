"use client";

import { useState } from "react";
import { ConfettiButton, Input } from "@yaykit/ui";

export default function CtaNewsletterBlock() {
  const [done, setDone] = useState(false);
  return (
    <section aria-labelledby="cn-title" className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-card border-2 border-dashed border-line p-8 text-center">
      <h2 id="cn-title" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">One sticker letter a month</h2>
      <p className="m-0 text-fg-muted">New packs, behind-the-scenes, and a free printable. No spam.</p>
      {done ? (
        <p role="status" className="m-0 rounded-pill bg-success px-4 py-2 font-display font-extrabold text-on-success">You&apos;re in — yay!</p>
      ) : (
        <form className="flex w-full gap-2" onSubmit={(e) => (e.preventDefault(), setDone(true))}>
          <label htmlFor="cn-email" className="sr-only">Email</label>
          <Input id="cn-email" type="email" required placeholder="you@example.com" autoComplete="email" />
          <ConfettiButton type="submit">Subscribe</ConfettiButton>
        </form>
      )}
    </section>
  );
}
