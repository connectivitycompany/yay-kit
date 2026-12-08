"use client";

import { Button, Field, Input, Textarea, toast } from "@yaykit/ui";

export const ContactForm = () => {
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        // send to your email service or form backend here
        toast.success("Thanks! I'll reply within two days.");
        e.currentTarget.reset();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" required><Input autoComplete="name" required /></Field>
        <Field label="Email" required><Input type="email" autoComplete="email" required /></Field>
      </div>
      <Field label="What are you making?" hint="A sentence or two is plenty." required>
        <Textarea required rows={4} />
      </Field>
      <Button type="submit" size="lg" className="self-start">Send it</Button>
    </form>
  );
};
