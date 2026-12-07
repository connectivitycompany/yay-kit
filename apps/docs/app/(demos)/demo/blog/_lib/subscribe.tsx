"use client";

import { Button, Input, toast } from "@yaykit/ui";

export function Subscribe() {
  return (
    <section id="subscribe" aria-labelledby="sub-title" className="flex flex-col items-start gap-4 rounded-card border-[5px] border-edge bg-primary p-8 text-on-primary shadow-sticker-lift md:rotate-[0.4deg]">
      <h2 id="sub-title" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Get new posts by email</h2>
      <p className="m-0 opacity-90">One email every two weeks. Unsubscribe any time.</p>
      <form
        className="flex w-full max-w-md gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          toast.success("You're on the list — yay!");
          e.currentTarget.reset();
        }}
      >
        <label htmlFor="sub-email" className="sr-only">Email</label>
        <Input id="sub-email" type="email" required placeholder="you@example.com" autoComplete="email" />
        <Button type="submit" variant="sunny">Subscribe</Button>
      </form>
    </section>
  );
}
