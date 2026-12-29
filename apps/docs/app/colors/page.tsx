import type { Metadata } from "next";
import { ColorGenerator } from "@/components/color-generator";
import { ColorsView } from "@/components/colors-view";
import { SiteHeader } from "@/components/site-header";
import { PageHero } from "@/components/page-hero";

const description = "Make an accessible colour system from one brand colour, or copy 13 ramps with contrast grades and two ready-made palettes.";

export const metadata: Metadata = {
  title: "Colors",
  description,
  alternates: { canonical: "/colors" },
  openGraph: { siteName: "YaYKit", type: "website", title: "YaYKit | Colors", description, url: "/colors" },
  twitter: { card: "summary_large_image", title: "YaYKit | Colors", description },
};

const ColorsPage = () => (
  <div className="flex min-h-dvh flex-col">
    <SiteHeader />
    <main className="isolate mx-auto flex w-full max-w-6xl flex-col gap-14 px-5 pb-24 sm:px-8">
      <PageHero label="13 ramps" title="Colors">
        Make a whole colour system from one colour, or start from thirteen ramps built from this year&apos;s trend colours. Every swatch shows the text colour that reads best on it and its WCAG grade. Click a swatch to copy it.
      </PageHero>
      <ColorGenerator />
      <ColorsView />
    </main>
  </div>
);

export default ColorsPage;
