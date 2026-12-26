import { allEntries } from "./catalog";

/** Parts whose docs live under a different page. */
const ALIASES: Record<string, string> = { "link-box": "link-overlay", "confetti-button": "confetti" };

/** Which kit components some source imports, linked to their docs pages. */
export const componentsUsed = (...sources: string[]) => {
  const names = sources
    .flatMap((src) => [...src.matchAll(/import\s*\{([^}]*)\}\s*from\s*"@yaykit\/ui"/g)].map((m) => m[1]!))
    .flatMap((list) => list.split(","))
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith("type ") && /^[A-Z]/.test(s));
  const seen = new Set<string>();
  const out: { name: string; slug: string }[] = [];
  for (const n of names) {
    const kebab = n.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
    const entry =
      allEntries.find((e) => e.slug === (ALIASES[kebab] ?? kebab)) ??
      allEntries
        .filter((e) => e.status === "ready" && kebab.startsWith(`${e.slug}-`))
        .sort((a, b) => b.slug.length - a.slug.length)[0];
    if (entry && !seen.has(entry.slug)) {
      seen.add(entry.slug);
      out.push({ name: entry.name, slug: entry.slug });
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
};
