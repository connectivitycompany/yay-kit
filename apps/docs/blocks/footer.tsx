"use client";

import { Button, Input } from "@yaykit/ui";

const cols = [
  { title: "Shop", links: ["Sticker packs", "Custom shapes", "Gift cards", "Bulk orders"] },
  { title: "Help", links: ["Shipping", "Returns", "Print guide", "Contact"] },
  { title: "Company", links: ["About", "Blog", "Careers", "Press"] },
];

export default function FooterBlock() {
  return (
    <footer className="w-full rounded-card border-4 border-edge bg-ink p-8 text-[#fff6e9] shadow-sticker-lift">
      <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-4">
          <p className="m-0 flex items-center gap-2 font-display text-2xl font-extrabold">
            <span aria-hidden="true" className="grid size-9 -rotate-6 place-items-center rounded-[10px] border-[3px] border-[#fff] bg-primary text-base text-on-primary">Y</span>
            Sticker Studio
          </p>
          <p className="m-0 text-sm opacity-75">One sticker email a month. New packs, no spam.</p>
          <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="footer-email" className="sr-only">Email</label>
            <Input id="footer-email" type="email" placeholder="you@example.com" className="border-[#fff6e9]/30 bg-[#fff6e9]/10 text-[#fff6e9] placeholder:text-[#fff6e9]/55" />
            <Button type="submit" variant="sunny">Join</Button>
          </form>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h3 className="m-0 mb-3 font-display text-sm font-extrabold uppercase tracking-[0.12em] text-[#ffc531]">{c.title}</h3>
            <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
              {c.links.map((l) => (
                <li key={l}>
                  <a href="#" className="opacity-80 hover:underline hover:opacity-100">{l}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-[#fff6e9]/25 pt-5 text-xs opacity-70">
        <p className="m-0">© 2026 Sticker Studio. Printed with love.</p>
        <p className="m-0 flex gap-4"><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Cookies</a></p>
      </div>
    </footer>
  );
}
