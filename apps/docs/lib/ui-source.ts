import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

export const uiSrc = join(process.cwd(), "..", "..", "packages", "ui", "src");

/** Every source file of @yaykit/ui, and which of them a primitive needs. */
export const readSources = async () => {
  const files = (await readdir(uiSrc, { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile() && /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) && e.name !== "index.ts")
    .map((e) => join(e.parentPath, e.name));
  const code: Record<string, string> = {};
  const owner: Record<string, string> = {};
  for (const f of files) {
    const rel = relative(uiSrc, f);
    const src = await readFile(f, "utf8");
    code[rel] = src;
    for (const m of src.matchAll(/^export (?:function|const|class) (\w+)/gm)) owner[m[1]!] ??= rel;
  }
  const deps = (rel: string, seen = new Set<string>()): Set<string> => {
    if (seen.has(rel)) return seen;
    seen.add(rel);
    for (const m of code[rel]!.matchAll(/from "(\.{1,2}\/[^"]+)"/g)) {
      const base = join(rel, "..", m[1]!);
      const hit = [`${base}.tsx`, `${base}.ts`, join(base, "index.ts")].find((c) => code[c] !== undefined);
      if (hit) deps(hit, seen);
    }
    return seen;
  };
  /** The files behind an import line, the primitive's own first. */
  const filesFor = (importLine?: string) => {
    const names = [...(importLine ?? "").matchAll(/import\s*\{([^}]*)\}/g)].flatMap((m) => m[1]!.split(",").map((x) => x.trim()).filter((x) => x && !x.startsWith("type ")));
    const out = new Set<string>();
    for (const n of names) if (owner[n]) for (const f of deps(owner[n]!)) out.add(f);
    return [...out].sort((a, b) => (a.startsWith("components/") ? -1 : 1) - (b.startsWith("components/") ? -1 : 1) || a.localeCompare(b));
  };
  return { code, owner, filesFor };
};
