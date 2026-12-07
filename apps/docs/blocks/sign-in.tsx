"use client";

import { useState } from "react";
import { Button, Checkbox, Field, Input, PasswordInput, Separator, Tabs, TabsContent, TabsList, TabsTrigger, toast } from "@yaykit/ui";

export default function SignInBlock() {
  const [busy, setBusy] = useState(false);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      toast.success("Welcome back! 🎉");
    }, 900);
  }
  return (
    <div className="mx-auto w-full max-w-md -rotate-[0.5deg] rounded-card border-4 border-edge bg-surface p-7 shadow-sticker-lift">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <span className="grid size-12 -rotate-6 place-items-center rounded-[14px] border-[3px] border-edge bg-accent font-display text-xl font-extrabold text-on-accent shadow-sticker">Y</span>
        <h2 className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">Hey again!</h2>
        <p className="m-0 text-sm text-fg-muted">Sign in to see your sticker orders.</p>
      </div>
      <Tabs defaultValue="sign-in" className="gap-5">
        <TabsList aria-label="Account" className="w-full">
          <TabsTrigger value="sign-in" className="flex-1">Sign in</TabsTrigger>
          <TabsTrigger value="sign-up" className="flex-1">Create account</TabsTrigger>
        </TabsList>
        <TabsContent value="sign-in">
          <form onSubmit={submit} className="flex flex-col gap-4">
            <Field label="Email" required>
              <Input type="email" autoComplete="email" placeholder="you@example.com" />
            </Field>
            <Field label="Password" required>
              <PasswordInput autoComplete="current-password" />
            </Field>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2">
                <Checkbox defaultChecked /> Keep me signed in
              </label>
              <a href="#" className="font-semibold underline decoration-primary decoration-2 underline-offset-2">Forgot it?</a>
            </div>
            <Button type="submit" size="lg" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
          </form>
        </TabsContent>
        <TabsContent value="sign-up">
          <form onSubmit={submit} className="flex flex-col gap-4">
            <Field label="Name" required>
              <Input autoComplete="name" />
            </Field>
            <Field label="Email" required>
              <Input type="email" autoComplete="email" />
            </Field>
            <Field label="Password" hint="At least 8 characters." required>
              <PasswordInput autoComplete="new-password" />
            </Field>
            <Button type="submit" size="lg" variant="sunny" disabled={busy}>{busy ? "Creating…" : "Create account"}</Button>
          </form>
        </TabsContent>
      </Tabs>
      <div className="my-5 flex items-center gap-3 text-xs text-fg-muted">
        <Separator className="flex-1" /> or <Separator className="flex-1" />
      </div>
      <Button variant="paper" className="w-full" onClick={() => toast("Opening Google…")}>Continue with Google</Button>
    </div>
  );
}
