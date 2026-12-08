import type { MetadataRoute } from "next";
import { allBlocks } from "@/lib/blocks";
import { allEntries } from "@/lib/catalog";
import { allTemplates } from "@/lib/templates";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/components`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/blocks`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/getting-started`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/mcp`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/themes`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/colors`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/templates`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...allTemplates.map((t) => ({
      url: `${SITE_URL}/templates/${t.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...allBlocks.map((b) => ({
      url: `${SITE_URL}/blocks/${b.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...allEntries.map((e) => ({
      url: `${SITE_URL}/components/${e.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: e.status === "ready" ? 0.7 : 0.3,
    })),
  ];
}
