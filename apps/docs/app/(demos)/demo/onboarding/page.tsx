"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Field, Input, PasswordInput, PinInput, RadioCard, RadioCardGroup, SegmentedControl, Steps, TagsInput, toast } from "@yaykit/ui";

const BASE = "/demo/onboarding";
const STEPS = [{ title: "Account" }, { title: "Verify" }, { title: "About you" }, { title: "Workspace" }, { title: "Invite" }];
const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").slice(0, 40);

const OnboardingPage = () => {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", password: "", code: "", role: "design", size: "2-10", workspace: "", slug: "", invites: [] as string[] });
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const first = useRef(true);
  // after each step, put the cursor in the first field (the step change is announced below)
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const f = formRef.current?.querySelector<HTMLElement>("input:not([type=hidden]), [role=radio], textarea");
    (f ?? formRef.current?.querySelector<HTMLElement>("h1"))?.focus();
  }, [step]);

  const strength = (() => {
    const p = form.password;
    let s = 0;
    if (p.length >= 12) s++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
    if (/\d/.test(p)) s++;
    if (/[^\w]/.test(p) || p.length >= 16) s++;
    return s;
  })();

  const next = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (step === 0) {
      if (!form.name.trim()) return setError("Add your name.");
      if (!/\S+@\S+\.\S+/.test(form.email)) return setError("That email doesn't look right.");
      if (form.password.length < 12) return setError("Use at least 12 characters for your password.");
    }
    if (step === 1 && form.code.length !== 6) return setError("Enter the 6-digit code from the email.");
    if (step === 3 && (!form.workspace.trim() || !form.slug)) return setError("Name your workspace.");
    if (step === 4) {
      toast.success(`Welcome to ${form.workspace || "your workspace"}! 🎉`);
      router.push(`${BASE}/app?tour=1&ws=${encodeURIComponent(form.workspace || "Lemon Studio")}`);
      return;
    }
    setStep(step + 1);
  };

  const titles = ["Create your account", "Check your email", "Tell us about you", "Name your workspace", "Invite your team"];
  const subs = [
    "Free for small teams. No card needed.",
    `We sent a 6-digit code to ${form.email || "your email"}. (Demo: any 6 digits work.)`,
    "So we can set things up the way you work.",
    "This is where your team's projects live.",
    "Work is better together. You can skip this and invite people later.",
  ];

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-6 px-4 py-10">
      <p className="m-0 flex items-center gap-2 font-display text-lg font-extrabold"><span aria-hidden="true" className="grid size-8 place-items-center rounded-[10px] bg-primary text-on-primary">L</span>Lemon Studio</p>
      <Steps current={step} steps={STEPS} aria-label="Sign-up steps" />
      <form ref={formRef} noValidate onSubmit={next} className="flex flex-col gap-5 rounded-card border-2 border-line bg-surface p-6 sm:p-8">
        <div>
          <h1 tabIndex={-1} className="m-0 font-display text-2xl font-extrabold outline-none">{titles[step]}</h1>
          <p className="m-0 mt-1 text-fg-muted">{subs[step]}</p>
        </div>

        {step === 0 ? (
          <>
            <Field label="Your name"><Input autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Work email"><Input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Password" hint="At least 12 characters. A short sentence is easy to remember.">
              <PasswordInput autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </Field>
            <div aria-live="polite" className="flex items-center gap-2 text-sm">
              <span aria-hidden="true" className="flex flex-1 gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-pill ${i < strength ? (strength >= 3 ? "bg-success" : "bg-[var(--yay-color-warning,var(--yay-color-accent))]") : "bg-sunken"}`} />)}</span>
              <span className="w-24 text-end text-fg-muted">{form.password ? ["Too short", "Weak", "Okay", "Strong", "Very strong"][strength] : ""}</span>
            </div>
          </>
        ) : null}

        {step === 1 ? (
          <div className="flex flex-col gap-3">
            <span id="code-label" className="text-sm font-semibold">6-digit code</span>
            <PinInput aria-labelledby="code-label" length={6} value={form.code} onValueChange={(code) => setForm({ ...form, code })} />
            <button type="button" className="self-start text-sm font-semibold underline underline-offset-4" onClick={() => toast.success("New code sent")}>Send a new code</button>
          </div>
        ) : null}

        {step === 2 ? (
          <>
            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="mb-2 text-sm font-semibold">What do you do?</legend>
              <RadioCardGroup value={form.role} onValueChange={(role) => setForm({ ...form, role })} className="grid gap-2 sm:grid-cols-2">
                <RadioCard value="design" title="Design" description="Brands, products, stickers" />
                <RadioCard value="eng" title="Engineering" description="Code and infrastructure" />
                <RadioCard value="ops" title="Operations" description="Keeping things running" />
                <RadioCard value="other" title="Something else" description="Tell us later" />
              </RadioCardGroup>
            </fieldset>
            <div className="flex flex-col gap-2">
              <span id="size-label" className="text-sm font-semibold">How big is your team?</span>
              <SegmentedControl aria-labelledby="size-label" value={form.size} onValueChange={(size) => setForm({ ...form, size })} options={[{ value: "1", label: "Just me" }, { value: "2-10", label: "2–10" }, { value: "11-50", label: "11–50" }, { value: "50+", label: "50+" }]} />
            </div>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Field label="Workspace name"><Input value={form.workspace} onChange={(e) => setForm({ ...form, workspace: e.target.value, slug: slugTouched ? form.slug : slugify(e.target.value) })} placeholder="Lemon Studio" /></Field>
            <Field label="Web address" hint={form.slug ? `lemon.app/${form.slug}` : "Letters, numbers and dashes."}>
              <Input value={form.slug} onChange={(e) => { setSlugTouched(true); setForm({ ...form, slug: slugify(e.target.value) }); }} />
            </Field>
          </>
        ) : null}

        {step === 4 ? (
          <Field label="Email addresses" hint="Press Enter or comma after each one.">
            <TagsInput value={form.invites} onValueChange={(invites) => setForm({ ...form, invites })} validate={(t) => /\S+@\S+\.\S+/.test(t) || "That isn't an email address"} placeholder="sam@example.com" />
          </Field>
        ) : null}

        <p role="alert" className="m-0 min-h-5 text-sm font-semibold text-danger">{error}</p>
        <p role="status" className="sr-only">{`Step ${step + 1} of ${STEPS.length}: ${titles[step]}`}</p>
        <div className="flex flex-wrap items-center gap-2">
          {step > 0 && step !== 1 ? <Button type="button" variant="ghost" onClick={() => { setError(""); setStep(step - 1); }}>Back</Button> : null}
          <span className="flex-1" />
          {step === 4 ? <Button type="button" variant="ghost" onClick={() => router.push(`${BASE}/app?tour=1&ws=${encodeURIComponent(form.workspace || "Lemon Studio")}`)}>Skip for now</Button> : null}
          <Button type="submit">{step === 4 ? (form.invites.length ? `Send ${form.invites.length} invite${form.invites.length > 1 ? "s" : ""} and finish` : "Finish") : step === 0 ? "Create account" : "Continue"}</Button>
        </div>
      </form>
      {step === 0 ? <p className="m-0 text-center text-sm text-fg-muted">Already have an account? <a href="/demo/dashboard/sign-in" className="font-semibold text-fg underline underline-offset-4">Sign in</a></p> : null}
    </main>
  );
};

export default OnboardingPage;
