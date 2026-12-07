import type { Metadata } from "next";
import Link from "next/link";
import { BASE, blogName } from "./_lib/config";

export const metadata: Metadata = { title: { absolute: blogName, template: `%s · ${blogName}` } };

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <header className="border-b-2 border-dashed border-line">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href={BASE} className="font-display text-xl font-extrabold tracking-[-0.03em]">
            The Sticky <span className="inline-block -rotate-3 rounded-[8px] bg-accent px-1.5 text-on-accent">Note</span>
          </Link>
          <nav aria-label="Main" className="flex gap-4 text-sm font-semibold">
            <Link href={BASE} className="hover:underline">Posts</Link>
            <a href="#subscribe" className="hover:underline">Subscribe</a>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-12 pb-24 sm:px-8">{children}</main>
      <footer className="border-t-2 border-dashed border-line">
        <p className="mx-auto m-0 max-w-5xl px-5 py-8 pb-20 text-sm text-fg-muted sm:px-8">© 2026 {blogName}. Written by people who love stickers.</p>
      </footer>
    </div>
  );
}
