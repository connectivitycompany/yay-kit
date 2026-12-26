import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

export interface Release {
  /** e.g. ["ui 0.2.0", "mcp 0.3.0"]; empty for changes that aren't out yet. */
  versions: string[];
  notes: string[];
}

const root = join(process.cwd(), "..", "..");

/** Changesets writes "- abc1234: First line\n\n  more, indented by two". */
const notesIn = (body: string) =>
  body
    .split(/^- /m)
    .slice(1)
    .map((n) => n.replace(/^[0-9a-f]{7,}: /, "").replace(/\n#+ [\s\S]*$/, "").replace(/^ {2}/gm, "").trim())
    .filter((n) => n && !n.startsWith("Updated dependencies") && !/^@yaykit\/\S+@/.test(n));

/** Notes waiting for the next release: one Markdown file each. */
export const upcoming = async () => {
  const dir = join(root, ".changeset");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".md") && f !== "README.md").sort();
  return Promise.all(files.map(async (f) => (await readFile(join(dir, f), "utf8")).replace(/^---[\s\S]*?---\s*/, "").trim()));
};

/** Every release, newest first. Packages that shipped the same notes together share one entry. */
export const releases = async (): Promise<Release[]> => {
  const byPackage = await Promise.all(
    ["ui", "tokens", "mcp"].map(async (pkg) => {
      const md = await readFile(join(root, "packages", pkg, "CHANGELOG.md"), "utf8");
      return md.split(/^## /m).slice(1).map((part) => ({ version: `${pkg} ${part.slice(0, part.indexOf("\n")).trim()}`, notes: notesIn(part) }));
    }),
  );
  const out: (Release & { age: number })[] = [];
  for (const list of byPackage)
    list.forEach((r, age) => {
      if (!r.notes.length) return;
      const twin = out.find((o) => o.notes.join() === r.notes.join());
      if (twin) twin.versions.push(r.version);
      else out.push({ versions: [r.version], notes: r.notes, age });
    });
  return out.sort((a, b) => a.age - b.age);
};
