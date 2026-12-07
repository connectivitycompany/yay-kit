"use client";

import { Avatar, AvatarFallback, Badge, Card, Sparkline } from "@yaykit/ui";

const vitals = [
  { label: "Heart rate", value: "64", unit: "bpm", trend: [72, 70, 69, 67, 66, 65, 64] },
  { label: "Blood pressure", value: "118/76", unit: "mmHg", trend: [128, 126, 124, 121, 120, 119, 118] },
  { label: "Weight", value: "78.4", unit: "kg", trend: [81, 80.6, 80, 79.5, 79, 78.8, 78.4] },
];

/** Sample data only — real patient data needs consent and access control. */
export default function PatientHeaderBlock() {
  return (
    <div className="flex w-full flex-col gap-4">
      <Card className="flex-row flex-wrap items-center gap-5 p-6">
        <Avatar size="lg"><AvatarFallback tone="sunny">KP</AvatarFallback></Avatar>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 font-display text-2xl font-extrabold tracking-[-0.02em]">Karen Petrosyan</h3>
          <p className="m-0 mt-1 text-fg-muted">38 years · blood A+ · ID CC-20417</p>
        </div>
        <div className="flex flex-wrap gap-1.5" aria-label="Allergies" role="group">
          <Badge variant="tomato">⚠ Penicillin</Badge>
          <Badge variant="tomato">⚠ Peanuts</Badge>
        </div>
      </Card>
      <div className="grid gap-4 sm:grid-cols-3">
        {vitals.map((v) => (
          <Card key={v.label} className="gap-1 p-4">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">{v.label}</span>
            <span className="flex items-end justify-between gap-2">
              <span className="font-display text-2xl font-extrabold tabular-nums">{v.value} <span className="text-xs font-semibold text-fg-muted">{v.unit}</span></span>
              <Sparkline values={v.trend} label={v.label} width={72} locale="en-US" />
            </span>
          </Card>
        ))}
      </div>
    </div>
  );
}
