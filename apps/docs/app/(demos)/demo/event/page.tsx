"use client";

import {
  Badge,
  Button,
  Card,
  Countdown,
  FloatingNavbar,
  HoloFoil,
  Reveal,
  RevealGroup,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Timeline,
  TimelineDescription,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
  toast,
} from "@yaykit/ui";
import { days, event, speakers, tickets } from "./_lib/content";

export default function EventPage() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-canvas text-fg">
      <FloatingNavbar>
        <span className="font-display font-extrabold">{event.name}</span>
        <nav aria-label="Main" className="ms-auto flex gap-1">
          <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild><a href="#speakers">Speakers</a></Button>
          <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild><a href="#schedule">Schedule</a></Button>
          <Button size="sm" asChild><a href="#tickets">Tickets</a></Button>
        </nav>
      </FloatingNavbar>
      <main>
        <section className="relative overflow-hidden px-5 pb-16 pt-32 text-center sm:px-8">
          <HoloFoil className="absolute inset-0" />
          <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-5 text-ink">
            <Badge variant="tomato" tilt="left">{event.when} · {event.where}</Badge>
            <h1 className="m-0 font-display text-[clamp(3rem,9vw,6.5rem)] font-extrabold leading-[0.88] tracking-[-0.05em]">{event.name}</h1>
            <p className="m-0 max-w-lg text-xl font-semibold">Two days of talks, workshops and the biggest sticker swap in the world (probably).</p>
            <Countdown to={event.start} />
            <Button size="lg" asChild><a href="#tickets">Get a ticket</a></Button>
          </div>
        </section>

        <section id="speakers" aria-labelledby="speakers-title" className="mx-auto flex max-w-6xl scroll-mt-24 flex-col gap-8 px-5 py-16 sm:px-8">
          <h2 id="speakers-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Speakers</h2>
          <RevealGroup effect="slap" stagger={100} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {speakers.map((s) => (
              <Card key={s.name} className="h-full gap-3">
                <span aria-hidden="true" className={`grid size-20 -rotate-6 place-items-center rounded-full border-[4px] border-[#fff] font-display text-2xl font-extrabold shadow-sticker ${s.tone}`}>{s.name.split(" ").map((w) => w[0]).join("")}</span>
                <h3 className="m-0 font-display text-xl font-extrabold">{s.name}</h3>
                <p className="m-0 text-fg-muted">“{s.talk}”</p>
              </Card>
            ))}
          </RevealGroup>
        </section>

        <section id="schedule" className="scroll-mt-24 bg-sunken py-16">
          <div className="mx-auto flex max-w-3xl flex-col gap-6 px-5 sm:px-8">
            <h2 className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Schedule</h2>
            <Tabs defaultValue="d1" className="gap-6">
              <TabsList aria-label="Days">
                {days.map((d) => <TabsTrigger key={d.id} value={d.id}>{d.label}</TabsTrigger>)}
              </TabsList>
              {days.map((d) => (
                <TabsContent key={d.id} value={d.id}>
                  <Timeline>
                    {d.sessions.map((s, i) => (
                      <TimelineItem key={s.time} tone={(["tomato", "sunny", "mint", "sky"] as const)[i % 4]}>
                        <TimelineTitle>{s.title}</TimelineTitle>
                        <TimelineTime>{s.time}</TimelineTime>
                        {s.who ? <TimelineDescription>{s.who}</TimelineDescription> : null}
                      </TimelineItem>
                    ))}
                  </Timeline>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </section>

        <section id="tickets" aria-labelledby="tickets-title" className="mx-auto flex max-w-6xl scroll-mt-24 flex-col gap-8 px-5 py-16 sm:px-8">
          <Reveal effect="stamp"><h2 id="tickets-title" className="m-0 text-center font-display text-4xl font-extrabold tracking-[-0.04em]">Tickets</h2></Reveal>
          <ul className="m-0 grid list-none gap-5 p-0 md:grid-cols-3">
            {tickets.map((t) => (
              <li key={t.name}>
                <Card tilt={t.popular ? "left" : "none"} className="h-full">
                  <div className="flex items-center justify-between"><h3 className="m-0 font-display text-xl font-extrabold">{t.name}</h3>{t.popular ? <Badge variant="tomato">Best value</Badge> : null}</div>
                  <p className="m-0 font-display text-5xl font-extrabold">{t.price}</p>
                  <ul className="m-0 flex flex-1 list-none flex-col gap-1 p-0 text-sm">{t.features.map((f) => <li key={f}>✓ {f}</li>)}</ul>
                  <Button variant={t.popular ? "solid" : "paper"} onClick={() => toast("Tickets open soon — this is a demo")}>Buy {t.name.toLowerCase()}</Button>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <footer className="border-t-2 border-dashed border-line px-5 py-8 pb-20 text-center text-sm text-fg-muted">{event.name} · {event.where}</footer>
    </div>
  );
}
