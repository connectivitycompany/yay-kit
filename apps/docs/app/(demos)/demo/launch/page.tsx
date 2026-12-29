"use client";

import { useMemo, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Button,
  ConfettiButton,
  Countdown,
  Halftone,
  HoloCard,
  Input,
  RevealGroup,
  Timeline,
  TimelineDescription,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@yaykit/ui";

/* Product launch / waitlist. Change the name, date and copy below. */
const product = { name: "Stickerbox", line: "A sticker subscription that surprises you every month." };
const changelog = [
  { date: "2026-11-20", title: "Holo finish added", body: "Every box now has at least one holo sticker.", tone: "sunny" as const },
  { date: "2026-11-02", title: "Custom name stickers", body: "Add your name or your cat's.", tone: "mint" as const },
  { date: "2026-10-15", title: "Private beta", body: "200 boxes shipped to early friends.", tone: "tomato" as const },
];
const faqs = [
  { q: "How much will it cost?", a: "$9 a month, cancel any time." },
  { q: "Where do you ship?", a: "Worldwide, with tracking." },
  { q: "Can I gift it?", a: "Yes — gift boxes open on launch day." },
];

const Launch = () => {
  const launch = useMemo(() => new Date(Date.now() + ((9 * 24 + 6) * 60 + 30) * 60_000), []);
  const [joined, setJoined] = useState(false);
  const [count, setCount] = useState(2481);
  return (
    <main className="min-h-dvh bg-canvas text-fg">
      <section className="relative overflow-hidden px-5 py-20 text-center sm:px-8">
        <Halftone className="absolute inset-0 text-primary/30" dot={2} gap={18} />
        <div className="relative mx-auto flex max-w-3xl flex-col items-center gap-6">
          <Badge variant="sunny" tilt="left">Launching soon</Badge>
          <h1 className="m-0 font-display text-[clamp(3rem,9vw,6rem)] font-extrabold leading-[0.88] tracking-[-0.05em]">{product.name}</h1>
          <p className="m-0 max-w-lg text-xl text-fg-muted">{product.line}</p>
          <Countdown to={launch} size="lg" label="Time until launch" />
          {joined ? (
            <p className="m-0 rounded-pill border-[3px] border-edge bg-success px-5 py-2 font-display font-extrabold text-on-success shadow-sticker" role="status">You&apos;re #{count.toLocaleString("en-US")} on the list — yay!</p>
          ) : (
            <form
              className="flex w-full max-w-md gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                setCount((c) => c + 1);
                setJoined(true);
              }}
            >
              <label htmlFor="wait-email" className="sr-only">Email</label>
              <Input id="wait-email" type="email" required placeholder="you@example.com" autoComplete="email" />
              <ConfettiButton type="submit">Join the waitlist</ConfettiButton>
            </form>
          )}
          <p className="m-0 text-sm text-fg-muted">{count.toLocaleString("en-US")} people waiting. No spam, one email on launch day.</p>
        </div>
      </section>

      <section aria-labelledby="inside" className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
        <h2 id="inside" className="m-0 mb-8 text-center font-display text-4xl font-extrabold tracking-[-0.04em]">What&apos;s in the box</h2>
        <RevealGroup effect="toss" stagger={120} className="grid gap-6 sm:grid-cols-3">
          {[["🐱", "6 surprise stickers", "bg-primary"], ["✦", "1 holo special", "bg-ink"], ["💌", "A note from the artist", "bg-success"]].map(([e, t, c]) => (
            <HoloCard key={t}>
              <div className={`grid h-36 place-items-center text-6xl ${c}`}>{e}</div>
              <p className="m-0 p-4 font-display font-extrabold">{t}</p>
            </HoloCard>
          ))}
        </RevealGroup>
      </section>

      <section className="mx-auto grid max-w-5xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2">
        <div>
          <h2 className="m-0 mb-6 font-display text-3xl font-extrabold tracking-[-0.03em]">Changelog</h2>
          <Timeline>
            {changelog.map((c) => (
              <TimelineItem key={c.title} tone={c.tone}>
                <TimelineTitle>{c.title}</TimelineTitle>
                <TimelineTime dateTime={c.date}>{new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(c.date))}</TimelineTime>
                <TimelineDescription>{c.body}</TimelineDescription>
              </TimelineItem>
            ))}
          </Timeline>
        </div>
        <div>
          <h2 className="m-0 mb-6 font-display text-3xl font-extrabold tracking-[-0.03em]">Questions</h2>
          <Accordion type="single" collapsible>
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={`f${i}`}>
                <AccordionTrigger>{f.q}</AccordionTrigger>
                <AccordionContent>{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <Button variant="paper" className="mt-6" asChild><a href="mailto:hello@example.com">Ask something else</a></Button>
        </div>
      </section>
      <footer className="border-t-2 border-dashed border-line px-5 py-8 pb-20 text-center text-sm text-fg-muted">© 2026 {product.name}</footer>
    </main>
  );
};

export default Launch;
