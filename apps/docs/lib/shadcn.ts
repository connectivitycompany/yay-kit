import ui from "../../../packages/ui/package.json";
import { allEntries } from "./catalog";
import { docsBySlug } from "./doc-text";
import { helperSource } from "./helper-source";
import { allHelpers, isHook } from "./helpers";
import { SITE_URL } from "./site";
import { readSources } from "./ui-source";

/** Where the files land. The same folder as `npx @yaykit/mcp add`, so both ways give the same project. */
const FOLDER = "components/yaykit";
/** Files the copied code imports from npm. React itself is already there. */
const PEERS = Object.entries(ui.dependencies);

/**
 * shadcn/ui already has an "accent", a pale hover grey. YaYKit's accent is a strong colour with text
 * on it, so copied files call it "highlight" and both keep working side by side.
 */
const forShadcn = (path: string, code: string) => {
  const renamed = code.replace(/(?<=\b(?:bg|text|border|border-[a-z]|fill|stroke|outline|ring|from|via|to|decoration|divide|caret|shadow)-(?:on-)?)accent(?=-hover\b|(?![\w-]))/g, "highlight");
  return path === "lib/cn.ts" ? renamed.replace(/"(on-)?accent(-hover)?"/g, '"$1highlight$2"') : renamed;
};

const once = <T>(make: () => Promise<T>) => {
  let made: Promise<T> | undefined;
  return () => (made ??= make());
};

const sources = once(readSources);
const docs = once(docsBySlug);

const importedFrom = (importLine: string, owner: Record<string, string>) => {
  const names = [...importLine.matchAll(/import\s*\{([^}]*)\}/g)].flatMap((m) => m[1]!.split(",").map((x) => x.trim())).filter((x) => x && !x.startsWith("type "));
  const byFile = new Map<string, string[]>();
  for (const n of names) if (owner[n]) byFile.set(owner[n], [...(byFile.get(owner[n]) ?? []), n]);
  return [...byFile].map(([file, own]) => `import { ${own.join(", ")} } from "@/${FOLDER}/${file.replace(/\.tsx?$/, "")}";`).join("\n");
};

/** One primitive as a shadcn registry item, or null when it has no source of its own. */
const shadcnItem = async (slug: string) => {
  const entry = allEntries.find((e) => e.slug === slug && e.status === "ready");
  const importLine = (await docs())[slug]?.importLine;
  if (!entry || !importLine) return null;
  const { code, owner, filesFor } = await sources();
  const files = filesFor(importLine);
  if (!files.length) return null;
  const all = files.map((f) => code[f]!).join("\n");
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: slug,
    type: "registry:component",
    title: entry.name,
    description: entry.description,
    dependencies: [...PEERS.filter(([name]) => all.includes(`from "${name}"`)).map(([name, range]) => `${name}@${range}`), `${ui.name}@^${ui.version}`],
    css: { '@import "@yaykit/ui/shadcn.css"': {} },
    files: files.map((path) => ({
      path: `${FOLDER}/${path}`,
      type: path.startsWith("lib/") ? "registry:lib" : "registry:component",
      target: `${FOLDER}/${path}`,
      content: forShadcn(path, code[path]!),
    })),
    docs: `${importedFrom(importLine, owner)}\n\nExamples and props: ${SITE_URL}/primitives/${slug}`,
  };
};

/** A hook or function as a registry item. It brings no styles and no package, only its own small files. */
const helperItem = async (slug: string) => {
  const entry = allHelpers.find((e) => e.slug === slug);
  if (!entry) return null;
  const { copies, files, importLine } = await helperSource(slug, entry.name);
  if (!copies) return null;
  const { code, owner } = await sources();
  const typeOf = (path: string) => (path.startsWith("hooks/") ? "registry:hook" : "registry:lib");
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: slug,
    type: isHook(entry.name) ? "registry:hook" : "registry:lib",
    title: entry.name,
    description: entry.description,
    dependencies: PEERS.filter(([name]) => files.some((path) => code[path]!.includes(`from "${name}"`))).map(([name, range]) => `${name}@${range}`),
    files: files.map((path) => ({ path: `${FOLDER}/${path}`, type: typeOf(path), target: `${FOLDER}/${path}`, content: code[path]! })),
    docs: `${importedFrom(importLine, owner)}\n\nAn example: ${SITE_URL}/helpers/${slug}`,
  };
};

/** A primitive or a helper. */
export const registryItem = async (slug: string) => (await shadcnItem(slug)) ?? helperItem(slug);

export const shadcnSlugs = async () => {
  const items = await Promise.all([...allEntries, ...allHelpers].map(async ({ slug }) => ((await registryItem(slug)) ? slug : null)));
  return items.filter((slug) => slug !== null);
};

/** The list of everything, for tools that browse a registry. */
export const shadcnIndex = async () => {
  const items = await Promise.all((await shadcnSlugs()).map(registryItem));
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "yaykit",
    homepage: SITE_URL,
    items: items.flatMap((item) => (item ? [{ ...item, $schema: undefined, docs: undefined, files: item.files.map(({ content: _, ...file }) => file) }] : [])),
  };
};
