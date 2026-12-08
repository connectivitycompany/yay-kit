import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@yaykit/ui";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-5 px-5 pb-24 sm:px-8">
        <p className="m-0 font-mono text-sm font-bold text-primary">404</p>
        <h1 className="m-0 font-display text-5xl font-semibold tracking-[-0.04em] sm:text-6xl">This page peeled off.</h1>
        <p className="m-0 text-lg text-fg-muted">It may have moved, or the link has a typo.</p>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/">Back home</Link>
          </Button>
          <Button variant="paper" asChild>
            <Link href="/components">Browse components</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
