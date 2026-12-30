// Loads the YaYKit registry and answers questions about it. No MCP code here,
// so it's easy to test.

const DEFAULT_SOURCE = "https://yaykit.co/registry.json";

/** @param {string} [source] URL or local file path (YAYKIT_REGISTRY). */
export const loadRegistry = async (source = process.env.YAYKIT_REGISTRY || DEFAULT_SOURCE) => {
  if (/^https?:\/\//.test(source)) {
    const res = await fetch(source, { headers: { accept: "application/json" } }).catch(() => {
      throw new Error(`Couldn't reach ${source}. Check your internet connection and try again.`);
    });
    if (!res.ok) throw new Error(`Couldn't load the YaYKit registry from ${source} (${res.status}).`);
    return res.json();
  }
  const { readFile } = await import("node:fs/promises");
  return JSON.parse(await readFile(source, "utf8"));
};

export const norm = (s) => String(s ?? "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();

/** Rank primitives, helpers, sections, screens and templates for a query. */
export const search = (reg, query, kind = "all", limit = 12) => {
  const q = norm(query);
  if (!q) return [];
  const words = q.split(" ");
  const pools = [
    ["primitive", reg.components ?? []],
    ["helper", reg.helpers ?? []],
    ["section", reg.sections ?? []],
    ["screen", reg.screens ?? []],
    ["template", reg.templates ?? []],
  ].filter(([k]) => kind === "all" || kind === k);
  const out = [];
  for (const [k, items] of pools) {
    for (const it of items) {
      const name = norm(it.name), slug = norm(it.slug), rest = norm(`${it.description} ${it.category}`);
      const alias = norm((it.aliases ?? []).join(" "));
      let score = name === q || slug === q ? 100 : name.startsWith(q) ? 70 : 0;
      for (const w of words) {
        if (name.split(" ").some((t) => t.startsWith(w)) || slug.includes(w)) score += 20;
        else if (alias.includes(w)) score += 12;
        else if (rest.includes(w)) score += 6;
        else score -= 15;
      }
      if (it.status === "planned") score -= 30;
      if (score > 0) out.push({ kind: k, slug: it.slug, name: it.name, description: it.description, score });
    }
  }
  return out.sort((a, b) => b.score - a.score || a.name.length - b.name.length).slice(0, limit);
};

/** Everything of one kind. The registry file keeps primitives under its original "components" key. */
export const itemsOf = (reg, kind) => (kind === "primitive" ? reg.components : reg[`${kind}s`]) ?? [];

export const find = (reg, kind, slug) => itemsOf(reg, kind).find((x) => x.slug === slug);

export const setupText = (reg) => [
  "# Set up YaYKit",
  "",
  `1. Install: \`pnpm add ${reg.install.packages.join(" ")}\` (any React 19 app with Tailwind CSS 4: Next.js, Vite and others).`,
  "2. In your global CSS:",
  "```css",
  ...reg.install.css,
  "```",
  "3. Import primitives from `@yaykit/ui`.",
].join("\n");

export const primitiveText = (c, base = "https://yaykit.co") => [
  `# ${c.name}`,
  c.description,
  "",
  "```tsx",
  c.importLine ?? `import { ${c.name.replace(/\W/g, "")} } from "@yaykit/ui";`,
  "```",
  ...(c.examples?.length ? ["", "## Examples", ...c.examples.flatMap((e) => ["```tsx", e, "```"])] : []),
  ...(c.props?.length
    ? [
        "",
        `## Props${c.propsFor ? ` (${c.propsFor})` : ""}`,
        "| Prop | Type | Default | What it does |",
        "| --- | --- | --- | --- |",
        ...c.props.map((p) => `| \`${p.name}\` | \`${p.type.replace(/\|/g, "\\|")}\` | ${p.default ? `\`${p.default}\`` : "—"} | ${p.description} |`),
      ]
    : []),
  ...(c.a11y?.length ? ["", "## Accessibility", ...c.a11y.map((a) => `- ${a}`)] : []),
  "",
  `Docs: ${base}${c.url}`,
].join("\n");

/** A hook or a plain function: how to import it, an example, and its own file when that can be copied. */
export const helperText = (reg, h, base = "https://yaykit.co") => {
  const own = (h.sourceFiles ?? []).find((f) => new RegExp(`export const ${h.name}\\b`).test(reg.sources?.[f] ?? ""));
  return [
    `# ${h.name}`,
    h.description,
    "",
    "```tsx",
    h.importLine,
    "```",
    "",
    "## Example",
    "```tsx",
    h.example.trim(),
    "```",
    ...(own ? ["", `## Source (${own})`, ...(h.sourceFiles.length > 1 ? [`It also imports: ${h.sourceFiles.filter((f) => f !== own).join(", ")}`] : []), "```tsx", reg.sources[own].trim(), "```"] : []),
    "",
    `Live: ${base}${h.url}`,
  ].join("\n");
};

export const templateText = (t, file, base = "https://yaykit.co") => {
  if (file) {
    const f = t.files.find((x) => x.path === file);
    if (!f) return `No file "${file}" in the ${t.name} template. Files: ${t.files.map((x) => x.path).join(", ")}`;
    return [`# ${t.name} — ${f.path}`, "", "```tsx", f.code.trim(), "```"].join("\n");
  }
  return [
    `# ${t.name} template`,
    t.description,
    "",
    `Live demo: ${base}${t.demo}`,
    `Copy every file below into a folder under \`app/\` (e.g. \`app/${t.slug}/\`), keeping the paths. If there's a \`_lib/config.ts\`, set \`BASE\` to that folder's URL.`,
    t.start ? `Start editing: ${t.start}` : "",
    "",
    "## Files (fetch each with get_template + file)",
    ...t.files.map((f) => `- ${f.path} (${f.code.split("\n").length} lines)`),
  ].join("\n");
};

/** Where a section's or screen's file goes when it's copied into a project. */
export const PIECE_DIR = { section: "components/sections", screen: "components/screens" };

export const pieceText = (kind, s, base = "https://yaykit.co") => [
  `# ${s.name} ${kind}`,
  s.description,
  "",
  `Live demo: ${base}${s.demo}`,
  `Save this as \`${PIECE_DIR[kind]}/${s.slug}.tsx\` and render it ${kind === "screen" ? "as a page of its own" : "full width in a page"}. The ${kind === "screen" ? "example data" : "words"} to change ${kind === "screen" ? "is" : "are"} at the top of the file.`,
  "",
  "```tsx",
  s.code.trim(),
  "```",
].join("\n");

/* ---- new in v0.1: source, theme, suggest, check ------------------------------- */

/**
 * The primitive's own file(s) in full, plus a list of the helper files it
 * imports (fetch each with `file`), so one call never floods the context.
 */
export const primitiveSourceText = (reg, c, file) => {
  const files = c.sourceFiles ?? [];
  if (!files.length) return `No source files are listed for ${c.name}.`;
  const lines = (f) => (reg.sources?.[f] ?? "").split("\n").length;
  if (file) {
    if (!files.includes(file)) return `${c.name} doesn't use "${file}". Its files: ${files.join(", ")}`;
    return [`# ${file}`, "", "```tsx", (reg.sources?.[file] ?? "// missing").trim(), "```"].join("\n");
  }
  const names = [...(c.importLine ?? "").matchAll(/import\s*\{([^}]*)\}/g)].flatMap((m) => m[1].split(",").map((x) => x.trim()));
  const isMain = (f) => names.some((n) => new RegExp(`export (?:function|const|class) ${n}\\b`).test(reg.sources?.[f] ?? ""));
  const main = files.filter(isMain);
  const helpers = files.filter((f) => !isMain(f));
  return [
    `# ${c.name} — source`,
    "",
    "Easiest: install `@yaykit/ui` and import it (see get_primitive). To own the code instead, copy these files into e.g. `components/yaykit/`, keeping the folder structure so the relative imports keep working.",
    "Peer packages these files may import: react, radix-ui, class-variance-authority, tailwind-merge, clsx.",
    "",
    ...main.flatMap((f) => [`## ${f} (${lines(f)} lines)`, "```tsx", (reg.sources?.[f] ?? "// missing").trim(), "```", ""]),
    ...(helpers.length ? ["## Helper files it imports (fetch each with get_primitive_source + file)", ...helpers.map((f) => `- ${f} (${lines(f)} lines)`)] : []),
  ].join("\n");
};

export const themeText = (reg, palette, style) => {
  const t = reg.theme;
  if (!t) return "This registry has no theme information.";
  if (style) {
    const looks = t.looks ?? [];
    if (!looks.includes(style)) return looks.length ? `No style "${style}". Styles: ${looks.join(", ")}.` : "This registry has no styles.";
    const css = t.looksCss.match(new RegExp(`[^}]*data-look="${style}"\\][^{}]*\\{[\\s\\S]*?\\n\\}`, "g"))?.join("\n\n") ?? "";
    return [`# YaYKit style: ${style}`, t.howTo, "", "```css", css.trim(), "```"].join("\n");
  }
  if (palette && !t.palettes.includes(palette)) return `No palette "${palette}". Palettes: ${t.palettes.join(", ")}.`;
  const block = palette && palette !== "sticker" ? t.themesCss.match(new RegExp(`[^}]*data-palette="${palette}"[\\s\\S]*?\\n\\}`, "g"))?.join("\n\n") : null;
  return [
    "# YaYKit theme",
    t.howTo,
    `Palettes: ${t.palettes.join(", ")} (sticker is the default).`,
    ...(t.looks?.length ? [`Complete styles: ${t.looks.join(", ")}.`] : []),
    "",
    palette && palette !== "sticker" ? `## ${palette} palette` : "## Default tokens (tokens.css)",
    "```css",
    (block ?? t.tokensCss).trim(),
    "```",
  ].join("\n");
};

const STOP = new Set("a an and the with for of to in on my our your i we want need make build create page screen app site that this which where has have some show shows showing like using use".split(" "));

/** Turn a description of a screen into the pieces to build it from. */
export const suggest = (reg, description) => {
  const words = norm(description).split(" ").filter((w) => w.length > 2 && !STOP.has(w));
  if (!words.length) return null;
  const stem = (w) => w.replace(/(ies|es|s)$/, "");
  const lookup = new Map();
  for (const [k, items] of [["primitive", reg.components ?? []], ["section", reg.sections ?? []], ["screen", reg.screens ?? []], ["template", reg.templates ?? []]])
    for (const it of items) lookup.set(`${k}:${it.slug}`, it);
  // helpers are looked for on their own, so they never push out the bigger pieces
  const pieces = { ...reg, helpers: [] };
  for (const h of reg.helpers ?? []) lookup.set(`helper:${h.slug}`, h);
  const tally = new Map();
  const add = (hits, weight, why) => {
    for (const h of hits) {
      const it = lookup.get(`${h.kind}:${h.slug}`) ?? h;
      const nameToks = new Set(norm(`${it.name} ${it.slug} ${(it.aliases ?? []).join(" ")}`).split(" ").map(stem));
      const descToks = new Set(norm(it.description).split(" ").map(stem));
      // only whole-word matches count: in the name (strong) or the description (weak)
      const inName = words.filter((w) => nameToks.has(stem(w))).length;
      const inDesc = words.filter((w) => !nameToks.has(stem(w)) && descToks.has(stem(w))).length;
      if (!inName && !inDesc) continue;
      const key = `${h.kind}:${h.slug}`;
      const cur = tally.get(key) ?? { ...h, score: 0, why: new Set() };
      cur.score += (inName * 40 + inDesc * 12) * weight;
      cur.why.add(why);
      tally.set(key, cur);
    }
  };
  add(search(pieces, description, "all", 20), 1.5, "the whole description");
  add(search(reg, description, "helper", 6), 1.5, "the whole description");
  for (let i = 0; i < words.length; i++) {
    add(search(pieces, words[i], "all", 6), 1, words[i]);
    add(search(reg, words[i], "helper", 3), 1, words[i]);
    if (words[i + 1]) add(search(pieces, `${words[i]} ${words[i + 1]}`, "all", 4), 1.2, `${words[i]} ${words[i + 1]}`);
  }
  // synonyms the docs site uses ("toc" → outline, "pie" → donut chart…)
  const d = ` ${norm(description)} `;
  for (const [kind, c] of [...(reg.components ?? []).map((c) => ["primitive", c]), ...(reg.sections ?? []).map((c) => ["section", c]), ...(reg.screens ?? []).map((c) => ["screen", c])]) {
    const hit = (c.aliases ?? []).find((a) => d.includes(` ${norm(a)} `));
    if (hit) {
      const key = `${kind}:${c.slug}`;
      const cur = tally.get(key) ?? { kind, slug: c.slug, name: c.name, description: c.description, score: 0, why: new Set() };
      cur.score += 90;
      cur.why.add(`"${hit}"`);
      tally.set(key, cur);
    }
  }
  const all = [...tally.values()].sort((a, b) => b.score - a.score);
  const pick = (k, n) => all.filter((x) => x.kind === k).slice(0, n);
  return { templates: pick("template", 2), screens: pick("screen", 3), sections: pick("section", 4), primitives: pick("primitive", 8), helpers: pick("helper", 4) };
};

export const suggestText = (reg, description) => {
  const s = suggest(reg, description);
  if (!s) return "Describe the screen in a few words, e.g. 'settings page with a save bar'.";
  const line = (x) => `- ${x.name} (${x.kind}, slug: ${x.slug}) — ${x.description}`;
  const out = ["# Suggested pieces", ""];
  if (s.templates.length) out.push("## Start from a template", ...s.templates.map(line), "");
  if (s.screens.length) out.push("## App screens", ...s.screens.map(line), "");
  if (s.sections.length) out.push("## Page sections", ...s.sections.map(line), "");
  if (s.primitives.length) out.push("## Primitives", ...s.primitives.map(line), "");
  if (s.helpers.length) out.push("## Hooks and functions", ...s.helpers.map(line), "");
  out.push("Fetch details with get_template, get_screen, get_section, get_primitive or get_helper.");
  return out.join("\n");
};

/** Props a primitive must have to be accessible, as alternatives ("one of"). */
const RULES = {
  Chart: [["title"]], DonutChart: [["title"]], PieChart: [["title"]], LineChart: [["title"]], WaterfallChart: [["title"]], CandlestickChart: [["title"]], ForecastChart: [["title"]], LiveChart: [["title"]], MiniCharts: [["title"]], DumbbellChart: [["title"]], RankChart: [["title"]], BulletChart: [["title"]], OpinionChart: [["title"]], SunburstChart: [["title"]], ChordChart: [["title"]], ClockChart: [["title"]], HeatGrid: [["title"]], CohortChart: [["title"]], Histogram: [["title"]], BoxPlot: [["title"]], BarList: [["title"]], BarSegment: [["title"]], RadialRings: [["title"]], Gauge: [["title"]], FunnelChart: [["title"]], SankeyChart: [["title"]],
  Sparkline: [["label"]], DataTable: [["caption"]], VideoPlayer: [["title"]], BottomSheetContent: [["title"]],
  Kanban: [["label"]], ExpandableTabs: [["label"]], HoverMembers: [["label"]], CoverflowCarousel: [["label"]], InfiniteCanvas: [["label"]], KnockoutBracket: [["label"]], MessageScroller: [["label"]],
  Image: [["alt"]], AvatarImage: [["alt"]],
  IconButton: [["aria-label", "aria-labelledby"]],
  Slider: [["aria-label", "aria-labelledby", "thumbLabels"]],
  Citation: [["index"], ["source"]],
};
const FIELD_CONTROLS = new Set(["Input", "Textarea", "NativeSelect", "NumberInput", "PasswordInput", "PhoneInput", "DateInput", "TimePicker", "DateTimeInput", "SmoothCaretInput", "AutoFitInput", "TagsInput"]);
const NEEDS_TITLE = { DialogContent: "DialogTitle", AlertDialogContent: "AlertDialogTitle", DrawerContent: "DrawerTitle" };

/** Opening JSX tags with their attribute names (skips over {…} and quotes). */
const jsxTags = (code) => {
  const out = [];
  const re = /<([A-Z][A-Za-z0-9.]*)\b/g;
  let m;
  while ((m = re.exec(code))) {
    let i = re.lastIndex, depth = 0, q = null, attrs = "";
    for (; i < code.length; i++) {
      const ch = code[i];
      if (q) { if (ch === q && code[i - 1] !== "\\") q = null; }
      else if (ch === '"' || ch === "'" || ch === "`") q = ch;
      else if (ch === "{") depth++;
      else if (ch === "}") depth--;
      else if (ch === ">" && depth === 0) break;
      if (depth === 0 && !q) attrs += ch;
      else attrs += " ";
    }
    const names = new Set([...attrs.matchAll(/([A-Za-z][\w-]*)\s*=/g)].map((x) => x[1]));
    if (/\{\s*\.\.\./.test(code.slice(re.lastIndex, i))) names.add("...spread");
    const line = code.slice(0, m.index).split("\n").length;
    out.push({ name: m[1], attrs: names, line });
  }
  return out;
};

/** Look over code that uses YaYKit and point out likely problems. */
export const checkUsage = (reg, code) => {
  const issues = [];
  const imported = [...code.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']@yaykit\/ui["']/g)].flatMap((m) =>
    m[1].split(",").map((x) => x.trim()).filter((x) => x && !x.startsWith("type ")).map((x) => x.split(/\s+as\s+/)[0].trim()),
  );
  const known = new Set(reg.exports ?? []);
  for (const n of imported) if (known.size && !known.has(n)) {
    const close = [...known].filter((k) => k.toLowerCase().includes(n.toLowerCase().slice(0, 5))).slice(0, 3);
    issues.push({ level: "error", line: 0, text: `\`${n}\` isn't exported by @yaykit/ui.${close.length ? ` Did you mean ${close.map((c) => `\`${c}\``).join(", ")}?` : " Use the search tool to find the right name."}` });
  }
  const tags = jsxTags(code);
  const hasField = tags.some((t) => t.name === "Field");
  for (const t of tags) {
    if (t.attrs.has("...spread")) continue;
    for (const group of RULES[t.name] ?? []) {
      if (!group.some((a) => t.attrs.has(a))) issues.push({ level: "warn", line: t.line, text: `<${t.name}> needs ${group.map((a) => `\`${a}\``).join(" or ")} so screen readers can name it.` });
    }
    if (FIELD_CONTROLS.has(t.name) && !hasField && !t.attrs.has("aria-label") && !t.attrs.has("aria-labelledby") && !t.attrs.has("id"))
      issues.push({ level: "warn", line: t.line, text: `<${t.name}> has no label: wrap it in <Field label="…"> or add aria-label.` });
    if (NEEDS_TITLE[t.name] && !tags.some((x) => x.name === NEEDS_TITLE[t.name]))
      issues.push({ level: "warn", line: t.line, text: `<${t.name}> should contain a <${NEEDS_TITLE[t.name]}> — it names the dialog for screen readers.` });
    if (t.name === "MorphIcon") issues.push({ level: "info", line: t.line, text: "<MorphIcon> is decorative: give the button around it an aria-label that changes with the state." });
  }
  if (/<img\b(?![^>]*\balt=)/.test(code)) issues.push({ level: "warn", line: 0, text: "An <img> has no alt text (use alt=\"\" if it's decorative)." });
  return issues;
};

export const checkText = (reg, code) => {
  const issues = checkUsage(reg, code);
  if (!issues.length) return "No problems found. (This is a quick static check — still try it with a keyboard and a screen reader.)";
  const icon = { error: "✗", warn: "⚠", info: "ℹ" };
  return ["# Check results", "", ...issues.map((i) => `${icon[i.level]} ${i.line ? `line ${i.line}: ` : ""}${i.text}`)].join("\n");
};

/** Categories with counts, or everything in one category. */
export const browseText = (reg, kind = "primitive", category) => {
  const items = itemsOf(reg, kind);
  const cats = new Map();
  for (const it of items) cats.set(it.category, [...(cats.get(it.category) ?? []), it]);
  if (!category) {
    return [`# YaYKit ${kind}s by category`, "", ...[...cats].map(([c, xs]) => `- ${c} (${xs.length})`), "", `Call browse again with a category to see its ${kind}s.`].join("\n");
  }
  const key = [...cats.keys()].find((c) => norm(c) === norm(category)) ?? [...cats.keys()].find((c) => norm(c).includes(norm(category)));
  if (!key) return `No ${kind} category "${category}". Categories: ${[...cats.keys()].join(", ")}.`;
  return [`# ${key}`, "", ...cats.get(key).map((x) => `- ${x.name} (slug: ${x.slug}) — ${x.description}`)].join("\n");
};
