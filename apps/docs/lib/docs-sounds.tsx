"use client";

import { useState } from "react";
import { Button, HoldToConfirm, LikeButton, SlideToConfirm, SoundProvider, Switch, useSound, type SoundName } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const names: SoundName[] = ["pop", "peel", "slap", "stamp", "tick", "success", "error"];

const Pads = () => {
  const play = useSound();
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {names.map((n) => <Button key={n} variant="paper" onClick={() => play(n)}>{n}</Button>)}
    </div>
  );
};

const SoundsDemo = () => {
  const [on, setOn] = useState(false);
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <label className="flex max-w-full items-center gap-3 wrap-anywhere font-display font-extrabold">
        <Switch checked={on} onCheckedChange={setOn} />
        <svg viewBox="0 0 24 24" className={on ? "size-6 text-success" : "size-6 text-fg-muted"} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" fillOpacity="0.18" />
          {on ? <path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
        </svg>
        Sounds {on ? "on" : "off"}
      </label>
      <SoundProvider enabled={on}>
        <Pads />
        <div className="flex flex-wrap items-center justify-center gap-4">
          <LikeButton count={41} />
          <HoldToConfirm onConfirm={() => {}}>Hold me</HoldToConfirm>
          <SlideToConfirm className="max-w-64" onConfirm={() => {}} />
        </div>
      </SoundProvider>
      <p className="m-0 text-sm text-fg-muted">If your system asks for reduced motion, they stay silent even when switched on.</p>
    </div>
  );
};

export const soundsDocs: Record<string, ComponentDoc> = {
  sounds: {
    importLine: `import { SoundProvider, useSound } from "@yaykit/ui";`,
    sections: [
      {
        id: "sounds",
        title: "Switch them on",
        description: "Generated in the browser — no audio files. Like, Hold-to-confirm and Slide-to-confirm use them automatically.",
        code: `<SoundProvider enabled={userWantsSounds}>
  <App />
</SoundProvider>

const play = useSound();
<button onClick={() => play("pop")}>Pop</button>`,
        render: () => <SoundsDemo />,
      },
    ],
    a11y: ["Off by default: sound only plays when your app turns it on (give people a setting).", "Silent whenever reduced motion is requested.", "Never the only feedback — every sound has a visual change too."],
    props: [
      { name: "enabled", type: "boolean", default: "false", description: "On SoundProvider." },
      { name: "volume", type: "number", default: "0.5", description: "On SoundProvider, 0–1." },
      { name: "useSound()", type: `(name: "pop" | "peel" | "slap" | "stamp" | "tick" | "success" | "error") => void`, description: "Play a sound." },
    ],
  },
};
