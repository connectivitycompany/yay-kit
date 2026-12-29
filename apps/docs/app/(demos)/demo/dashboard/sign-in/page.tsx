"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Checkbox, Field, Input, PasswordInput } from "@yaykit/ui";
import { BASE, appName } from "../_lib/config";

const SignInPage = () => {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <main className="grid min-h-dvh place-items-center bg-sunken px-5 py-12">
      <div className="w-full max-w-md -rotate-[0.5deg] rounded-card border-4 border-edge bg-surface p-8 shadow-sticker-lift">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <span aria-hidden="true" className="grid size-12 -rotate-6 place-items-center rounded-[14px] border-[3px] border-edge bg-primary font-display text-xl font-extrabold text-on-primary shadow-sticker">S</span>
          <h1 className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">Sign in to {appName}</h1>
          <p className="m-0 text-sm text-fg-muted">Demo: any email and password will do.</p>
        </div>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setBusy(true);
            // replace with your auth call
            setTimeout(() => router.push(BASE), 600);
          }}
        >
          <Field label="Email" required><Input type="email" autoComplete="email" defaultValue="ana@example.com" /></Field>
          <Field label="Password" required><PasswordInput autoComplete="current-password" defaultValue="stickers" /></Field>
          <label className="flex items-center gap-2 text-sm"><Checkbox defaultChecked /> Keep me signed in</label>
          <Button type="submit" size="lg" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
        </form>
      </div>
    </main>
  );
};

export default SignInPage;
