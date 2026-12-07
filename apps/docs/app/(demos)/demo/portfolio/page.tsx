import type { Metadata } from "next";
import { Avatar, AvatarFallback, Badge, Button, Sticker, Tag, Timeline, TimelineDescription, TimelineItem, TimelineTime, TimelineTitle } from "@yaykit/ui";
import { ContactForm } from "./_lib/contact";
import { experience, me, skills } from "./_lib/content";
import { Work } from "./_lib/work";

export const metadata: Metadata = { title: { absolute: `${me.name} — ${me.role}` }, description: me.intro };

const nav = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export default function Portfolio() {
  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <header className="sticky top-0 z-30 border-b-2 border-dashed border-line bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <a href="#top" className="font-display text-lg font-extrabold">{me.name}</a>
          <nav aria-label="Main" className="flex gap-1">
            {nav.map((n) => (
              <Button key={n.href} variant="ghost" size="sm" asChild><a href={n.href}>{n.label}</a></Button>
            ))}
          </nav>
        </div>
      </header>
      <main id="top">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr] md:py-24">
          <div className="flex flex-col items-start gap-5">
            <Badge variant="mint" tilt="left">Open for projects · Jan 2027</Badge>
            <h1 className="m-0 font-display text-[clamp(2.75rem,7vw,5.25rem)] font-extrabold leading-[0.9] tracking-[-0.05em] text-balance">
              Hi, I&apos;m {me.name.split(" ")[0]}. I draw small happy things.
            </h1>
            <p className="m-0 max-w-[48ch] text-lg leading-relaxed text-fg-muted">{me.intro}</p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild><a href="#contact">Work with me</a></Button>
              <Button size="lg" variant="paper" asChild><a href="#work">See my work</a></Button>
            </div>
          </div>
          <div aria-hidden="true" className="relative mx-auto grid size-72 place-items-center">
            <Sticker shape="circle" peel className="grid size-60 place-items-center bg-accent">
              <Avatar className="size-44 border-[6px] text-6xl"><AvatarFallback tone="tomato">{me.initials}</AvatarFallback></Avatar>
            </Sticker>
            <Sticker shape="pill" tilt="right" className="absolute -bottom-2 -right-4 bg-success px-4 py-2 font-display font-extrabold text-on-success">hey there!</Sticker>
          </div>
        </section>

        <section id="work" aria-labelledby="work-title" className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-8 px-5 py-12 sm:px-8">
          <h2 id="work-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Selected work</h2>
          <Work />
        </section>

        <section id="about" aria-labelledby="about-title" className="scroll-mt-20 bg-sunken py-16">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-2">
            <div className="flex flex-col gap-4">
              <h2 id="about-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">About</h2>
              <p className="m-0 text-lg leading-relaxed">I&apos;ve spent seven years turning brands into characters people want to stick on things. I work in small batches, sketch on paper first and always send a proof.</p>
              <p className="m-0 text-fg-muted">{me.location}</p>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Skills">
                {skills.map((s) => <li key={s}><Tag>{s}</Tag></li>)}
              </ul>
            </div>
            <Timeline>
              {experience.map((e) => (
                <TimelineItem key={e.title} tone={e.tone}>
                  <TimelineTitle>{e.title} · {e.place}</TimelineTitle>
                  <TimelineTime>{e.when}</TimelineTime>
                  <TimelineDescription>{e.note}</TimelineDescription>
                </TimelineItem>
              ))}
            </Timeline>
          </div>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="mx-auto grid max-w-6xl scroll-mt-20 gap-10 px-5 py-16 pb-24 sm:px-8 md:grid-cols-[1fr_1.3fr]">
          <div className="flex flex-col gap-3">
            <h2 id="contact-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Let&apos;s make something</h2>
            <p className="m-0 text-lg text-fg-muted">Tell me about your project. Or email <a href={`mailto:${me.email}`} className="font-semibold text-fg underline decoration-primary decoration-2 underline-offset-2">{me.email}</a>.</p>
          </div>
          <ContactForm />
        </section>
      </main>
    </div>
  );
}
