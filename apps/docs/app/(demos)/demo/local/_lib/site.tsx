"use client";

import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Avatar,
  AvatarFallback,
  BookingPicker,
  Button,
  Card,
  ClientOnly,
  Skeleton,
  toast,
} from "@yaykit/ui";
import { sites, type SitePack } from "./sites";

const DAYS: [number, string][] = [[1, "Monday"], [2, "Tuesday"], [3, "Wednesday"], [4, "Thursday"], [5, "Friday"], [6, "Saturday"], [0, "Sunday"]];

/** One small-business site. Every section comes from the SitePack. */
export const Site = ({ site }: { site: SitePack }) => {
  return (
    <div data-palette={site.palette} className="min-h-dvh bg-canvas text-fg">
      <header className="sticky top-0 z-30 border-b-2 border-dashed border-line bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-8">
          <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-primary text-xl text-on-primary">{site.mark}</span>
          <span className="font-display text-lg font-extrabold tracking-[-0.02em]">{site.name}</span>
          <nav aria-label="Sections" className="ms-auto hidden gap-1 md:flex">
            {[["#services", "Services"], ["#team", "Team"], ["#visit", "Visit"], ["#faq", "FAQ"]].map(([h, l]) => (
              <a key={h} href={h} className="rounded-pill px-3 py-1.5 text-sm font-semibold hover:bg-sunken transition-colors">{l}</a>
            ))}
          </nav>
          <Button asChild size="sm" className="ms-auto md:ms-2"><a href="#book">{site.bookCta}</a></Button>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-8 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div className="flex flex-col gap-5">
            <p className="m-0 text-sm font-bold uppercase tracking-[0.1em] text-fg-muted">{site.kind}</p>
            <h1 className="m-0 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">{site.tagline}</h1>
            <p className="m-0 max-w-[52ch] text-lg leading-relaxed text-fg-muted">{site.intro}</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg"><a href="#book">{site.bookCta}</a></Button>
              <Button asChild size="lg" variant="paper"><a href="#visit">Find us</a></Button>
            </div>
            <p className="m-0 text-sm text-fg-muted">★★★★★ <span className="sr-only">5 out of 5</span> from {site.reviews.length * 37} local reviews</p>
          </div>
          <div aria-hidden="true" className="relative grid aspect-square place-items-center rounded-card border-[3px] border-edge bg-sunken text-[9rem] shadow-sticker-lift">
            {site.mark}
            <span className="absolute bottom-4 start-4 rotate-[-6deg] whitespace-nowrap rounded-[14px] border-[3px] border-edge bg-accent px-4 py-2 font-display text-base font-extrabold text-on-accent shadow-sticker">Open today</span>
          </div>
        </section>

        <section id="services" aria-labelledby="services-h" className="scroll-mt-20 border-t-2 border-dashed border-line">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:px-8">
            <h2 id="services-h" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Services & prices</h2>
            <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {site.services.map((s) => (
                <li key={s.id}>
                  <Card className="h-full gap-2 p-5">
                    <span aria-hidden="true" className="text-3xl">{s.emoji}</span>
                    <h3 className="m-0 font-display text-lg font-extrabold">{s.name}</h3>
                    <p className="m-0 flex-1 text-sm text-fg-muted">{s.description}</p>
                    <p className="m-0 flex justify-between font-semibold"><span>{s.price}</span><span className="text-fg-muted">{s.minutes} min</span></p>
                  </Card>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="book" aria-labelledby="book-h" className="scroll-mt-20 bg-sunken/60">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:px-8">
            <h2 id="book-h" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Book online</h2>
            <ClientOnly fallback={<Skeleton className="h-[520px] w-full rounded-card" />}>
              <BookingPicker
                label={`Book with ${site.name}`}
                services={site.services}
                hours={site.hours}
                buffer={10}
                onBook={async () => {
                  await new Promise((r) => setTimeout(r, 500)); // your booking API here
                  toast.success("Booked (demo — nothing was sent)");
                }}
                bookingTitle={(b) => `${b.service.name} at ${site.name}`}
              />
            </ClientOnly>
          </div>
        </section>

        <section id="team" aria-labelledby="team-h" className="scroll-mt-20">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-8 md:grid-cols-2">
            <div className="flex flex-col gap-5">
              <h2 id="team-h" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Who you'll meet</h2>
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {site.team.map((p, i) => (
                  <li key={p.name} className="flex items-center gap-4">
                    <Avatar size="lg"><AvatarFallback tone={(["tomato", "sky", "mint"] as const)[i % 3]}>{p.initials}</AvatarFallback></Avatar>
                    <span><span className="block font-display text-lg font-extrabold">{p.name}</span><span className="text-fg-muted">{p.role}</span></span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-4">
              <h2 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">What people say</h2>
              {site.reviews.map((r) => (
                <figure key={r.who} className="m-0 rounded-card border-2 border-line bg-surface p-5">
                  <blockquote className="m-0 font-display text-lg font-bold leading-snug">“{r.quote}”</blockquote>
                  <figcaption className="mt-2 text-sm text-fg-muted">— {r.who} · <span aria-label={`${r.stars} out of 5 stars`}>{"★".repeat(r.stars)}</span></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section id="visit" aria-labelledby="visit-h" className="scroll-mt-20 border-t-2 border-dashed border-line">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-8 md:grid-cols-2">
            <div className="flex flex-col gap-4">
              <h2 id="visit-h" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Visit us</h2>
              <p className="m-0 text-lg">{site.address}</p>
              <p className="m-0">Call <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="font-semibold underline decoration-primary decoration-2 underline-offset-4">{site.phone}</a></p>
              <Button asChild variant="paper" className="self-start">
                <a href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(site.address)}`} target="_blank" rel="noopener noreferrer">Open in maps<span className="sr-only"> (opens in a new tab)</span></a>
              </Button>
            </div>
            <table className="w-full max-w-md self-start text-start">
              <caption className="mb-3 text-start font-display text-xl font-extrabold">Opening hours</caption>
              <tbody>
                {DAYS.map(([d, name]) => {
                  const r = site.hours[d as 0];
                  return (
                    <tr key={d} className="border-b-2 border-dashed border-line last:border-0">
                      <th scope="row" className="py-2 text-start font-semibold">{name}</th>
                      <td className="py-2 text-end tabular-nums text-fg-muted">{r?.length ? r.map(([a, b]) => `${a}–${b}`).join(", ") : "Closed"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-h" className="scroll-mt-20 bg-sunken/60">
          <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-14 sm:px-8">
            <h2 id="faq-h" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Questions</h2>
            <Accordion type="single" collapsible>
              {site.faqs.map((f) => (
                <AccordionItem key={f.q} value={f.q}>
                  <AccordionTrigger>{f.q}</AccordionTrigger>
                  <AccordionContent>{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-dashed border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-fg-muted sm:px-8">
          <span>© {site.name}</span>
          <span className="flex gap-3">
            Other demo sites:
            {sites.filter((s) => s.slug !== site.slug).map((s) => (
              <Link key={s.slug} href={`/demo/local/${s.slug}`} className="font-semibold text-fg underline decoration-primary decoration-2 underline-offset-4">{s.kind}</Link>
            ))}
          </span>
        </div>
      </footer>
    </div>
  );
};
