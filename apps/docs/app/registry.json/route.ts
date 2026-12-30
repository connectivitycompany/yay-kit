import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { catalog } from "@/lib/catalog";
import { templateCatalog, templateInfo } from "@/lib/templates";
import { screenAliases, screenCatalog, screenDemo } from "@/lib/screens";
import { sectionAliases, sectionCatalog, sectionDemo } from "@/lib/sections";
import { helperSource } from "@/lib/helper-source";
import { helperAliases, helperCatalog } from "@/lib/helpers";
import { ALIASES } from "@/lib/search";
import { docsBySlug } from "@/lib/doc-text";
import { readSources, uiSrc } from "@/lib/ui-source";

export const dynamic = "force-static";

const root = process.cwd();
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

const filesIn = async (dir: string) => {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  const paths = entries.filter((e) => e.isFile() && /\.(tsx?|css)$/.test(e.name)).map((e) => relative(dir, join(e.parentPath, e.name))).sort();
  return Promise.all(paths.map(async (path) => ({ path, code: await readFile(join(dir, path), "utf8") })));
};

export const GET = async () => {
  const docs = await docsBySlug();
  const exports = await exportedNames();
  const { code, filesFor } = await readSources();
  const used = new Set<string>();
  const sourceFor = (importLine?: string) => {
    const files = filesFor(importLine);
    files.forEach((f) => used.add(f));
    return files;
  };
  const css = async (f: string) => readFile(join(tokensSrc, f), "utf8");
  const tokensCss = await css("tokens.css");
  const themesCss = await css("themes.css");
  const looksCss = await css("looks.css");
  const colorsCss = await css("colors.css");
  const silent = catalog.flatMap(({ items }) => items).filter(({ slug, status }) => status === "ready" && !docs[slug]?.importLine);
  if (silent.length) throw new Error(`lib/doc-text.ts can't read the page of: ${silent.map(({ slug }) => slug).join(", ")}`);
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
  const helpers = await Promise.all(
    helperCatalog.flatMap((cat) =>
      cat.items.map(async ({ slug, name, description }) => {
        const { importLine, usage, copies } = await helperSource(slug, name);
        return { slug, name, description, category: cat.title, url: `/helpers/${slug}`, aliases: helperAliases[slug] ?? [], importLine, example: usage, sourceFiles: copies ? sourceFor(importLine) : [] };
      }),
    ),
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
      howTo: 'For a complete style (colours, fonts, corners, shadows and background in one step), import @yaykit/tokens/looks.css and set data-look="minimal", "swiss", "editorial", "retro", "pop-art", "y2k", "clay" or "cyberpunk" on <html>, without data-palette or data-style; load the fonts it names. For parts of a look: import @yaykit/tokens/themes.css, then set data-palette="<name>" on <html> (or any element) to switch palette; data-season="winter" (or spring, summer, autumn, launch) on <html> for a seasonal look; data-style="calm", "block" or "pebble" for other shapes; data-theme="dark" for dark mode. Override any --yay-* variable to fine-tune. For 13 extra colour ramps (25–950) import @yaykit/tokens/colors.css and use classes like bg-rosewood-600 or text-lagoon-700. Bigger text: set --yay-type-scale (e.g. 1.125).',
      looks: [...new Set([...looksCss.matchAll(/^\[data-look="([\w-]+)"\],$/gm)].map((m) => m[1]!))],
      ramps: [...new Set([...colorsCss.matchAll(/--yay-([a-z]+)-25:/g)].map((m) => m[1]!))],
      tokensCss,
      themesCss,
      looksCss,
    },
    // the key stays "components" so already-installed versions of @yaykit/mcp keep working
    components,
    sources: Object.fromEntries([...used].sort().map((f) => [f, code[f]!])),
    helpers,
    sections,
    screens,
    templates,
  });
};
