import type { Metadata } from "next";
import { Album } from "@/components/album";
import { catalog, counts } from "@/lib/catalog";
import { COMPONENTS_DESCRIPTION } from "@/lib/site";

export const metadata: Metadata = {
  title: "Components",
  description: COMPONENTS_DESCRIPTION,
  alternates: { canonical: "/components" },
  openGraph: { siteName: "YaYKit", type: "website", title: "Components · YaYKit", description: COMPONENTS_DESCRIPTION, url: "/components" },
  twitter: { card: "summary_large_image", title: "Components · YaYKit", description: COMPONENTS_DESCRIPTION },
};

export default function ComponentsIndex() {
  const pct = Math.round((counts.ready / counts.total) * 100);
  return (
    <div className="flex flex-col gap-12 pt-2">
      <header className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <div className="flex flex-col gap-4">
          <h1 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-balance">
            The sticker album
          </h1>
          <p className="max-w-[58ch] text-lg leading-relaxed text-fg-muted text-pretty">
            Every component in YaYKit. The ones you can use today are stuck in. The dashed slots are
            what we&rsquo;re building next.
          </p>
        </div>

        {/* collection meter */}
        <div className="flex w-full flex-col gap-2.5 md:w-72">
          <div className="flex items-baseline justify-between font-display font-bold">
            <span>
              <span className="text-3xl font-extrabold tracking-tight">{counts.ready}</span>
              <span className="text-fg-muted"> / {counts.total} collected</span>
            </span>
            <span className="text-sm text-fg-muted">{pct}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Components ready"
            aria-valuemin={0}
            aria-valuemax={counts.total}
            aria-valuenow={counts.ready}
            className="h-5 overflow-hidden rounded-pill border-[3px] border-edge bg-sunken shadow-sticker"
          >
            <div className="h-full rounded-pill bg-success" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </header>

      <Album catalog={catalog} />
    </div>
  );
}
