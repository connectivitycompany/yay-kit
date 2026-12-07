"use client";

import {
  BentoGrid,
  BentoTile,
  Button,
  Field,
  FloatingNavbar,
  ImageAccordion,
  Input,
  LogoCloud,
  Magnetic,
  ScrollMorph,
  SlapText,
  StickerField,
  Textarea,
  WordSwap,
  toast,
} from "@yaykit/ui";
import { agency, art, process, services, work } from "./_lib/content";

export default function AgencyPage() {
  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <FloatingNavbar>
        <span className="font-display font-extrabold">{agency.name}</span>
        <nav aria-label="Main" className="ms-auto flex gap-1">
          <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild><a href="#work">Work</a></Button>
          <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild><a href="#process">Process</a></Button>
          <Button size="sm" asChild><a href="#contact">Say hi</a></Button>
        </nav>
      </FloatingNavbar>
      <main>
        <section className="relative overflow-hidden px-5 pb-20 pt-36 sm:px-8">
          <StickerField className="absolute inset-0" count={16} />
          <div className="relative mx-auto max-w-5xl">
            <SlapText as="h1" className="m-0 font-display text-[clamp(3rem,9vw,7rem)] font-extrabold leading-[0.88] tracking-[-0.05em]">{agency.tagline}</SlapText>
            <p className="m-0 mt-6 max-w-xl text-xl text-fg-muted">
              A tiny studio for brands that want to be <WordSwap className="font-bold text-primary" words={["loved", "kept", "shared", "stuck"]} />.
            </p>
            <Magnetic className="mt-8"><Button size="lg" asChild><a href="#contact">Start a project</a></Button></Magnetic>
          </div>
        </section>

        <section aria-label="Clients" className="border-y-2 border-dashed border-line py-8">
          <LogoCloud variant="marquee" title="Brands we've stickered" logos={["Paper Cat Café", "Holo Records", "Fern & Co", "Sunny Skates", "Night Owl", "Pixel Bakery"].map((name) => ({ name }))} />
        </section>

        <section aria-labelledby="services-title" className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-20 sm:px-8">
          <h2 id="services-title" className="m-0 font-display text-5xl font-extrabold tracking-[-0.04em]">What we do</h2>
          <BentoGrid>
            {services.map((s) => (
              <BentoTile key={s.title} size={s.size} tone={s.tone}>
                <h3 className="m-0 font-display text-2xl font-extrabold">{s.title}</h3>
                <p className="m-0 mt-auto">{s.body}</p>
              </BentoTile>
            ))}
          </BentoGrid>
        </section>

        <section id="work" aria-labelledby="work-title" className="mx-auto flex max-w-6xl scroll-mt-24 flex-col gap-8 px-5 py-10 sm:px-8">
          <h2 id="work-title" className="m-0 font-display text-5xl font-extrabold tracking-[-0.04em]">Selected work</h2>
          <ImageAccordion
            className="h-[26rem]"
            label="Case studies"
            items={work.map((w) => ({
              title: w.title,
              body: w.body,
              // eslint-disable-next-line @next/next/no-img-element
              media: <img src={art(w.bg, w.fg, w.mark)} alt="" />,
            }))}
          />
        </section>

        <section id="process" aria-label="Our process" className="scroll-mt-24">
          <ScrollMorph stages={process} />
        </section>

        <section id="contact" aria-labelledby="contact-title" className="mx-auto grid max-w-6xl scroll-mt-24 gap-10 px-5 py-20 sm:px-8 md:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 id="contact-title" className="m-0 font-display text-5xl font-extrabold tracking-[-0.04em]">Let&apos;s make your brand sticky.</h2>
            <p className="m-0 mt-4 text-lg text-fg-muted">We take four projects a quarter. Tell us about yours.</p>
          </div>
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("Thanks! We'll reply within two days.");
              e.currentTarget.reset();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" required><Input autoComplete="name" required /></Field>
              <Field label="Email" required><Input type="email" autoComplete="email" required /></Field>
            </div>
            <Field label="Tell us about the project" required><Textarea rows={4} required /></Field>
            <Button type="submit" size="lg" className="self-start">Send</Button>
          </form>
        </section>
      </main>
      <footer className="border-t-2 border-dashed border-line px-5 py-8 pb-20 text-center text-sm text-fg-muted">© 2026 {agency.name}</footer>
    </div>
  );
}
