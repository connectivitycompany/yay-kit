"use client";

import { Button, EyeTracker } from "@yaykit/ui";

export default function CtaSplitBlock() {
  return (
    <section aria-labelledby="cs-title" className="grid w-full items-center gap-8 overflow-hidden rounded-card border-[5px] border-edge bg-ink p-8 text-[#fff] shadow-sticker-lift md:grid-cols-[1fr_auto]">
      <div className="flex flex-col items-start gap-4">
        <h2 id="cs-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Got a doodle? We&apos;ll make it a sticker.</h2>
        <p className="m-0 max-w-[44ch] opacity-80">Upload it now and see a proof in minutes. No card, no account.</p>
        <Button size="lg" variant="sunny">Upload a doodle</Button>
      </div>
      <EyeTracker size={160} className="justify-self-center" />
    </section>
  );
}
