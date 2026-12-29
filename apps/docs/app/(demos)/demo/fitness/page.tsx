"use client";

import { useState } from "react";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTrigger,
  Button,
  Card,
  CardHeader,
  CardTitle,
  Chart,
  ClientOnly,
  Field,
  NativeSelect,
  NutritionBars,
  RadialRings,
  Skeleton,
  Slider,
  SleepChart,
  toast,
} from "@yaykit/ui";
import { food, goals, lastNight, today, weekSteps, workouts as seedWorkouts, type Workout } from "./_lib/data";

const KINDS = [["🏃", "Run"], ["🚴", "Cycling"], ["🧘", "Yoga"], ["🏊", "Swim"], ["💪", "Strength"], ["🚶", "Walk"]] as const;

const Pulse = () => {
  const [workouts, setWorkouts] = useState<Workout[]>(seedWorkouts);
  const [kind, setKind] = useState("Run");
  const [minutes, setMinutes] = useState(30);
  const [sheet, setSheet] = useState(false);
  const [sleep] = useState(lastNight);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="m-0 text-sm font-semibold text-fg-muted">{new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date())}</p>
          <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">{greet}, Amy</h1>
        </div>
        <BottomSheet open={sheet} onOpenChange={setSheet}>
          <BottomSheetTrigger asChild><Button>+ Log a workout</Button></BottomSheetTrigger>
          <BottomSheetContent title="Log a workout" snapPoints={[0.6, 0.9]}>
            <form
              className="flex flex-col gap-5"
              onSubmit={(e) => {
                e.preventDefault();
                const k = KINDS.find(([, n]) => n === kind)!;
                setWorkouts((w) => [{ id: `w${Date.now()}`, kind: k[1], emoji: k[0], minutes, kcal: Math.round(minutes * 8.5), when: "Just now" }, ...w]);
                setSheet(false);
                toast.success(`${k[1]} logged: ${minutes} min`);
              }}
            >
              <Field label="What did you do?">
                <NativeSelect value={kind} onChange={(e) => setKind(e.target.value)}>
                  {KINDS.map(([e, n]) => <option key={n} value={n}>{e} {n}</option>)}
                </NativeSelect>
              </Field>
              <div className="flex flex-col gap-2">
                <span className="flex justify-between text-sm font-semibold"><span>How long</span><span className="tabular-nums">{minutes} min</span></span>
                <Slider aria-label="Minutes" min={5} max={180} step={5} value={[minutes]} onValueChange={(v) => setMinutes(v[0] ?? 30)} getValueText={(v) => `${v} minutes`} />
              </div>
              <Button type="submit" size="lg">Save workout</Button>
            </form>
          </BottomSheetContent>
        </BottomSheet>
      </header>

      <div className="grid gap-5 md:grid-cols-[1fr_1.2fr]">
        <Card className="p-5">
          <RadialRings
            title="Today's rings"
            rings={[
              { label: "Move (kcal)", value: today.move, max: goals.move },
              { label: "Exercise (min)", value: today.exercise, max: goals.exercise },
              { label: "Stand (hours)", value: today.stand, max: goals.stand },
            ]}
          />
        </Card>
        <Card className="p-5">
          <Chart type="bar" title="Steps this week" description={`${today.steps.toLocaleString()} today · goal 8,000`} data={weekSteps} xKey="day" series={[{ key: "steps", label: "Steps" }]} height={220} />
        </Card>
      </div>

      <Card className="p-5"><SleepChart title="Last night" segments={sleep} /></Card>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="p-5"><h2 className="sr-only">Food</h2><NutritionBars title="Food today" items={food} /></Card>
        <Card className="p-5">
          <CardHeader><CardTitle as="h2">Workouts</CardTitle></CardHeader>
          <ul className="m-0 flex list-none flex-col p-0">
            {workouts.map((w) => (
              <li key={w.id} className="flex items-center gap-3 border-b-2 border-dashed border-line py-3 last:border-0">
                <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-sunken text-xl">{w.emoji}</span>
                <span className="min-w-0 flex-1"><span className="block font-semibold">{w.kind}</span><span className="text-sm text-fg-muted">{w.when}</span></span>
                <span className="text-end text-sm tabular-nums"><span className="block font-semibold">{w.minutes} min</span><span className="text-fg-muted">{w.kcal} kcal</span></span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <p className="m-0 text-xs text-fg-muted">Sample data for the demo. Pulse doesn't give medical advice.</p>
    </main>
  );
};

const FitnessPage = () => <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-3xl rounded-card" />}><Pulse /></ClientOnly>;

export default FitnessPage;
