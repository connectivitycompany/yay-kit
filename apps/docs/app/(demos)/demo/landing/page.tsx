import type { Metadata } from "next";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Avatar,
  AvatarFallback,
  AvatarGroup,
  Badge,
  Button,
  Card,
  Marquee,
  Sticker,
} from "@yaykit/ui";
import { brand, faqs, features, logos, steps, testimonials } from "./_lib/content";
import { Header } from "./_lib/header";
import { Pricing } from "./_lib/pricing";

export const metadata: Metadata = {
  title: { absolute: `${brand.name} — stickers people keep` },
  description: "Upload your art, pick a finish and get die-cut stickers at your door in 3 days.",
};

function SectionTitle({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
      <Badge variant="sunny" tilt="left">{kicker}</Badge>
      <h2 className="m-0 font-display text-[clamp(2rem,4.5vw,3.25rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-balance">{title}</h2>
      {children ? <p className="m-0 text-lg text-fg-muted text-pretty">{children}</p> : null}
    </div>
  );
}

export default function LandingPage() {
  return (
    <div id="top" className="min-h-dvh bg-canvas text-fg">
      <Header />
      <main>
        {/* hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 sm:px-8 md:grid-cols-[1.1fr_1fr] md:pt-20">
          <div className="flex flex-col items-start gap-6">
            <Badge variant="tomato" tilt="left">New · Holo week</Badge>
            <h1 className="m-0 font-display text-[clamp(2.75rem,7vw,5rem)] font-extrabold leading-[0.9] tracking-[-0.05em] text-balance">
              Print stickers people actually keep.
            </h1>
            <p className="m-0 max-w-[46ch] text-lg leading-relaxed text-fg-muted text-pretty">
              Upload your art, pick a finish, and we die-cut every sticker with a thick white edge. At your door in 3 days.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg">Start a pack</Button>
              <Button size="lg" variant="paper" asChild>
                <a href="#how">How it works</a>
              </Button>
            </div>
            <div className="flex items-center gap-3 text-sm text-fg-muted">
              <AvatarGroup>
                <Avatar size="sm"><AvatarFallback tone="tomato">MK</AvatarFallback></Avatar>
                <Avatar size="sm"><AvatarFallback tone="mint">JW</AvatarFallback></Avatar>
                <Avatar size="sm"><AvatarFallback tone="sky">AP</AvatarFallback></Avatar>
              </AvatarGroup>
              Loved by 12,000+ makers
            </div>
          </div>
          <div aria-hidden="true" className="relative grid h-80 place-items-center md:h-[26rem]">
            <Sticker shape="circle" tilt="left" className="absolute left-[6%] top-[4%] grid size-28 place-items-center bg-primary font-display text-2xl font-extrabold text-on-primary">yay!</Sticker>
            <Sticker tilt="right" peel className="grid h-48 w-60 place-items-center bg-accent font-display text-5xl font-extrabold text-on-accent">HOLO</Sticker>
            <Sticker shape="pill" tilt="left" className="absolute bottom-[6%] right-[4%] bg-success px-6 py-3 font-display text-xl font-extrabold text-on-success">fresh cut</Sticker>
            <Sticker shape="circle" className="absolute right-[10%] top-[8%] grid size-16 place-items-center bg-berry text-3xl text-[#fff]">★</Sticker>
          </div>
        </section>

        {/* logos */}
        <section aria-label="Shops that use us" className="border-y-2 border-dashed border-line bg-sunken py-6">
          <Marquee label="Shops that print with us" duration={40}>
            {logos.map((l) => (
              <span key={l} className="whitespace-nowrap font-display text-xl font-extrabold text-fg-muted">{l}</span>
            ))}
          </Marquee>
        </section>

        {/* features */}
        <section id="features" className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-12 px-5 py-20 sm:px-8">
          <SectionTitle kicker="Why us" title="Everything a sticker should be">Made for shops, artists and anyone with a laptop lid to fill.</SectionTitle>
          <ul className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <li key={f.title}>
                <Card className="h-full gap-3" tilt={i === 1 ? "right" : "none"}>
                  <span className={`grid size-11 -rotate-6 place-items-center rounded-[12px] border-[3px] border-edge shadow-sticker [&_svg]:size-5 ${f.tone}`}>{f.icon}</span>
                  <h3 className="m-0 font-display text-lg font-extrabold">{f.title}</h3>
                  <p className="m-0 text-sm leading-relaxed text-fg-muted">{f.body}</p>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        {/* how it works */}
        <section id="how" className="scroll-mt-20 bg-sunken py-20">
          <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 sm:px-8">
            <SectionTitle kicker="How it works" title="From doodle to door in four steps" />
            <ol className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, i) => (
                <li key={s.title} className="flex flex-col gap-2 rounded-card border-2 border-dashed border-line bg-surface p-5">
                  <span className="grid size-10 place-items-center rounded-full border-[3px] border-edge bg-primary font-display text-lg font-extrabold text-on-primary shadow-sticker">{i + 1}</span>
                  <h3 className="m-0 font-display text-lg font-extrabold">{s.title}</h3>
                  <p className="m-0 text-sm text-fg-muted">{s.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* testimonials */}
        <section aria-labelledby="love-title" className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-20 sm:px-8">
          <div className="mx-auto flex flex-col items-center gap-3 text-center">
            <Badge variant="mint" tilt="right">Kind words</Badge>
            <h2 id="love-title" className="m-0 font-display text-[clamp(2rem,4.5vw,3.25rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">Stuck on us</h2>
          </div>
          <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <li key={t.name}>
                <figure className={`m-0 flex h-full flex-col gap-5 rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-6 shadow-sticker ${i === 1 ? "md:rotate-1" : i === 2 ? "md:-rotate-1" : ""}`}>
                  <blockquote className="m-0 flex-1 text-lg leading-relaxed">“{t.quote}”</blockquote>
                  <figcaption className="flex items-center gap-3">
                    <Avatar><AvatarFallback tone={t.tone}>{t.name.split(" ").map((w) => w[0]).join("")}</AvatarFallback></Avatar>
                    <span className="flex flex-col">
                      <span className="font-display font-extrabold">{t.name}</span>
                      <span className="text-sm text-fg-muted">{t.role}</span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>

        {/* pricing */}
        <section id="pricing" className="scroll-mt-20 bg-sunken py-20">
          <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 sm:px-8">
            <SectionTitle kicker="Pricing" title="Pick your pack">Simple prices. Cancel any time.</SectionTitle>
            <Pricing />
          </div>
        </section>

        {/* faq */}
        <section id="faq" className="mx-auto grid max-w-6xl scroll-mt-20 gap-10 px-5 py-20 sm:px-8 md:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col items-start gap-3">
            <Badge variant="sunny" tilt="left">FAQ</Badge>
            <h2 className="m-0 font-display text-[clamp(2rem,4.5vw,3.25rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">Questions, answered</h2>
            <p className="m-0 text-fg-muted">Still curious? <a href="mailto:hello@example.com" className="font-semibold underline decoration-primary decoration-2 underline-offset-2">Write to us</a>.</p>
          </div>
          <Accordion type="single" collapsible>
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={`q${i}`}>
                <AccordionTrigger>{f.q}</AccordionTrigger>
                <AccordionContent>{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* cta */}
        <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
          <div className="flex flex-col items-center gap-5 rounded-card border-[5px] border-edge bg-primary px-6 py-14 text-center text-on-primary shadow-sticker-lift md:-rotate-[0.6deg]">
            <h2 className="m-0 font-display text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-balance">Your first 10 stickers are on us.</h2>
            <p className="m-0 max-w-md opacity-90">No card needed. Upload a design and we&apos;ll print a free test pack.</p>
            <Button size="lg" variant="sunny">Claim my free pack</Button>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-dashed border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 pb-20 text-sm text-fg-muted sm:px-8">
          <p className="m-0">© 2026 {brand.name}. Printed with love.</p>
          <nav aria-label="Footer" className="flex gap-4">
            <a href="#" className="hover:text-fg">Privacy</a>
            <a href="#" className="hover:text-fg">Terms</a>
            <a href="#" className="hover:text-fg">Contact</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
