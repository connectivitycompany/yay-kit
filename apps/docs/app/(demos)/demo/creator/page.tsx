"use client";

import { useEffect, useState } from "react";
import { Badge, BentoCard, Button, Chart, ClientOnly, OnboardingChecklist, Progress, Skeleton, toast } from "@yaykit/ui";
import { earnings, projects, schedule, setup, studio } from "./_lib/data";

const KEY = "mira-studio-setup";

const Studio = () => {
  const [done, setDone] = useState<string[]>(["profile"]);
  const [hidden, setHidden] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const v = JSON.parse(raw) as { done: string[]; hidden: boolean };
        setDone(v.done);
        setHidden(v.hidden);
      }
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ done, hidden }));
    } catch {}
  }, [done, hidden, loaded]);

  const finish = (id: string, label: string) => {
    setDone((d) => [...new Set([...d, id])]);
    toast.success(`Done: ${label}`);
  };
  const total = earnings.reduce((a, e) => a + e.paid, 0);
  const money = (n: number) => new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
  const hour = new Date().getHours();

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="m-0 text-sm font-semibold text-fg-muted">{studio.name}</p>
          <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">{hour < 12 ? "Morning" : hour < 18 ? "Afternoon" : "Evening"}, {studio.owner}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="paper" onClick={() => toast("Quote drafts are coming soon in this demo")}>New quote</Button>
          <Button onClick={() => toast("Project added (demo)")}>+ Project</Button>
        </div>
      </header>

      {!hidden && loaded ? (
        <section aria-labelledby="getting-started-h">
        <h2 id="getting-started-h" className="sr-only">Getting started</h2>
        <OnboardingChecklist
          title="Set up your studio"
          steps={setup.map((s) => ({ ...s, done: done.includes(s.id), action: { label: "Mark as done", onClick: () => finish(s.id, s.title) } }))}
          onDismiss={() => setHidden(true)}
          doneMessage="All set. Time to make things."
        />
        </section>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <BentoCard eyebrow="Paid this year" value={money(total)} caption={`${money(earnings.at(-1)!.paid)} in November, your best month`} colSpan={2}>
          <Chart type="area" title="Paid per month" data={earnings} xKey="month" series={[{ key: "paid", label: "Paid" }]} height={160} valueFormat={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
        </BentoCard>
        <BentoCard tone="accent" eyebrow="Waiting to be paid" value={money(2350)} caption="2 invoices, 1 is late" href="/demo/invoices" />
        <BentoCard eyebrow="Today" title="Your day" rowSpan={2}>
          <ol className="m-0 flex list-none flex-col gap-3 p-0">
            {schedule.map((s) => (
              <li key={s.time} className="flex gap-3">
                <span className="w-12 shrink-0 font-semibold tabular-nums">{s.time}</span>
                <span className="min-w-0"><span className="block font-semibold">{s.what}</span><span className="text-sm text-fg-muted">{s.where}</span></span>
              </li>
            ))}
          </ol>
        </BentoCard>
        <BentoCard eyebrow="Projects" title={`${projects.length} on the go`} colSpan={2}>
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {projects.map((p) => (
              <li key={p.id} className="flex flex-col gap-1.5">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{p.name}</span>
                  <Badge variant={p.tone}>{p.client}</Badge>
                  <span className="ms-auto text-sm text-fg-muted">Due {p.due}</span>
                </span>
                <Progress value={p.progress} aria-label={`${p.name}: ${p.progress}% done`} />
              </li>
            ))}
          </ul>
        </BentoCard>
        <BentoCard tone="sunken" eyebrow="Hours this week" value="26h" caption="Of 32h planned" />
        <BentoCard tone="primary" eyebrow="New leads" value="3" caption="Reply within a day to win more work" href="/demo/crm" />
      </div>
    </main>
  );
};

export default function Page() {
  return <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-5xl rounded-card" />}><Studio /></ClientOnly>;
}
