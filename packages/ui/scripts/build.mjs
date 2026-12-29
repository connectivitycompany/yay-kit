// Builds @yaykit/ui for npm: one ES module per source file in dist/, plus type definitions.
//
// - Files are compiled one by one (not bundled), so each component keeps its own "use client" line
//   and apps only load what they import.
// - Relative imports get explicit ".js" endings, so the output works in every bundler and in Node's ESM.
// - styles.css is copied as is.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "src");
const dist = path.join(root, "dist");

const isSource = (f) => /\.(ts|tsx)$/.test(f) && !/\.(test|stories)\.(ts|tsx)$/.test(f) && !f.endsWith(".d.ts");

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const p = path.join(dir, name);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

rmSync(dist, { recursive: true, force: true });

// 1. JavaScript
const entryPoints = walk(src).filter(isSource);
await build({
  entryPoints,
  outdir: dist,
  outbase: src,
  format: "esm",
  platform: "neutral",
  target: "es2022",
  jsx: "automatic",
  bundle: false,
  sourcemap: false,
  logLevel: "warning",
});

// 2. Types
execFileSync(path.join(root, "node_modules/.bin/tsc"), ["-p", path.join(root, "tsconfig.build.json")], { stdio: "inherit" });

// 3. Make relative imports explicit: "./button" -> "./button.js", "./forms" -> "./forms/index.js"
const resolveSpecifier = (fromFile, spec) => {
  const fromSrcDir = path.dirname(path.join(src, path.relative(dist, fromFile)));
  const target = path.resolve(fromSrcDir, spec);
  for (const ext of [".ts", ".tsx"]) if (existsSync(target + ext)) return spec + ".js";
  for (const ext of [".ts", ".tsx"]) if (existsSync(path.join(target, "index" + ext))) return spec + "/index.js";
  return spec;
};
const specifier = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\bexport\s*\*\s*from\s*)(["'])(\.{1,2}\/[^"']*)\2/g;
let rewritten = 0;
for (const file of walk(dist).filter((f) => f.endsWith(".js") || f.endsWith(".d.ts"))) {
  const before = readFileSync(file, "utf8");
  const after = before.replace(specifier, (m, lead, q, spec) => {
    if (/\.(js|css|json)$/.test(spec)) return m;
    return `${lead}${q}${resolveSpecifier(file, spec)}${q}`;
  });
  if (after !== before) {
    writeFileSync(file, after);
    rewritten++;
  }
}

// 4. CSS
for (const file of ["styles.css", "shadcn.css"]) copyFileSync(path.join(src, file), path.join(dist, file));

// 5. Sanity checks
const missing = [];
for (const file of walk(dist).filter((f) => f.endsWith(".js"))) {
  for (const [, , spec] of readFileSync(file, "utf8").matchAll(/from\s*(["'])(\.{1,2}\/[^"']*)\1/g)) {
    if (!existsSync(path.resolve(path.dirname(file), spec))) missing.push(`${path.relative(dist, file)} -> ${spec}`);
  }
}
if (missing.length) {
  console.error("Unresolved imports in dist:\n" + missing.join("\n"));
  process.exit(1);
}
const clientFiles = walk(dist).filter((f) => f.endsWith(".js") && /^["']use client["']/.test(readFileSync(f, "utf8"))).length;
console.log(`@yaykit/ui built: ${entryPoints.length} modules, ${clientFiles} marked "use client", ${rewritten} files with imports made explicit.`);
