"use client";

import { Button, Field, Input, PasswordInput, StickerField } from "@yaykit/ui";

export default function SignInSplitBlock() {
  return (
    <section className="grid w-full overflow-hidden rounded-card border-[4px] border-edge bg-surface shadow-sticker-lift md:grid-cols-2">
      <div className="relative hidden min-h-96 bg-primary p-8 text-on-primary md:block">
        <StickerField className="absolute inset-0" count={12} />
        <p className="relative m-0 font-display text-4xl font-extrabold leading-tight tracking-[-0.04em]">Welcome back to the sticker club.</p>
      </div>
      <form className="flex flex-col justify-center gap-4 p-8" onSubmit={(e) => e.preventDefault()}>
        <h2 className="m-0 font-display text-2xl font-extrabold">Sign in</h2>
        <Field label="Email" required><Input type="email" autoComplete="email" /></Field>
        <Field label="Password" required><PasswordInput autoComplete="current-password" /></Field>
        <Button type="submit" size="lg">Sign in</Button>
        <p className="m-0 text-sm text-fg-muted">New here? <a href="#" className="font-semibold underline decoration-primary decoration-2 underline-offset-2">Create an account</a></p>
      </form>
    </section>
  );
}
