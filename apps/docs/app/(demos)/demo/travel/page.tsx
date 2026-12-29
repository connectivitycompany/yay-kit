"use client";

import { useEffect, useState } from "react";
import {
  BoardingPass,
  Card,
  ClientOnly,
  Skeleton,
  Countdown,
  Gauge,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Timeline,
  WeatherCard,
  TimelineDescription,
  TimelineItem,
  TimelineTitle,
  type WeatherDay,
} from "@yaykit/ui";
import { days, packing, passes, trip } from "./_lib/trip";

const KEY = "wander-packing";

const Trip = () => {
  const [packed, setPacked] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      setPacked(JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]);
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(packed));
    } catch {}
  }, [packed, loaded]);
  const money = (n: number) => new Intl.NumberFormat(undefined, { style: "currency", currency: trip.budget.currency, maximumFractionDigits: 0 }).format(n);

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-1">
        <p className="m-0 flex items-center gap-2 text-sm font-semibold text-fg-muted"><span aria-hidden="true">🧭</span>Wander</p>
        <h1 className="m-0 font-display text-4xl font-extrabold tracking-[-0.03em]">{trip.name}</h1>
        <p className="m-0 text-fg-muted">{trip.dates} · {trip.traveller}</p>
      </header>

      <Tabs defaultValue="plan">
        <TabsList aria-label="Trip">
          <TabsTrigger value="plan">Plan</TabsTrigger>
          <TabsTrigger value="tickets">Tickets</TabsTrigger>
          <TabsTrigger value="pack">Packing</TabsTrigger>
        </TabsList>

        <TabsContent value="plan" className="flex flex-col gap-5 pt-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Card className="flex flex-col gap-2 p-5">
              <h2 className="m-0 font-display text-lg font-extrabold">Leaving in</h2>
              <Countdown to={new Date(Date.now() + 12 * 86_400_000 + 5 * 3_600_000)} label="Time until the flight" />
            </Card>
            <Card className="p-5">
              <Gauge value={Math.round((trip.budget.spent / trip.budget.planned) * 100)} max={100} title="Budget used" description={`${money(trip.budget.spent)} of ${money(trip.budget.planned)}`} lowIsGood valueFormat={{ style: "unit", unit: "percent" }} />
            </Card>
          </div>
          <WeatherCard
            place="Tbilisi"
            now={{ temp: 9, kind: "partly", feelsLike: 6, wind: 14, humidity: 61 }}
            days={([
              { kind: "partly", high: 10, low: 2 },
              { kind: "rain", high: 8, low: 3, rain: 70 },
              { kind: "sun", high: 12, low: 1 },
              { kind: "cloud", high: 9, low: 2, rain: 20 },
            ] as Omit<WeatherDay, "date">[]).map((d, i) => ({ ...d, date: new Date(Date.now() + (i + 1) * 86_400_000) }))}
          />
          {days.map((d) => (
            <section key={d.day} aria-labelledby={`d-${d.day}`} className="flex flex-col gap-3">
              <h2 id={`d-${d.day}`} className="m-0 font-display text-xl font-extrabold">{d.day} <span className="text-fg-muted">· {d.title}</span></h2>
              <Card className="p-5">
                <Timeline>
                  {d.items.map(([time, icon, what]) => (
                    <TimelineItem key={time + what} icon={icon} tone="sunny">
                      <TimelineTitle className="m-0">{time}</TimelineTitle>
                      <TimelineDescription>{what}</TimelineDescription>
                    </TimelineItem>
                  ))}
                </Timeline>
              </Card>
            </section>
          ))}
        </TabsContent>

        <TabsContent value="tickets" className="flex flex-col items-center gap-5 pt-5">
          {passes.map((p) => (
            <BoardingPass key={p.id} kind={p.kind} carrier={p.carrier} from={p.from} to={p.to} passenger={trip.traveller} date={p.date} details={p.details} code={p.code} status={p.status} />
          ))}
        </TabsContent>

        <TabsContent value="pack" className="pt-5">
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="m-0 font-display text-lg font-extrabold">Packing list <span className="text-fg-muted">({packed.length} of {packing.length})</span></h2>
            <ul className="m-0 flex list-none flex-col p-0">
              {packing.map((item) => {
                const on = packed.includes(item);
                return (
                  <li key={item} className="border-b-2 border-dashed border-line last:border-0">
                    <label className="flex cursor-pointer items-center gap-3 py-2.5">
                      <input type="checkbox" checked={on} onChange={() => setPacked((p) => (on ? p.filter((x) => x !== item) : [...p, item]))} className="size-4 accent-[var(--yay-color-success)]" />
                      <span className={on ? "text-fg-muted line-through" : ""}>{item}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
};

const TravelPage = () => <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-4xl rounded-card" />}><Trip /></ClientOnly>;

export default TravelPage;
