import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { ThemeBuilder } from "@/components/theme-builder";

const description = "Pick a YaYKit palette or build your own: live preview, contrast and colour-blind checks, and CSS to copy.";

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
      <SiteHeader wide sticky />
      <main className="isolate mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 pb-24 sm:px-8">
        <header className="flex flex-col gap-4 pt-2">
          <h1 className="m-0 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">Themes</h1>
          <p className="m-0 max-w-[60ch] text-lg leading-relaxed text-fg-muted">Ten palettes, calm or sticker-shaped, including Sage and four from the 2026 trend colours — or mix your own. See every shade on <a href="/colors" className="font-semibold text-fg underline underline-offset-4">Colors</a>. Every change is checked for readability and colour-blind safety as you go.</p>
        </header>
        <ThemeBuilder />
      </main>
    </div>
  );
}
