import type { Metadata } from "next";
import { ColorGenerator } from "@/components/color-generator";
import { ColorsView } from "@/components/colors-view";
import { SiteHeader } from "@/components/site-header";
import { PageHero } from "@/components/page-hero";

const description = "YaYKit colours: make a full accessible system from one brand colour, 13 ramps from 25 to 950 with contrast grades, four 2026 palettes, the 2026 colours of the year and the S/S 26 trend colours.";

export const metadata: Metadata = {
  title: "Colors",
  description,
  alternates: { canonical: "/colors" },
  openGraph: { siteName: "YaYKit", type: "website", title: "Colors · YaYKit", description, url: "/colors" },
  twitter: { card: "summary_large_image", title: "Colors · YaYKit", description },
};

export default function ColorsPage() {
  return (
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
}
