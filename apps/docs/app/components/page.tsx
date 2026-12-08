import type { Metadata } from "next";
import { Album } from "@/components/album";
import { catalog, counts } from "@/lib/catalog";
import { COMPONENTS_DESCRIPTION } from "@/lib/site";
import { PageHero } from "@/components/page-hero";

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
    <div className="flex flex-col gap-12">
      <PageHero
        label={`${counts.ready} ready to use`}
        title="The sticker album"
        extra={
          <div className="flex w-full max-w-sm flex-col gap-2.5">
            <div className="flex items-baseline justify-between font-display font-bold">
              <span>
                <span className="text-2xl font-extrabold tracking-tight">{counts.ready}</span>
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
              className="h-4 overflow-hidden rounded-pill border-[3px] border-edge bg-sunken shadow-sticker"
            >
              <div className="h-full rounded-pill bg-success" style={{ width: `${pct}%` }} />
            </div>
          </div>
        }
      >
        Every component in YaYKit. The ones you can use today are stuck in. The dashed slots are what we&rsquo;re building next.
      </PageHero>

      <Album catalog={catalog} />
    </div>
  );
}
