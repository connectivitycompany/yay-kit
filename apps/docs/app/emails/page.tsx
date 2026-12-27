import type { Metadata } from "next";
import Link from "next/link";
import { LinkBox, LinkOverlay } from "@yaykit/ui";
import { BlurIn } from "@/components/blur-in";
import { PageHero } from "@/components/page-hero";
import { SiteHeader } from "@/components/site-header";
import { TemplateMiniature } from "@/components/template-frame";
import { emailCatalog } from "@/lib/email-catalog";
import { emailDemo } from "@/lib/emails";

const description = "Free email templates in your theme's colours: receipt, welcome, password reset and team invite. Works with any sender.";

export const metadata: Metadata = {
  title: "Emails",
  description,
  alternates: { canonical: "/emails" },
  openGraph: { siteName: "YaYKit", type: "website", title: "Emails · YaYKit", description, url: "/emails" },
  twitter: { card: "summary_large_image", title: "Emails · YaYKit", description },
};

export default function EmailsPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="isolate mx-auto flex w-full max-w-6xl flex-col gap-12 px-5 pb-24 sm:px-8">
        <PageHero label={`${emailCatalog.length} emails`} title="Post worth opening">
          The emails every app sends, in your theme&rsquo;s colours. Each one is a small function with nothing to install, so it works with whatever sends your post.
        </PageHero>
        <ul className="m-0 grid list-none gap-8 p-0 sm:grid-cols-2">
          {emailCatalog.map((e, i) => (
            <li key={e.slug}>
              <BlurIn order={i % 2} className="h-full">
                <LinkBox className="group flex h-full flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker transition-[box-shadow] duration-(--yay-duration-base) ease-pop hover:shadow-sticker-lift">
                  <div className="border-b-2 border-dashed border-line bg-sunken">
                    <TemplateMiniature src={emailDemo(e.slug)} title={`${e.name} email preview`} width={640} height={560} />
                  </div>
                  <div className="flex flex-col gap-1 p-5">
                    <LinkOverlay asChild>
                      <Link href={`/emails/${e.slug}`} prefetch={false} className="font-display text-xl font-extrabold">{e.name}</Link>
                    </LinkOverlay>
                    <span className="text-fg-muted">{e.description}</span>
                  </div>
                </LinkBox>
              </BlurIn>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
