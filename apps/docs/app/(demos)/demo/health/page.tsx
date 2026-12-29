"use client";

import { useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Chart,
  Markdown,
  MorphIcon,
  Sparkline,
  Tag,
  Timeline,
  TimelineDescription,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@yaykit/ui";
import { bloodPressure, medicines, notes, patient, visits, vitals } from "./_lib/data";

const day = (iso: string) => new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

const Patient = () => {
  const [taken, setTaken] = useState<Record<string, boolean>>({ m2: true });
  return (
    <>
      <Card className="flex-row flex-wrap items-center gap-5 p-6">
        <Avatar size="lg"><AvatarFallback tone="sunny">{patient.initials}</AvatarFallback></Avatar>
        <div className="min-w-0 flex-1">
          <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">{patient.name}</h1>
          <p className="m-0 mt-1 text-fg-muted">
            {patient.age} years · blood {patient.blood} · ID {patient.id} · with {patient.doctor}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">Allergies</span>
          <div className="flex flex-wrap gap-1.5">
            {patient.allergies.map((a) => (
              <Badge key={a} variant="tomato">⚠ {a}</Badge>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {vitals.map((v) => (
          <Card key={v.label} className="gap-2 p-5">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">{v.label}</span>
            <span className="flex items-end justify-between gap-2">
              <span className="font-display text-3xl font-extrabold tabular-nums">
                {v.value} <span className="text-sm font-semibold text-fg-muted">{v.unit}</span>
              </span>
              <Sparkline values={v.trend} label={v.label} locale="en-US" />
            </span>
            <span className="text-sm text-fg-muted">{v.note}</span>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <Chart type="line" title="Blood pressure" description="Monthly average, mmHg" data={bloodPressure} xKey="month" series={[{ key: "systolic", label: "Top (systolic)" }, { key: "diastolic", label: "Bottom (diastolic)" }]} height={240} locale="en-US" />
        </Card>
        <Card className="p-5">
          <CardHeader>
            <CardTitle as="h2">Medicines today</CardTitle>
            <CardDescription>Tap to mark as taken</CardDescription>
          </CardHeader>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {medicines.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  aria-pressed={Boolean(taken[m.id])}
                  onClick={() => setTaken((t) => ({ ...t, [m.id]: !t[m.id] }))}
                  className="flex w-full items-center gap-3 rounded-[14px] border-2 border-line bg-surface p-3 text-start outline-none hover:bg-sunken aria-pressed:border-success aria-pressed:bg-success/15 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus transition-colors"
                >
                  <MorphIcon icon="check" active={Boolean(taken[m.id])} className="size-7 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{m.name}</span>
                    <span className="text-sm text-fg-muted">{m.dose} · {m.time}</span>
                  </span>
                  <span className="text-sm font-bold">{taken[m.id] ? "Taken" : "Not yet"}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <CardHeader><CardTitle as="h2">Visits</CardTitle></CardHeader>
          <Timeline>
            {visits.map((v) => (
              <TimelineItem key={v.date} tone={v.tone}>
                <TimelineTitle>{v.title} · {v.who}</TimelineTitle>
                <TimelineTime dateTime={v.date}>{day(v.date)}</TimelineTime>
                <TimelineDescription>{v.note}</TimelineDescription>
              </TimelineItem>
            ))}
          </Timeline>
        </Card>
        <Card className="p-5">
          <CardHeader>
            <CardTitle as="h2">Care notes</CardTitle>
            <CardDescription>
              Conditions: {patient.conditions.map((c) => <Tag key={c} size="sm" className="ms-1">{c}</Tag>)}
            </CardDescription>
          </CardHeader>
          <Markdown className="text-base">{notes}</Markdown>
        </Card>
      </div>
    </>
  );
};

export default Patient;
