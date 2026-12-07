import type { Metadata } from "next";
import Link from "next/link";
import { LinkBox, LinkOverlay } from "@yaykit/ui";
import { ScaledPreview } from "@/components/scaled-preview";
import { blockComponents } from "@/lib/block-components";
import { allBlocks, blockCatalog } from "@/lib/blocks";
import { BLOCKS_DESCRIPTION } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blocks",
  description: BLOCKS_DESCRIPTION,
  alternates: { canonical: "/blocks" },
  openGraph: { siteName: "YaYKit", type: "website", title: "Blocks · YaYKit", description: BLOCKS_DESCRIPTION, url: "/blocks" },
  twitter: { card: "summary_large_image", title: "Blocks · YaYKit", description: BLOCKS_DESCRIPTION },
};

export default function BlocksIndex() {
  return (
    <div className="flex flex-col gap-12 pt-2">
      <header className="flex flex-col gap-4">
        <h1 className="m-0 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">Blocks</h1>
        <p className="m-0 max-w-[60ch] text-lg leading-relaxed text-fg-muted text-pretty">
          Whole page sections made only from YaYKit components. Pick one, open the Code tab, copy the file into your app and
          change the words. {allBlocks.length} blocks so far.
        </p>
      </header>

      {blockCatalog.map((cat) => (
        <section key={cat.id} id={cat.id} aria-labelledby={`${cat.id}-title`} className="flex scroll-mt-6 flex-col gap-5">
          <div className="flex items-baseline gap-3">
            <h2 id={`${cat.id}-title`} className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">{cat.title}</h2>
            <p className="m-0 text-sm text-fg-muted">{cat.blurb}</p>
          </div>
          <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-2">
            {cat.items.map((item) => {
              const Block = blockComponents[item.slug]!;
              return (
                <li key={item.slug}>
                  {/* a stretched link: the preview holds real buttons and links, so it can't sit inside an <a> */}
                  <LinkBox className="group flex h-full flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker transition-[translate,rotate,box-shadow] duration-(--yay-duration-base) ease-pop hover:-translate-y-1 hover:-rotate-[0.4deg] hover:shadow-sticker-lift motion-reduce:hover:translate-y-0 motion-reduce:hover:rotate-0">
                    <div className="border-b-2 border-dashed border-line bg-sunken">
                      <ScaledPreview>
                        <Block />
                      </ScaledPreview>
                    </div>
                    <div className="flex flex-col gap-1 p-5">
                      <LinkOverlay asChild>
                        <Link href={`/blocks/${item.slug}`} className="font-display text-lg font-extrabold">
                          {item.name}
                        </Link>
                      </LinkOverlay>
                      <span className="text-sm text-fg-muted">{item.description}</span>
                    </div>
                  </LinkBox>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
