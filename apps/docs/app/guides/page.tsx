import Link from "next/link";
import { LinkBox, LinkOverlay } from "@yaykit/ui";
import { GuidePage, guideMetadata } from "@/components/guide-page";
import { howToGroups } from "@/lib/how-tos";

export const metadata = guideMetadata("Guides", "Install YaYKit in your framework, change how it looks, build forms, test your app and more.", "/guides");

const GuidesPage = () => (
  <GuidePage wide href="/guides" label="Guides" title="How do I…?" lead="Short guides with code you can copy. We ran every install guide in a fresh project first.">
    {howToGroups.map(({ title, blurb, items }) => (
      <section key={title} aria-labelledby={title} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 id={title} className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">{title}</h2>
          <p className="m-0 text-sm text-fg-muted">{blurb}</p>
        </div>
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ slug, title: name, description }) => (
            <li key={slug}>
              <LinkBox className="flex h-full flex-col gap-1 rounded-[14px] border-2 border-line bg-surface px-4 py-3.5 transition-colors duration-300 hover:border-fg-muted/60">
                <LinkOverlay asChild>
                  <Link href={`/guides/${slug}`} prefetch={false} className="font-display text-lg font-extrabold">{name}</Link>
                </LinkOverlay>
                <span className="text-sm leading-relaxed text-fg-muted">{description}</span>
              </LinkBox>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </GuidePage>
);

export default GuidesPage;
