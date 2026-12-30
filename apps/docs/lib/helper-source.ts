import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { helperCalls } from "./helper-calls-text";
import { REPO_URL } from "./site";
import { readSources } from "./ui-source";

const SOURCE = `${REPO_URL}/blob/main/packages/ui/src`;

let sources: ReturnType<typeof readSources> | undefined;

/** Only small files of their own can be copied without bringing half the kit along. */
const standsAlone = (file: string) => file.startsWith("hooks/") || file.startsWith("lib/") || file === "components/motion/hooks.ts";

/** One function out of a bigger file, with the comment above it. */
const cut = (code: string, name: string) => {
  const lines = code.split("\n");
  let start = lines.findIndex((line) => line.startsWith(`export const ${name} `));
  let end = start;
  // everything inside is indented, so it goes on until something new starts at the edge
  while (end < lines.length - 1 && /^(\s|[})\]]|$)/.test(lines[end + 1]!)) end += 1;
  if (lines[start - 1]?.trimEnd().endsWith("*/")) do start -= 1; while (!lines[start]!.startsWith("/**"));
  return lines.slice(start, end + 1).join("\n").trim();
};

/** Calls as a file that runs: everything they use is imported, types too. */
const withImports = (name: string, text: string, owner: Record<string, string>) => {
  const bare = text.replace(/"(?:[^"\\]|\\.)*"/g, "");
  const values = [...bare.matchAll(/\b([a-z]\w*)\(/g)].map(([, used]) => used!).filter((used) => used in owner);
  const types = [...bare.matchAll(/(?:: |satisfies )([A-Z]\w+)/g)].map(([, used]) => `type ${used}`);
  return `import { ${[...new Set([name, ...values, ...types])].join(", ")} } from "@yaykit/ui";\n\n${text}`;
};

/** Where a helper lives, its code, and an example to copy. */
export const helperSource = async (slug: string, name: string) => {
  const { code, owner, filesFor } = await (sources ??= readSources());
  const file = owner[name];
  if (!file) throw new Error(`Can't find ${name} in packages/ui/src`);
  const importLine = `import { ${name} } from "@yaykit/ui";`;
  const files = filesFor(importLine);
  const example = await readFile(join(process.cwd(), "helpers", `${slug}.tsx`), "utf8").catch(() => null);
  return {
    file,
    files,
    importLine,
    example,
    /** Written as code, for people and AI tools who read instead of click. */
    usage: example ?? withImports(name, (await helperCalls(slug)).join("\n"), owner),
    own: file.startsWith("hooks/") ? code[file]!.trim() : cut(code[file]!, name),
    whole: file.startsWith("hooks/"),
    copies: files.every(standsAlone),
    link: `${SOURCE}/${file}`,
    /** Other files the copy brings along. */
    along: files.filter((path) => path !== file).map((path) => ({ name: path.split("/").pop()!, href: `${SOURCE}/${path}` })),
  };
};
