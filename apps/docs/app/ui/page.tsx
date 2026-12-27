import { NewLabel } from "@/components/new-label";
import type { Metadata } from "next";
import Link from "next/link";
import { LinkBox, LinkOverlay } from "@yaykit/ui";
import { PageHero } from "@/components/page-hero";
import { BlurIn } from "@/components/blur-in";
import { TemplateMiniature } from "@/components/template-frame";
import { allScreens, screenCatalog, screenDemo } from "@/lib/screens";

const description = "Original React app screens for money, health, home, travel and work. Each one works on a phone and is a single file to copy.";

export const metadata: Metadata = {
  title: "UI screens",
  description,
  alternates: { canonical: "/ui" },
  openGraph: { siteName: "YaYKit", type: "website", title: "UI screens · YaYKit", description, url: "/ui" },
  twitter: { card: "summary_large_image", title: "UI screens · YaYKit", description },
};

export default function ScreensIndex() {
  return (
    <div className="flex flex-col gap-12">
      <PageHero label={`${allScreens.length} screens`} title="Apps you can handle">
        A jar that fills, a dial that winds, a fuse box that trips. Each screen is one working file. Copy it and put your own data at the top.
      </PageHero>
      {screenCatalog.map((cat) => (
        <section key={cat.id} id={cat.id} aria-labelledby={`${cat.id}-title`} className="flex scroll-mt-20 flex-col gap-5">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 id={`${cat.id}-title`} className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">{cat.title}</h2>
            <p className="m-0 text-sm text-fg-muted">{cat.blurb}</p>
          </div>
          <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-8 p-0 sm:gap-x-8 md:grid-cols-3">
            {cat.items.map((item, i) => (
              <li key={item.slug}>
                <BlurIn order={i % 3} className="h-full">
                  <LinkBox className="group flex h-full flex-col gap-4">
                    <div className="overflow-hidden rounded-[22px] border-4 border-fg bg-sunken shadow-sticker transition-[box-shadow] duration-(--yay-duration-base) ease-pop group-hover:shadow-sticker-lift sm:rounded-[30px] sm:border-6">
                      <TemplateMiniature src={screenDemo(item.slug)} title={`${item.name} preview`} width={390} height={780} />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="flex items-center gap-2"><LinkOverlay asChild>
                        <Link href={`/ui/${item.slug}`} prefetch={false} className="font-display text-lg font-extrabold">{item.name}</Link>
                      </LinkOverlay><NewLabel href={`/ui/${item.slug}`} /></span>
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
