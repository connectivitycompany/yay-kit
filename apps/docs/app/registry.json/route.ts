import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { catalog } from "@/lib/catalog";
import { templateCatalog, templateInfo } from "@/lib/templates";
import { screenAliases, screenCatalog, screenDemo } from "@/lib/screens";
import { sectionAliases, sectionCatalog, sectionDemo } from "@/lib/sections";
import { ALIASES } from "@/lib/search";

export const dynamic = "force-static";

const root = process.cwd();
const uiSrc = join(root, "..", "..", "packages", "ui", "src");
const tokensSrc = join(root, "..", "..", "packages", "tokens", "src");

const exportedNames = async () => {
  const names = new Set<string>();
  const read = async (file: string) => {
    const src = await readFile(file, "utf8");
    for (const m of src.matchAll(/export\s*\{([^}]*)\}/g))
      for (const part of m[1]!.split(",")) {
        const n = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop()!.trim();
        if (n && !part.trim().startsWith("type ")) names.add(n);
      }
    for (const m of src.matchAll(/export \* from "\.\/([^"]+)"/g)) await read(join(file, "..", m[1]!, "index.ts"));
  };
  await read(join(uiSrc, "index.ts"));
  return [...names].sort();
};

const sourceMap = async () => {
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
  return { code, owner, deps };
};

const docsBySlug = async () => {
  const dir = join(root, "lib");
  const files = (await readdir(dir)).filter((f) => /^docs-.*\.tsx$/.test(f));
  type Prop = { name: string; type: string; default?: string; description: string };
  const out: Record<string, { importLine?: string; examples: string[]; a11y: string[]; props: Prop[]; propsFor?: string }> = {};
  const STR = String.raw`("(?:[^"\\]|\\.)*"|\x60[^\x60]*\x60)`;
  const propRe = new RegExp(String.raw`\{\s*name:\s*${STR},\s*type:\s*${STR}(?:,\s*default:\s*${STR})?,\s*description:\s*${STR}\s*,?\s*\}`, "g");
  const unq = (x?: string) => (x === undefined ? undefined : x.slice(1, -1).replace(/\\"/g, '"'));
  const propsIn = (chunk: string): Prop[] =>
    [...chunk.matchAll(propRe)].map((m) => ({ name: unq(m[1])!, type: unq(m[2])!, ...(m[3] ? { default: unq(m[3]) } : {}), description: unq(m[4])! }));
  for (const f of files) {
    const raw = await readFile(join(dir, f), "utf8");
    // shared lines such as `calmLine` are written once at the top of a file: put their text back in place
    const shared = Object.fromEntries([...raw.matchAll(/^const (\w+Line) = ("(?:[^"\\]|\\.)*");$/gm)].map((m) => [m[1]!, m[2]!]));
    const src = raw.replace(/^( *a11y: \[)(.*)(\],)$/gm, (_, a: string, b: string, c: string) => a + b.replace(/"(?:[^"\\]|\\.)*"|\b\w+Line\b/g, (w) => shared[w] ?? w) + c);
    const starts = [...src.matchAll(/^ {2}(?:"([a-z0-9-]+)"|([a-z0-9-]+)): (?:\{|one\()$/gm)];
    starts.forEach((m, i) => {
      const slug = m[1] ?? m[2]!;
      const chunk = src.slice(m.index!, starts[i + 1]?.index ?? src.length);
      const strings = (re: RegExp) => [...chunk.matchAll(re)].map((x) => x[1]!);
      if (m[0].endsWith("one(")) {
        const ticks = strings(/`([\s\S]*?)`/g);
        const a11yBlock = chunk.match(/\n\s*\[("(?:[^"\\]|\\.)*"(?:,\s*"(?:[^"\\]|\\.)*")*)\],\n/)?.[1] ?? "";
        if (!ticks[0]) return;
        out[slug] = { importLine: ticks[0], examples: ticks[1] ? [ticks[1].trim()] : [], a11y: [...a11yBlock.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((x) => x[1]!), props: propsIn(chunk) };
        return;
      }
      const importLine = chunk.match(/importLine: `([\s\S]*?)`,/)?.[1];
      if (!importLine) return;
      const examples = strings(/\bcode: `([\s\S]*?)`,/g).map((x) => x.trim());
      const a11yBlock = chunk.match(/a11y: \[([\s\S]*?)\],\n/)?.[1] ?? "";
      const a11y = [...a11yBlock.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((x) => x[1]!.replace(/\\"/g, '"'));
      const propsFor = chunk.match(/propsFor: "([^"]+)"/)?.[1];
      out[slug] = { importLine, examples, a11y, props: propsIn(chunk), ...(propsFor ? { propsFor } : {}) };
    });
  }
  return out;
};

const filesIn = async (dir: string) => {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  const paths = entries.filter((e) => e.isFile() && /\.(tsx?|css)$/.test(e.name)).map((e) => relative(dir, join(e.parentPath, e.name))).sort();
  return Promise.all(paths.map(async (path) => ({ path, code: await readFile(join(dir, path), "utf8") })));
};

export async function GET() {
  const docs = await docsBySlug();
  const exports = await exportedNames();
  const { code, owner, deps } = await sourceMap();
  const used = new Set<string>();
  const sourceFor = (importLine?: string) => {
    const names = [...(importLine ?? "").matchAll(/import\s*\{([^}]*)\}/g)].flatMap((m) => m[1]!.split(",").map((x) => x.trim()).filter((x) => x && !x.startsWith("type ")));
    const out = new Set<string>();
    for (const n of names) if (owner[n]) for (const f of deps(owner[n]!)) out.add(f);
    out.forEach((f) => used.add(f));
    return [...out].sort((a, b) => (a.startsWith("components/") ? -1 : 1) - (b.startsWith("components/") ? -1 : 1) || a.localeCompare(b));
  };
  const css = async (f: string) => readFile(join(tokensSrc, f), "utf8");
  const tokensCss = await css("tokens.css");
  const themesCss = await css("themes.css");
  const colorsCss = await css("colors.css");
  const components = catalog.flatMap((cat) =>
    cat.items.map((e) => ({
      slug: e.slug,
      name: e.name,
      description: e.description,
      category: cat.title,
      status: e.status,
      url: `/primitives/${e.slug}`,
      aliases: ALIASES[e.slug] ?? [],
      ...(docs[e.slug] ?? { examples: [], a11y: [], props: [] }),
      sourceFiles: sourceFor(docs[e.slug]?.importLine),
    })),
  );
  const templates = await Promise.all(
    templateCatalog.flatMap((cat) =>
      cat.items.map(async (e) => ({
        slug: e.slug,
        name: e.name,
        description: e.description,
        category: cat.title,
        url: `/templates/${e.slug}`,
        demo: `/demo/${e.slug}`,
        start: templateInfo[e.slug]?.start,
        files: await filesIn(join(root, "app", "(demos)", "demo", e.slug)),
      })),
    ),
  );
  const sections = await Promise.all(
    sectionCatalog.flatMap((cat) =>
      cat.items.map(async (e) => ({
        slug: e.slug,
        name: e.name,
        description: e.description,
        category: cat.title,
        url: `/sections/${e.slug}`,
        demo: sectionDemo(e.slug),
        aliases: sectionAliases[e.slug] ?? [],
        code: await readFile(join(root, "sections", `${e.slug}.tsx`), "utf8"),
      })),
    ),
  );
  const screens = await Promise.all(
    screenCatalog.flatMap((cat) =>
      cat.items.map(async (e) => ({
        slug: e.slug,
        name: e.name,
        description: e.description,
        category: cat.title,
        url: `/ui/${e.slug}`,
        demo: screenDemo(e.slug),
        aliases: screenAliases[e.slug] ?? [],
        code: await readFile(join(root, "screens", `${e.slug}.tsx`), "utf8"),
      })),
    ),
  );
  return Response.json({
    name: "YaYKit",
    version: 1,
    install: {
      packages: ["@yaykit/ui", "@yaykit/tokens"],
      css: ['@import "tailwindcss";', '@import "@yaykit/tokens/tokens.css";', '@import "@yaykit/ui/styles.css";', '@source "../node_modules/@yaykit/ui/dist";'],
    },
    exports,
    theme: {
      palettes: ["sticker", ...new Set([...themesCss.matchAll(/data-palette="([\w-]+)"/g)].map((m) => m[1]!))],
      howTo: 'Import @yaykit/tokens/themes.css, then set data-palette="<name>" on <html> (or any element) to switch palette; data-theme="dark" for dark mode. Override any --yay-* variable to fine-tune. For 13 extra colour ramps (25–950) import @yaykit/tokens/colors.css and use classes like bg-rosewood-600 or text-lagoon-700. Bigger text: set --yay-type-scale (e.g. 1.125).',
      ramps: [...new Set([...colorsCss.matchAll(/--yay-([a-z]+)-25:/g)].map((m) => m[1]!))],
      tokensCss,
      themesCss,
    },
    // the key stays "components" so already-installed versions of @yaykit/mcp keep working
    components,
    sources: Object.fromEntries([...used].sort().map((f) => [f, code[f]!])),
    sections,
    screens,
    templates,
  });
}
