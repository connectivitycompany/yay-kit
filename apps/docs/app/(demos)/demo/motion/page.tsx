"use client";

import {
  Button,
  CardStack,
  Halftone,
  HoloCard,
  HoloFoil,
  LabelText,
  Magnetic,
  PeelButton,
  Reveal,
  RevealGroup,
  RollingNumber,
  ScrollMarquee,
  ScrollProgress,
  ScrollStory,
  SlapText,
  StickerBomb,
  StickerField,
  WordSwap,
} from "@yaykit/ui";
import { bombColors, brand, features, packs, partners, stats, story, words } from "./_lib/content";

const bomb = bombColors.map(([t, c], i) => (
  <span key={i} className={`grid size-24 place-items-center rounded-full border-[5px] border-[#fff] font-display text-xl font-extrabold shadow-sticker-lift sm:size-28 ${c}`}>{t}</span>
));

const tones = ["bg-sky text-ink", "bg-accent text-on-accent", "bg-primary text-on-primary"];

function Laptop({ stickers }: { stickers: number }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-40 w-60 rounded-t-[22px] sm:h-52 sm:w-80 border-[6px] border-edge bg-ink shadow-sticker-lift">
        {story.slice(0, stickers).map((_, k) => (
          <span
            key={k}
            className={`absolute grid size-16 animate-yay-pop-in sm:size-20 place-items-center rounded-full border-4 border-[#fff] font-display text-2xl font-extrabold shadow-sticker motion-reduce:animate-none ${tones[k]}`}
            style={{ left: `${14 + k * 26}%`, top: `${18 + (k % 2) * 34}%`, rotate: `${(k - 1) * 14}deg` }}
          >
            {["✦", "♥", "yay"][k]}
          </span>
        ))}
      </div>
      <div className="h-3 w-72 rounded-b-[12px] sm:w-96 border-[3px] border-t-0 border-edge bg-sunken" />
    </div>
  );
}

export default function MotionLanding() {
  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <ScrollProgress />
      <header className="fixed inset-x-0 top-3 z-40 flex justify-center px-4">
        <nav aria-label="Main" className="flex items-center gap-1 rounded-pill border-[3px] border-edge bg-surface/90 p-1.5 shadow-sticker backdrop-blur">
          <span className="px-3 font-display font-extrabold">{brand}</span>
          <Button variant="ghost" size="sm" asChild><a href="#how">How</a></Button>
          <Button variant="ghost" size="sm" asChild><a href="#packs">Packs</a></Button>
          <Button size="sm" asChild><a href="#start">Start</a></Button>
        </nav>
      </header>

      <main>
        <StickerBomb stickers={bomb} length={2.6}>
          <h1 className="m-0 font-display text-[clamp(2.75rem,8vw,6rem)] font-extrabold leading-[0.9] tracking-[-0.05em] text-balance">
            Stickers that make you <WordSwap className="text-primary" words={words} />
          </h1>
          <p className="mt-4 max-w-md text-lg text-fg-muted">Upload a doodle. Get back something people keep.</p>
          <Magnetic className="mt-6">
            <Button size="lg" asChild><a href="#start">Start a pack</a></Button>
          </Magnetic>
        </StickerBomb>

        <section aria-label="Shops that print with us" className="border-y-2 border-dashed border-line bg-sunken py-4">
          <ScrollMarquee label="Shops that print with us" className="mx-auto max-w-6xl px-5">
            {partners.map((p, i) => (
              <span key={p} className={`whitespace-nowrap rounded-pill border-[3px] border-[#fff] px-4 py-2 font-display font-extrabold shadow-sticker ${["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success", "bg-sky text-ink"][i % 4]}`}>{p}</span>
            ))}
          </ScrollMarquee>
        </section>

        <section aria-labelledby="why" className="relative overflow-hidden py-24">
          <Halftone className="absolute inset-0 text-primary/30" dot={2} gap={18} />
          <div className="relative mx-auto flex max-w-6xl flex-col gap-12 px-5 sm:px-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <LabelText tone="tomato">WHY US</LabelText>
              <SlapText as="h2" id="why" className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold tracking-[-0.04em]">Made to stick.</SlapText>
            </div>
            <RevealGroup effect="toss" stagger={110} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f) => (
                <div key={f.title} className="flex h-full flex-col gap-3 rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-6 shadow-sticker">
                  <span aria-hidden="true" className={`grid size-11 -rotate-6 place-items-center rounded-[12px] border-[3px] border-edge text-lg shadow-sticker ${f.tone}`}>{f.icon}</span>
                  <h3 className="m-0 font-display text-lg font-extrabold">{f.title}</h3>
                  <p className="m-0 text-sm text-fg-muted">{f.body}</p>
                </div>
              ))}
            </RevealGroup>
          </div>
        </section>

        <section id="how" className="scroll-mt-20 bg-sunken py-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal effect="rise">
              <h2 className="m-0 mb-4 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold tracking-[-0.04em]">How it works</h2>
            </Reveal>
            <ScrollStory label="How it works" steps={story} renderVisual={(i) => <Laptop stickers={i + 1} />} />
          </div>
        </section>

        <section id="packs" aria-labelledby="packs-title" className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-12 px-5 py-24 sm:px-8 md:grid-cols-2">
          <div className="flex flex-col gap-5">
            <Reveal effect="peel">
              <h2 id="packs-title" className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">This week&apos;s packs</h2>
            </Reveal>
            <p className="m-0 text-lg text-fg-muted">Flick through the deck, or tilt a card to see the holo.</p>
            <div className="grid grid-cols-2 gap-5">
              {packs.slice(0, 2).map((p) => (
                <HoloCard key={p.name}>
                  <div className={`grid h-32 place-items-center text-5xl ${p.tone}`}>{p.emoji}</div>
                  <p className="m-0 p-3 font-display font-extrabold">{p.name}</p>
                </HoloCard>
              ))}
            </div>
          </div>
          <CardStack
            label="This week's packs"
            className="mx-auto w-72"
            cards={packs.map((p) => (
              <div key={p.name} className={`flex h-80 flex-col justify-between rounded-card border-[5px] border-[#fff] p-6 shadow-sticker-lift ${p.tone}`}>
                <span className="text-7xl">{p.emoji}</span>
                <span className="font-display text-3xl font-extrabold">{p.name}</span>
              </div>
            ))}
          />
        </section>

        <section aria-label="In numbers" className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-8 rounded-card border-[5px] border-edge bg-primary p-10 text-center text-on-primary shadow-sticker-lift sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label}>
                <RollingNumber value={s.value} format={s.format} className="font-display text-5xl font-extrabold" />
                <p className="m-0 mt-1 text-sm font-semibold opacity-90">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="start" aria-labelledby="start-title" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24 sm:px-8">
          <div className="relative overflow-hidden rounded-card border-[5px] border-[#fff] shadow-sticker-lift">
            <HoloFoil className="absolute inset-0" />
            <div className="relative flex flex-col items-center gap-5 px-6 py-20 text-center text-ink">
              <h2 id="start-title" className="m-0 font-display text-[clamp(2.25rem,5vw,4rem)] font-extrabold tracking-[-0.04em]">Your first 10 are free.</h2>
              <p className="m-0 max-w-md font-semibold">No card needed. Upload a design and we&apos;ll print a test pack.</p>
              <PeelButton tone="ink" under="tomato">Claim my pack</PeelButton>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative overflow-hidden border-t-2 border-dashed border-line">
        <StickerField className="absolute inset-0" count={14} />
        <p className="relative mx-auto m-0 max-w-6xl px-5 py-16 pb-24 text-center font-display font-extrabold sm:px-8">© 2026 {brand}. Made to stick.</p>
      </footer>
    </div>
  );
}
