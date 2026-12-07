"use client";

import { Button, Separator } from "@yaykit/ui";

const providers = [
  { name: "Google", mark: "G", tone: "bg-surface" },
  { name: "Apple", mark: "◆", tone: "bg-ink text-[#fff]" },
  { name: "GitHub", mark: "⌘", tone: "bg-surface" },
];

export default function SignInSocialBlock() {
  return (
    <section className="mx-auto flex w-full max-w-sm flex-col gap-4 rounded-card border-[4px] border-edge bg-surface p-8 shadow-sticker-lift">
      <h2 className="m-0 text-center font-display text-2xl font-extrabold">Join in one tap</h2>
      {providers.map((p) => (
        <Button key={p.name} variant="paper" size="lg" className={`justify-start gap-3 ${p.tone}`}>
          <span aria-hidden="true" className="grid size-7 place-items-center rounded-full border-2 border-edge font-display font-extrabold">{p.mark}</span>
          Continue with {p.name}
        </Button>
      ))}
      <div className="flex items-center gap-3 text-xs text-fg-muted"><Separator className="flex-1" /> or <Separator className="flex-1" /></div>
      <Button variant="ghost">Continue with email</Button>
      <p className="m-0 text-center text-xs text-fg-muted">By continuing you agree to our <a href="#" className="underline">terms</a>.</p>
    </section>
  );
}
