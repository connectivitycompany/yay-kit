"use client";

import { Button, Card, Field, Input, NativeSelect, Textarea, toast } from "@yaykit/ui";

export default function ContactBlock() {
  return (
    <section aria-labelledby="ct-title" className="grid w-full gap-8 md:grid-cols-[1fr_1.4fr]">
      <div className="flex flex-col gap-4">
        <h2 id="ct-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Say hello</h2>
        <p className="m-0 text-lg text-fg-muted">We reply within one working day.</p>
        <Card className="gap-1 p-5">
          <p className="m-0 font-display font-extrabold">Studio</p>
          <p className="m-0 text-sm">12 Abovyan St, Yerevan</p>
          <p className="m-0 text-sm"><a href="mailto:hello@example.com" className="underline decoration-primary decoration-2 underline-offset-2">hello@example.com</a></p>
        </Card>
      </div>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          toast.success("Message sent — thank you!");
          e.currentTarget.reset();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" required><Input autoComplete="name" required /></Field>
          <Field label="Email" required><Input type="email" autoComplete="email" required /></Field>
        </div>
        <Field label="Topic">
          <NativeSelect defaultValue="order">
            <option value="order">An order</option>
            <option value="custom">Custom stickers</option>
            <option value="other">Something else</option>
          </NativeSelect>
        </Field>
        <Field label="Message" required><Textarea rows={5} required /></Field>
        <Button type="submit" size="lg" className="self-start">Send message</Button>
      </form>
    </section>
  );
}
