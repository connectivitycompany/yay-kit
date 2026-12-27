import { NewLabel } from "@/components/new-label";
import type { Metadata } from "next";
import Link from "next/link";
import { LinkBox, LinkOverlay } from "@yaykit/ui";
import { PageHero } from "@/components/page-hero";
import { BlurIn } from "@/components/blur-in";
import { TemplateMiniature } from "@/components/template-frame";
import { allSections, sectionCatalog, sectionDemo } from "@/lib/sections";

const description = "Original React page sections: openings, features, prices, contact forms and footers. Each one is a single file to copy.";

export const metadata: Metadata = {
  title: "Sections",
  description,
  alternates: { canonical: "/sections" },
  openGraph: { siteName: "YaYKit", type: "website", title: "Sections · YaYKit", description, url: "/sections" },
  twitter: { card: "summary_large_image", title: "Sections · YaYKit", description },
};

export default function SectionsIndex() {
  return (
    <div className="flex flex-col gap-12">
      <PageHero label={`${allSections.length} sections`} title="Page parts with a trick">
        Tickets that tear, tags that swing and a form that gets a postmark. Each section is one file. Copy it, change the words at the top, done.
      </PageHero>
      {sectionCatalog.map((cat) => (
        <section key={cat.id} id={cat.id} aria-labelledby={`${cat.id}-title`} className="flex scroll-mt-20 flex-col gap-5">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 id={`${cat.id}-title`} className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">{cat.title}</h2>
            <p className="m-0 text-sm text-fg-muted">{cat.blurb}</p>
          </div>
          <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-2">
            {cat.items.map((item, i) => (
              <li key={item.slug}>
                <BlurIn order={i % 2} className="h-full">
                  <LinkBox className="group flex h-full flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker transition-[box-shadow] duration-(--yay-duration-base) ease-pop hover:shadow-sticker-lift">
                    <div className="border-b-2 border-dashed border-line bg-sunken">
                      <TemplateMiniature src={sectionDemo(item.slug)} title={`${item.name} preview`} height={760} />
                    </div>
                    <div className="flex flex-col gap-1 p-5">
                      <span className="flex items-center gap-2"><LinkOverlay asChild>
                        <Link href={`/sections/${item.slug}`} prefetch={false} className="font-display text-lg font-extrabold">{item.name}</Link>
                      </LinkOverlay><NewLabel href={`/sections/${item.slug}`} /></span>
                      <span className="text-sm text-fg-muted">{item.description}</span>
                    </div>
                  </LinkBox>
                </BlurIn>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
