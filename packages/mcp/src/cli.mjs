// The YaYKit command line: `npx @yaykit/mcp <command>`. With no command the same
// program is the MCP server, so there is only one package to install.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { browseText, checkText, find, helperText, itemsOf, PIECE_DIR, primitiveText, search, setupText } from "./registry.mjs";

export const HELP = `YaYKit on the command line

  npx -y @yaykit/mcp <command>

Look things up
  search <words>          Find primitives, helpers, sections, screens and templates
  list [category]         Every category, or everything in one
  list sections           Every page section (or list helpers, list screens, list templates)
  show <slug>             A primitive or helper: import line, examples and notes
  setup                   How to install YaYKit in a project

Copy into your project
  add <slug...>           Copy primitives' or helpers' source into components/yaykit
  section <slug...>       Copy page sections into components/sections
  screen <slug...>        Copy app screens into components/screens
  template <slug>         Copy a whole site into app/<slug>

Teach your AI assistant
  skills                  Every YaYKit skill, into .claude/skills
  skill <name...>         Only these: yay-design, yay-ui-ux, yay-a11y, yay-forms,
                          yay-react, yay-next, yay-types, yay-clean, yay-review,
                          yay-test, yay-security, yay-speed, or yaykit for the kit itself

Check
  check <files...>        Find unknown names and missing labels

Options
  --dir <folder>          Where to copy to
  --dry-run               Say what would be written, write nothing
  --force                 Replace files you have changed
  --version               Which version this is
  --help                  This text

With no command it starts the MCP server for AI assistants.`;

/** Helpers go by their slug or by the name you import. */
const findHelper = (reg, name) => itemsOf(reg, "helper").find((h) => h.slug === name || h.name === name);

const SKILLS = new URL("../skills/", import.meta.url);

/** Every skill in the package, the kit's own first. */
export const skillNames = async () => {
  const folders = (await readdir(SKILLS, { withFileTypes: true })).filter((f) => f.isDirectory()).map((f) => f.name);
  return folders.sort((a, b) => Number(b === "yaykit") - Number(a === "yaykit") || a.localeCompare(b));
};

const PEERS = ["radix-ui", "class-variance-authority", "tailwind-merge", "clsx"];

/** Files to write: never outside `dir`, and never over someone's edits unless forced. */
export const writeFiles = async (files, { dir, force = false, dryRun = false, log = console.log }) => {
  const root = resolve(dir);
  const plan = files.map((f) => {
    const path = resolve(root, f.path);
    const inside = relative(root, path);
    if (!inside || inside.startsWith("..") || isAbsolute(inside)) throw new Error(`Refusing to write outside ${dir}: ${f.path}`);
    return { ...f, to: path, inside };
  });
  const kept = [];
  for (const f of plan) {
    const now = await readFile(f.to, "utf8").catch((e) => {
      if (e.code === "ENOENT") return null;
      throw e;
    });
    const shown = join(dir, f.inside);
    if (now === f.code) {
      log(`  same     ${shown}`);
      continue;
    }
    if (now !== null && !force) {
      kept.push(shown);
      log(`  kept     ${shown} (yours is different)`);
      continue;
    }
    if (!dryRun) {
      await mkdir(dirname(f.to), { recursive: true });
      await writeFile(f.to, f.code);
    }
    log(`  ${dryRun ? "would " : ""}${now === null ? "add" : "replace"}  ${shown}`);
  }
  return kept;
};

/**
 * @param {string[]} argv
 * @param {{ registry: () => Promise<any>, log?: (line: string) => void }} io
 * @returns {Promise<number>} the exit code
 */
export const run = async (argv, { registry, log = console.log }) => {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: { dir: { type: "string" }, force: { type: "boolean" }, "dry-run": { type: "boolean" }, help: { type: "boolean", short: "h" }, version: { type: "boolean", short: "v" } },
    });
  } catch (e) {
    log(`${e.message}\n\nRun with --help to see what's possible.`);
    return 1;
  }
  const { values, positionals } = parsed;
  const [command, ...rest] = positionals;
  if (values.version) {
    log(JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8")).version);
    return 0;
  }
  if (values.help || !command || command === "help") {
    log(HELP);
    return 0;
  }
  const write = (files, dir) => writeFiles(files, { dir: values.dir ?? dir, force: values.force, dryRun: values["dry-run"], log });
  const need = (what) => {
    log(`${command === "search" ? "Say what you're looking for" : `Say which ${what}`}. For example: npx -y @yaykit/mcp ${command} ${what === "file" ? "app/page.tsx" : what === "template" ? "dashboard" : what === "section" ? "live-receipt" : what === "screen" ? "fuse-box" : "button"}`);
    return 1;
  };
  const missing = (reg, kind, slug) => {
    const near = search(reg, slug.replace(/-/g, " "), kind, 3).map((h) => h.slug);
    log(`No ${kind} called "${slug}".${near.length ? ` Did you mean ${near.join(", ")}?` : ""}`);
    return 1;
  };
  const afterKept = (kept) => {
    if (kept.length) log(`\n${kept.length} file${kept.length === 1 ? " was" : "s were"} left alone because you changed ${kept.length === 1 ? "it" : "them"}. Add --force to replace.`);
  };

  switch (command) {
    case "search": {
      if (!rest.length) return need("primitive");
      const hits = search(await registry(), rest.join(" "));
      log(hits.length ? hits.map((h) => `${h.slug.padEnd(24)} ${h.kind.padEnd(10)} ${h.description}`).join("\n") : `Nothing found for "${rest.join(" ")}".`);
      return hits.length ? 0 : 1;
    }
    case "list":
      if (rest.length === 1 && ["helpers", "sections", "screens", "templates"].includes(rest[0])) {
        const kind = rest[0].slice(0, -1);
        const items = itemsOf(await registry(), kind);
        log(items.map((x) => `${x.slug.padEnd(24)} ${x.category.padEnd(20)} ${x.description}`).join("\n"));
        return 0;
      }
      log(browseText(await registry(), "primitive", rest.join(" ") || undefined));
      return 0;
    case "show": {
      if (!rest[0]) return need("primitive");
      const reg = await registry();
      const helper = findHelper(reg, rest[0]);
      if (helper) {
        log(helperText(reg, helper));
        return 0;
      }
      const c = find(reg, "primitive", rest[0]);
      if (!c) return missing(reg, "primitive", rest[0]);
      log(primitiveText(c));
      return 0;
    }
    case "setup":
      log(setupText(await registry()));
      return 0;
    case "add": {
      if (!rest.length) return need("primitive");
      const reg = await registry();
      const paths = new Set();
      for (const slug of rest) {
        const c = find(reg, "primitive", slug) ?? findHelper(reg, slug);
        if (!c) return missing(reg, "primitive", slug);
        for (const f of c.sourceFiles ?? []) if (reg.sources?.[f] !== undefined) paths.add(f);
      }
      if (!paths.size) {
        log("There's no source to copy for that one. Import it from @yaykit/ui instead.");
        return 1;
      }
      const dir = values.dir ?? "components/yaykit";
      const kept = await write([...paths].sort().map((path) => ({ path, code: reg.sources[path] })), dir);
      afterKept(kept);
      const own = [...paths].map((p) => reg.sources[p]).join("\n");
      const peers = PEERS.filter((p) => own.includes(`"${p}"`));
      // helpers have no looks of their own, so there's nothing more to set up
      const looks = rest.some((slug) => find(reg, "primitive", slug));
      if (!looks && !peers.length) return 0;
      log(
        [
          "",
          "To make it work:",
          ...(peers.length ? [`- Install what it imports: npm install ${peers.join(" ")}`] : []),
          ...(looks
            ? [
                "- Keep the YaYKit styles in your global CSS (colours and animations): npm install @yaykit/ui @yaykit/tokens, then see `setup`.",
                `- Tailwind has to see ${dir}. It does by itself, unless your project turns automatic sources off.`,
              ]
            : []),
        ].join("\n"),
      );
      return 0;
    }
    case "section":
    case "screen": {
      if (!rest.length) return need(command);
      const reg = await registry();
      const found = [];
      for (const slug of rest) {
        const s = find(reg, command, slug);
        if (!s) return missing(reg, command, slug);
        found.push(s);
      }
      afterKept(await write(found.map((s) => ({ path: `${s.slug}.tsx`, code: s.code })), PIECE_DIR[command]));
      log("\nWhat to change is at the top of each file.\nIt needs @yaykit/ui: run `npx -y @yaykit/mcp setup` if you haven't yet.");
      return 0;
    }
    case "template": {
      if (!rest[0]) return need("template");
      const reg = await registry();
      const t = find(reg, "template", rest[0]);
      if (!t) return missing(reg, "template", rest[0]);
      afterKept(await write(t.files, `app/${t.slug}`));
      log(`\n${t.start ? `Start editing: ${t.start}\n` : ""}If there's a _lib/config.ts, set BASE to this folder's URL.\nIt needs @yaykit/ui: run \`npx -y @yaykit/mcp setup\` if you haven't yet.`);
      return 0;
    }
    case "skill":
    case "skills": {
      const all = await skillNames();
      // "design" is as good as "yay-design"
      const wanted = rest.map((name) => (all.includes(name) ? name : `yay-${name}`));
      const unknown = rest.find((_, i) => !all.includes(wanted[i]));
      if (unknown) {
        log(`No skill called "${unknown}". There's ${all.join(", ")}.`);
        return 1;
      }
      const names = wanted.length ? [...new Set(wanted)] : command === "skills" ? all : ["yaykit"];
      const files = await Promise.all(names.map(async (name) => ({ path: join(name, "SKILL.md"), code: await readFile(new URL(`${name}/SKILL.md`, SKILLS), "utf8") })));
      afterKept(await write(files, ".claude/skills"));
      log(`\nClaude Code picks ${names.length === 1 ? "it" : "them"} up in its next session. For another assistant, pass --dir with the folder it reads skills from.`);
      return 0;
    }
    case "check": {
      if (!rest.length) return need("file");
      const reg = await registry();
      for (const file of rest) {
        const code = await readFile(file, "utf8").catch(() => null);
        if (code === null) {
          log(`Can't read ${file}.`);
          return 1;
        }
        log(`${rest.length > 1 ? `\n${file}\n` : ""}${checkText(reg, code)}`);
      }
      return 0;
    }
    default:
      log(`There's no "${command}" command.\n\n${HELP}`);
      return 1;
  }
};
