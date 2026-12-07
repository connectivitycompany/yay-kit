import type { Metadata } from "next";
import Link from "next/link";
import { Avatar, AvatarFallback, Badge, Button, Card, Reveal, RevealGroup, WeekSchedule } from "@yaykit/ui";
import { BASE, classes, plans, studio, team, week } from "./_lib/content";

export const metadata: Metadata = { title: { absolute: `${studio.name} — ${studio.tagline}` }, description: `${studio.name}: reformer, mat and stretch classes. ${studio.address}.` };

export default function StudioHome() {
  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <span className="font-display text-xl font-extrabold">{studio.name}</span>
        <nav aria-label="Main" className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild><a href="#classes">Classes</a></Button>
          <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild><a href="#prices">Prices</a></Button>
          <Button size="sm" asChild><Link href={`${BASE}/book`}>Book a class</Link></Button>
        </nav>
      </header>
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.2fr_1fr]">
          <div className="flex flex-col items-start gap-5">
            <Badge variant="mint" tilt="left">First class free</Badge>
            <h1 className="m-0 font-display text-[clamp(2.75rem,7vw,5rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">{studio.tagline}</h1>
            <p className="m-0 max-w-[44ch] text-lg text-fg-muted">Small classes (max 8), real teachers who know your name, and a reformer that's always clean.</p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild><Link href={`${BASE}/book`}>Book your free class</Link></Button>
              <Button size="lg" variant="paper" asChild><a href="#schedule">See the schedule</a></Button>
            </div>
          </div>
          <div aria-hidden="true" className="relative grid h-80 place-items-center">
            <span className="absolute left-6 top-4 size-36 -rotate-6 rounded-[40%] border-[6px] border-[#fff] bg-success shadow-sticker-lift" />
            <span className="absolute bottom-4 right-4 size-44 rotate-6 rounded-full border-[6px] border-[#fff] bg-primary shadow-sticker-lift" />
            <span className="relative rounded-pill border-[5px] border-[#fff] bg-accent px-6 py-3 font-display text-2xl font-extrabold text-on-accent shadow-sticker-lift">breathe in</span>
          </div>
        </section>

        <section id="classes" className="mx-auto flex max-w-6xl scroll-mt-6 flex-col gap-8 px-5 py-14 sm:px-8">
          <h2 className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Classes</h2>
          <RevealGroup effect="rise" stagger={100} className="grid gap-5 md:grid-cols-3">
            {classes.map((c) => (
              <Card key={c.name} className="h-full gap-3">
                <span className={`self-start rounded-pill px-3 py-1 font-display text-sm font-extrabold ${c.tone}`}>{c.length}</span>
                <h3 className="m-0 font-display text-2xl font-extrabold">{c.name}</h3>
                <p className="m-0 text-fg-muted">{c.blurb}</p>
                <p className="m-0 mt-auto text-sm font-semibold">{c.level}</p>
              </Card>
            ))}
          </RevealGroup>
        </section>

        <section id="schedule" className="scroll-mt-6 bg-sunken py-14">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">This week</h2>
              <Button asChild><Link href={`${BASE}/book`}>Book a spot</Link></Button>
            </div>
            <WeekSchedule label="This week's classes" start={new Date(2026, 10, 30)} days={6} events={week} hours={[7, 21]} locale="en-GB" />
          </div>
        </section>

        <section id="prices" className="mx-auto flex max-w-6xl scroll-mt-6 flex-col gap-8 px-5 py-14 sm:px-8">
          <h2 className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Prices</h2>
          <ul className="m-0 grid list-none gap-5 p-0 md:grid-cols-3">
            {plans.map((p) => (
              <li key={p.name}>
                <Card tilt={p.popular ? "left" : "none"} className="h-full">
                  <div className="flex items-center justify-between"><h3 className="m-0 font-display text-xl font-extrabold">{p.name}</h3>{p.popular ? <Badge variant="tomato">Popular</Badge> : null}</div>
                  <p className="m-0"><span className="font-display text-4xl font-extrabold">{p.price}</span> <span className="text-sm text-fg-muted">{p.per}</span></p>
                  <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">{p.features.map((f) => <li key={f}>✓ {f}</li>)}</ul>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-2">
          <Reveal effect="peel">
            <h2 className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Your teachers</h2>
            <ul className="m-0 mt-6 flex list-none flex-col gap-4 p-0">
              {team.map((t) => (
                <li key={t.name} className="flex items-center gap-3">
                  <Avatar size="lg"><AvatarFallback tone={t.tone}>{t.name[0]}</AvatarFallback></Avatar>
                  <span><span className="block font-display text-lg font-extrabold">{t.name}</span><span className="text-sm text-fg-muted">{t.role}</span></span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Card className="h-fit gap-2">
            <h2 className="m-0 font-display text-2xl font-extrabold">Find us</h2>
            <p className="m-0">{studio.address}</p>
            <p className="m-0 text-fg-muted">{studio.hours}</p>
            <p className="m-0"><a href={`tel:${studio.phone.replace(/\s/g, "")}`} className="font-semibold underline decoration-primary decoration-2 underline-offset-2">{studio.phone}</a></p>
          </Card>
        </section>
      </main>
      <footer className="border-t-2 border-dashed border-line px-5 py-8 pb-20 text-center text-sm text-fg-muted">© 2026 {studio.name}</footer>
    </div>
  );
}
