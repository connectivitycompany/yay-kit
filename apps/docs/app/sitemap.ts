import type { MetadataRoute } from "next";
import { allEntries } from "@/lib/catalog";
import { allTemplates } from "@/lib/templates";
import { allScreens } from "@/lib/screens";
import { allSections } from "@/lib/sections";
import { emailCatalog } from "@/lib/email-catalog";
import { guides } from "@/lib/guides";
import { howTos } from "@/lib/how-tos";
import { allHelpers } from "@/lib/helpers";
import { SITE_URL } from "@/lib/site";

const sitemap = (): MetadataRoute.Sitemap => {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/primitives`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/themes`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/colors`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/templates`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...guides.map((g) => ({ url: `${SITE_URL}${g.href}`, lastModified: now, changeFrequency: "monthly" as const, priority: g.href === "/getting-started" ? 0.8 : 0.6 })),
    ...howTos.map((h) => ({ url: `${SITE_URL}/guides/${h.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/sections`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...allSections.map((s) => ({ url: `${SITE_URL}/sections/${s.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/helpers`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...allHelpers.map((h) => ({ url: `${SITE_URL}/helpers/${h.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${SITE_URL}/ui`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...allScreens.map((s) => ({ url: `${SITE_URL}/ui/${s.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/emails`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...emailCatalog.map((e) => ({ url: `${SITE_URL}/emails/${e.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...allTemplates.map((t) => ({
      url: `${SITE_URL}/templates/${t.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...allEntries.map((e) => ({
      url: `${SITE_URL}/primitives/${e.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: e.status === "ready" ? 0.7 : 0.3,
    })),
  ];
};

export default sitemap;
