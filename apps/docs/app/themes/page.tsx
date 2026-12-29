import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { ThemeBuilder } from "@/components/theme-builder";
import { PageHero } from "@/components/page-hero";

const description = "Pick a YaYKit style, palette or shape, or build your own, with contrast and colour-blind checks and CSS to copy.";

export const metadata: Metadata = {
  title: "Themes",
  description,
  alternates: { canonical: "/themes" },
  openGraph: { siteName: "YaYKit", type: "website", title: "YaYKit | Themes", description, url: "/themes" },
  twitter: { card: "summary_large_image", title: "YaYKit | Themes", description },
};

const ThemesPage = () => (
  <div className="flex min-h-dvh flex-col">
    <SiteHeader />
    <main className="isolate mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 pb-24 sm:px-8">
      <PageHero label="8 styles, 8 palettes" title="Themes">
        Click a style, a palette or a shape and this whole site changes. Or change the colours yourself and compare before and after.
      </PageHero>
      <ThemeBuilder />
    </main>
  </div>
);

export default ThemesPage;
