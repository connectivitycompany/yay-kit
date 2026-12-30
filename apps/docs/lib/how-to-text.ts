import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** The contributing guide is the same file GitHub shows. */
const fileOf = (slug: string) => (slug === "contributing" ? join(process.cwd(), "..", "..", "CONTRIBUTING.md") : join(process.cwd(), "guides", `${slug}.md`));

export const howToFile = (slug: string) => (slug === "contributing" ? "CONTRIBUTING.md" : `apps/docs/guides/${slug}.md`);
export const howToText = async (slug: string) => (await readFile(fileOf(slug), "utf8")).replace(/^# .*\n+/, "").trim();
