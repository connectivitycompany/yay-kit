"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Calendar, Card, ConfettiButton, EmptyState, Field, Input, PhoneInput, RadioCard, RadioCardGroup, Steps, TimeSlotPicker } from "@yaykit/ui";
import { BASE, classes, slots, studio } from "../_lib/content";

const BookPage = () => {
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState(classes[0]!.name);
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 1));
  const [time, setTime] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const fmt = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

  if (done) {
    return (
      <main className="grid min-h-dvh place-items-center bg-canvas px-5">
        <EmptyState title="You're booked — see you on the mat!" description={`${kind}, ${date ? fmt.format(date) : ""} at ${time}. We sent the details to your email.`} actions={<Button asChild><Link href={BASE}>Back to {studio.name}</Link></Button>} />
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-canvas px-5 py-10 pb-24 text-fg sm:px-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <Link href={BASE} className="text-sm font-semibold text-fg-muted hover:text-fg transition-colors">← {studio.name}</Link>
        <h1 className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Book a class</h1>
        <Steps current={step} onStepClick={setStep} steps={[{ title: "Class" }, { title: "Time" }, { title: "You" }]} />
        <Card className="p-6">
          {step === 0 ? (
            <div className="flex flex-col gap-4">
              <RadioCardGroup aria-label="Class" value={kind} onValueChange={setKind}>
                {classes.map((c) => <RadioCard key={c.name} value={c.name} title={c.name} description={`${c.length} · ${c.level}`} />)}
              </RadioCardGroup>
              <Button className="self-end" onClick={() => setStep(1)}>Next: pick a time</Button>
            </div>
          ) : step === 1 ? (
            <div className="grid gap-6 md:grid-cols-[auto_1fr]">
              <Calendar value={date} onValueChange={setDate} min={new Date(2026, 10, 27)} locale="en-GB" />
              <div className="flex flex-col gap-3">
                <p className="m-0 font-display font-extrabold">{date ? fmt.format(date) : "Pick a day"}</p>
                <TimeSlotPicker label="Pick a time" slots={slots} value={time} onValueChange={setTime} locale="en-GB" />
                <div className="mt-auto flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(0)}>Back</Button>
                  <Button disabled={!date || !time} onClick={() => setStep(2)}>Next: your details</Button>
                </div>
              </div>
            </div>
          ) : (
            <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
              <p className="m-0 rounded-[12px] bg-sunken px-4 py-3 font-semibold">{kind} · {date ? fmt.format(date) : ""} · {time}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" required><Input autoComplete="name" required /></Field>
                <Field label="Email" required><Input type="email" autoComplete="email" required /></Field>
              </div>
              <Field label="Phone" hint="For last-minute changes only."><PhoneInput defaultCountry="AM" /></Field>
              <div className="flex justify-between">
                <Button variant="ghost" type="button" onClick={() => setStep(1)}>Back</Button>
                <ConfettiButton type="button" onClick={() => setDone(true)}>Confirm booking</ConfettiButton>
              </div>
            </form>
          )}
        </Card>
      </div>
    </main>
  );
};

export default BookPage;
