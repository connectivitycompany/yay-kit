"use client";

import { useRef, useState } from "react";
import { Button, Dandelions } from "@yaykit/ui";

/* A sign-up in a field of dandelions. What you wrote blows away like seeds. */
const MakeAWish = () => {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"write" | "blow" | "done">("write");
  const [error, setError] = useState("");
  const box = useRef<HTMLInputElement>(null), done = useRef<HTMLParagraphElement>(null);
  const send = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("That doesn't look like an email address."); box.current?.focus(); return; }
    setError("");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setState(still ? "done" : "blow");
    setTimeout(() => { setState("done"); requestAnimationFrame(() => done.current?.focus()); }, still ? 0 : 1500);
  };
  return (
    <section className="relative isolate grid min-h-[50rem] place-items-start justify-items-center overflow-hidden bg-canvas px-5 pt-20 text-center text-fg sm:px-12">
      <Dandelions className="absolute inset-x-0 bottom-0 -z-1 h-[46%] text-fg-muted" />
      <div className="w-full max-w-2xl">
        <h2 className="m-0 font-display text-[clamp(2.5rem,7vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Close your eyes. Make a wish.</h2>
        <p className="m-0 mx-auto mt-5 max-w-[38ch] text-xl text-fg-muted">We open in spring. Leave your address and we&apos;ll send you a packet of seeds and the date.</p>
        <div className="mt-8 min-h-28">
          {state === "write" ? (
            <form noValidate onSubmit={(e) => { e.preventDefault(); send(); }} className="mx-auto max-w-lg">
              <div className="flex gap-2 max-sm:flex-col">
                <input ref={box} type="email" aria-label="Email address" autoComplete="email" placeholder="you@home.example" value={email} aria-invalid={Boolean(error) || undefined} aria-describedby={error ? "wish-error" : undefined} onChange={(e) => { setEmail(e.target.value); setError(""); }} className="h-13 min-w-0 rounded-sticker sm:flex-1 border-2 border-line bg-surface px-5 text-lg outline-none transition-colors placeholder:text-fg-muted hover:border-fg-muted focus-visible:border-fg" />
                <Button type="submit" size="lg">Blow</Button>
              </div>
              {error ? <p id="wish-error" role="alert" className="m-0 mt-3 font-semibold text-danger">{error}</p> : null}
            </form>
          ) : state === "blow" ? (
            <p aria-hidden="true" className="m-0 text-2xl font-semibold">{[...email].map((c, i) => <span key={i} ref={(el) => { el?.animate({ translate: ["0 0", `${80 + i * 9 + (i % 5) * 22}px ${-90 - (i % 7) * 26}px`], rotate: ["0deg", `${(i % 2 ? 1 : -1) * 90}deg`], opacity: [1, 0] }, { duration: 1000, delay: i * 26, easing: "ease-in", fill: "forwards" }); }} className="inline-block">{c}</span>)}</p>
          ) : <p ref={done} tabIndex={-1} role="status" className="m-0 font-display text-3xl font-extrabold outline-none">Off it goes. See you in spring.</p>}
        </div>
      </div>
    </section>
  );
};

export default MakeAWish;
