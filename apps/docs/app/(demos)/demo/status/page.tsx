"use client";

import { useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Card,
  ClientOnly,
  Field,
  IncidentTimeline,
  Input,
  Skeleton,
  UptimeBars,
  toast,
  uptimePercent,
} from "@yaykit/ui";
import { company, incidents, maintenance, services } from "./_lib/data";

const StatusPage = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const today = services.map((s) => s.days.at(-1)!);
  const allUp = today.every((d) => d.status === "up");
  const avg = (services.reduce((a, s) => a + uptimePercent(s.days), 0) / services.length).toFixed(2);
  const when = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(maintenance.when);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 flex items-center gap-2 font-display text-xl font-extrabold">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-accent text-on-accent">L</span>
          {company} status
        </p>
        <a href="#subscribe" className="text-sm font-semibold underline underline-offset-4">Get updates</a>
      </header>

      <section aria-labelledby="now" className={allUp ? "rounded-card border-2 border-success bg-success/10 p-5" : "rounded-card border-2 border-accent bg-accent/15 p-5"}>
        <h1 id="now" className="m-0 flex items-center gap-3 font-display text-2xl font-extrabold">
          <span aria-hidden="true" className={allUp ? "grid size-9 place-items-center rounded-full bg-success text-on-success" : "grid size-9 place-items-center rounded-full bg-accent text-on-accent"}>{allUp ? "✓" : "!"}</span>
          {allUp ? "Everything is working" : "Some things are slow"}
        </h1>
        <p className="m-0 mt-1 ps-12 text-sm text-fg-muted">{avg}% uptime across {services.length} services in the last 90 days.</p>
      </section>

      <Alert tone="info">
        <AlertTitle>Planned: {maintenance.title}</AlertTitle>
        <AlertDescription>{when}, about {maintenance.minutes} minutes. {maintenance.text}</AlertDescription>
      </Alert>

      <Card className="flex flex-col gap-6 p-5">
        <h2 className="m-0 font-display text-lg font-extrabold">Services</h2>
        {services.map((s) => <UptimeBars key={s.id} name={s.name} days={s.days} />)}
        <p className="m-0 text-xs text-fg-muted">Tip: focus a strip and use ← → to read each day.</p>
      </Card>

      <IncidentTimeline title="Past incidents" incidents={incidents} />

      <Card id="subscribe" className="scroll-mt-6 p-5">
        <h2 className="m-0 font-display text-lg font-extrabold">Get updates</h2>
        {subscribed ? (
          <p role="status" className="m-0 mt-2 text-sm">We'll email {email} when something breaks or is planned.</p>
        ) : (
          <form
            className="mt-3 flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              setSubscribed(true);
              toast.success("Subscribed");
            }}
          >
            <Field label="Email" className="min-w-0 flex-1 basis-60">
              <Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </Field>
            <Button type="submit">Subscribe</Button>
          </form>
        )}
      </Card>
      <p className="m-0 text-center text-xs text-fg-muted">Demo data. {company} is a made-up company.</p>
    </main>
  );
};

export default function Page() {
  return <ClientOnly fallback={<Skeleton className="mx-auto mt-10 h-[80dvh] max-w-3xl rounded-card" />}><StatusPage /></ClientOnly>;
}
