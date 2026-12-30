import type { Metadata } from "next";
import { HelperGallery } from "@/components/helper-gallery";
import { PageHero } from "@/components/page-hero";
import { allHelpers, helperCatalog, hookCount } from "@/lib/helpers";

const description = `${hookCount} React hooks and ${allHelpers.length - hookCount} small functions for dates, prices, forms and color. Typed, tested and free.`;

export const metadata: Metadata = {
  title: "Helpers",
  description,
  alternates: { canonical: "/helpers" },
  openGraph: { siteName: "YaYKit", type: "website", title: "YaYKit | Helpers", description, url: "/helpers" },
  twitter: { card: "summary_large_image", title: "YaYKit | Helpers", description },
};

const HelpersIndex = () => (
  <div className="flex flex-col gap-12">
    <PageHero label={`${allHelpers.length} helpers`} title="The code between the pieces">
      React hooks and small functions for the things every app needs. Try one on its page, then import it or copy its file.
    </PageHero>
    <HelperGallery catalog={helperCatalog} />
  </div>
);

export default HelpersIndex;
