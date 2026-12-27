import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { ThemeBuilder } from "@/components/theme-builder";
import { PageHero } from "@/components/page-hero";

const description = "Pick a YaYKit palette or season, or build your own: live preview, contrast and colour-blind checks, CSS to copy.";

export const metadata: Metadata = {
  title: "Themes",
  description,
  alternates: { canonical: "/themes" },
  openGraph: { siteName: "YaYKit", type: "website", title: "Themes · YaYKit", description, url: "/themes" },
  twitter: { card: "summary_large_image", title: "Themes · YaYKit", description },
};

export default function ThemesPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="isolate mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 pb-24 sm:px-8">
        <PageHero label="11 palettes" title="Themes">
          Eleven palettes, five seasons and four shapes, including a strict Black &amp; White and four from the 2026 trend colours — or mix your own. See every shade on <a href="/colors" className="font-semibold text-fg underline underline-offset-4">Colors</a>. Every change is checked for readability and colour-blind safety as you go.
        </PageHero>
        <ThemeBuilder />
      </main>
    </div>
  );
}
