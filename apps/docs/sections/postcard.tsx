"use client";

import { useState } from "react";
import { Button, Field, Input, Textarea } from "@yaykit/ui";

/* A contact form on the back of a postcard. Sending it stamps the postmark. */
const address = ["Workshop", "12 Mill Lane", "Bristol BS1 4QR"];

const Postcard = () => {
  const [sent, setSent] = useState(false);
  return (
    <section className="grid place-items-center overflow-hidden bg-primary px-4 py-20 sm:px-10 lg:py-28">
      <form
        className="grid w-full max-w-5xl gap-8 rounded-[14px] bg-surface p-6 text-fg shadow-sticker-lift sm:p-10 lg:-rotate-1 lg:grid-cols-[1.25fr_1fr] lg:gap-0"
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true); // send the message to your server here
        }}
      >
        <div className="flex flex-col gap-5 lg:border-e-2 lg:border-line lg:pe-10">
          <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-none tracking-[-0.045em]">Drop us a line</h2>
          {sent ? (
            <p role="status" className="m-0 text-xl leading-relaxed">It&apos;s in the post. We read everything on weekday mornings and write back the same day.</p>
          ) : (
            <Field label="Your message" required><Textarea name="message" rows={7} placeholder="Dear workshop, I have an idea for a sticker…" /></Field>
          )}
        </div>
        <div className="flex flex-col justify-between gap-7 lg:ps-10">
          <div className="flex items-start justify-between gap-4">
            <address className="flex flex-col not-italic">
              {address.map((l) => <span key={l} className="border-b-2 border-line py-1.5 pe-6 font-semibold">{l}</span>)}
            </address>
            <div aria-hidden="true" className="relative shrink-0">
              <div className="border-[5px] border-dotted border-surface bg-accent p-1 outline-2 outline-line">
                <svg viewBox="0 0 60 72" className="w-16 text-on-accent" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="30" cy="26" r="11" /><path d="M30 6v3M30 43v3M10 26h3M47 26h3M16 12l2 2M42 38l2 2M44 12l-2 2M18 38l-2 2M6 60q6-6 12 0t12 0 12 0 12 0" /></svg>
              </div>
              <svg viewBox="0 0 100 100" data-sent={sent ? "" : undefined} className="absolute -bottom-6 -start-12 w-24 -rotate-12 scale-150 text-fg opacity-0 transition-[scale,opacity] duration-300 ease-settle data-sent:scale-100 data-sent:opacity-80 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="4"><circle cx="50" cy="50" r="46" /><circle cx="50" cy="50" r="32" /><path d="M-10 40q15-9 30 0t30 0 30 0 30 0M-10 54q15-9 30 0t30 0 30 0 30 0" /></svg>
            </div>
          </div>
          {sent ? (
            <Button variant="sunny" onClick={() => setSent(false)}>Write another</Button>
          ) : (
            <div className="flex flex-col gap-4">
              <Field label="Your name" required><Input name="name" autoComplete="name" /></Field>
              <Field label="Email to answer" required><Input name="email" type="email" autoComplete="email" /></Field>
              <Button type="submit" size="lg">Post it</Button>
            </div>
          )}
        </div>
      </form>
    </section>
  );
};

export default Postcard;
