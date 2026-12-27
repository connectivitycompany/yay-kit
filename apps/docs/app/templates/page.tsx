import { NewLabel } from "@/components/new-label";
import type { Metadata } from "next";
import Link from "next/link";
import { LinkBox, LinkOverlay } from "@yaykit/ui";
import { BlurIn } from "@/components/blur-in";
import { TemplateMiniature } from "@/components/template-frame";
import { TEMPLATES_DESCRIPTION } from "@/lib/site";
import { allTemplates, demoPath, templateCatalog } from "@/lib/templates";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = {
  title: "Templates",
  description: TEMPLATES_DESCRIPTION,
  alternates: { canonical: "/templates" },
  openGraph: { siteName: "YaYKit", type: "website", title: "Templates · YaYKit", description: TEMPLATES_DESCRIPTION, url: "/templates" },
  twitter: { card: "summary_large_image", title: "Templates · YaYKit", description: TEMPLATES_DESCRIPTION },
};

export default function TemplatesIndex() {
  return (
    <div className="flex flex-col gap-12">
      <PageHero label={`${allTemplates.length} templates`} title="Templates">
        Whole multi-page sites to start a project from. Every template is a folder of normal Next.js routes that only imports from @yaykit/ui — try the live demo, then copy the folder into your app.
      </PageHero>
      {templateCatalog.map((cat) => (
        <section key={cat.id} id={cat.id} aria-labelledby={`${cat.id}-title`} className="flex scroll-mt-6 flex-col gap-5">
          <div className="flex items-baseline gap-3">
            <h2 id={`${cat.id}-title`} className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">{cat.title}</h2>
            <p className="m-0 text-sm text-fg-muted">{cat.blurb}</p>
          </div>
          <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-2">
            {cat.items.map((item, i) => (
              <li key={item.slug}>
                <BlurIn order={i % 2} className="h-full">
                  <LinkBox className="group flex h-full flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker transition-[box-shadow] duration-(--yay-duration-base) ease-pop hover:shadow-sticker-lift">
                    <div className="border-b-2 border-dashed border-line bg-sunken">
                      <TemplateMiniature src={demoPath(item.slug)} title={`${item.name} preview`} />
                    </div>
                    <div className="flex flex-col gap-1 p-5">
                      <span className="flex items-center gap-2"><LinkOverlay asChild>
                        <Link href={`/templates/${item.slug}`} className="font-display text-lg font-extrabold">{item.name}</Link>
                      </LinkOverlay><NewLabel href={`/templates/${item.slug}`} /></span>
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
