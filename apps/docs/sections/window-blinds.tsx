"use client";

import { useState } from "react";
import { Button, Slider } from "@yaykit/ui";

/* Blinds over a morning view. Drag the slider and let the day in. */
const slats = 12;

const WindowBlinds = () => {
  const [open, setOpen] = useState(72);
  const turn = open * 0.84;
  return (
    <section className="overflow-hidden bg-canvas px-5 py-16 text-fg sm:px-12 lg:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="flex flex-col items-start gap-7">
          <h1 className="m-0 font-display text-[clamp(2.75rem,7vw,5.5rem)] font-extrabold leading-[0.92] tracking-[-0.055em]">Rooms that face the morning</h1>
          <p className="m-0 max-w-[38ch] text-xl text-fg-muted">Nine flats above the park, all on the east side. Have a look out of the window first.</p>
          <Button size="lg" asChild><a href="#visit">Come and see one</a></Button>
        </div>
        <div className="flex flex-col gap-7">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[10px] border-[12px] border-surface shadow-sticker-lift ring-1 ring-line">
            <svg aria-hidden="true" viewBox="0 0 500 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
              <path d="M0 0h500v400H0z" fill="#bfe3f2" /><path d="M0 150h500v250H0z" fill="#fde9c4" opacity=".8" />
              <circle cx="352" cy="138" r="46" fill="#ffd35c" />
              <path d="M0 230c60-46 120-40 176-8s96-34 156-26 104 30 168-6v210H0z" fill="#86b58c" />
              <path d="M0 290c80-30 150-10 220-2s180-40 280-12v124H0z" fill="#4f8a62" />
              <path d="M96 292v-52M250 300v-66M418 286v-46" stroke="#5a3f2c" strokeWidth="8" /><g fill="#2f6b4c"><circle cx="96" cy="220" r="34" /><circle cx="250" cy="208" r="42" /><circle cx="418" cy="222" r="30" /></g>
              <path d="M170 400c20-60 90-70 130-100" fill="none" stroke="#fbeccb" strokeWidth="18" strokeLinecap="round" />
            </svg>
            <div aria-hidden="true" className="absolute inset-0 flex flex-col [perspective:900px]">
              {Array.from({ length: slats }, (_, i) => <span key={i} className="flex-1 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--yay-color-primary)_70%,white),var(--yay-color-primary)_35%,color-mix(in_oklab,var(--yay-color-primary)_80%,black))]" style={{ transform: `rotateX(${turn}deg)` }} />)}
            </div>
            <span aria-hidden="true" className="absolute inset-y-0 left-[18%] w-0.5 bg-surface/80" /><span aria-hidden="true" className="absolute inset-y-0 right-[18%] w-0.5 bg-surface/80" />
          </div>
          <div className="flex items-center gap-5 font-semibold"><span>Shut</span><Slider aria-label="Open the blinds" value={[open]} onValueChange={([v]) => setOpen(v!)} className="flex-1" /><span>Open</span></div>
        </div>
      </div>
    </section>
  );
};

export default WindowBlinds;
