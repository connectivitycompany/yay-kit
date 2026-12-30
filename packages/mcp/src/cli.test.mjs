import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { run, writeFiles } from "./cli.mjs";

const reg = {
  install: { packages: ["@yaykit/ui"], css: [] },
  exports: ["Button"],
  components: [
    { slug: "button", name: "Button", description: "Press it.", category: "Actions", status: "ready", url: "/primitives/button", sourceFiles: ["components/button.tsx", "lib/cn.ts"] },
    { slug: "badge", name: "Badge", description: "A label.", category: "Data display", status: "ready", url: "/primitives/badge", sourceFiles: ["lib/cn.ts"] },
  ],
  sources: { "components/button.tsx": 'import { cva } from "class-variance-authority";', "lib/cn.ts": "export const cn = 1;", "hooks/use-toggle.ts": "export const useToggle = 1;" },
  helpers: [{ slug: "use-toggle", name: "useToggle", description: "On or off.", category: "State", url: "/helpers/use-toggle", importLine: 'import { useToggle } from "@yaykit/ui";', example: "useToggle();", sourceFiles: ["hooks/use-toggle.ts"] }],
  sections: [{ slug: "live-receipt", name: "Live Receipt", description: "Adds itself up.", category: "Prices", code: "section code" }],
  screens: [{ slug: "fuse-box", name: "Fuse Box", description: "Trips.", category: "Home", code: "screen code" }],
  templates: [{ slug: "shop", name: "Shop", description: "Sell.", files: [{ path: "page.tsx", code: "page" }, { path: "_lib/data.ts", code: "data" }] }],
};
let dir;
const go = async (...argv) => {
  const out = [];
  const code = await run(argv, { registry: async () => reg, log: (l) => out.push(l) });
  return { code, out: out.join("\n") };
};
before(async () => (dir = await mkdtemp(join(tmpdir(), "yaykit-"))));
after(() => rm(dir, { recursive: true, force: true }));

test("section copies one file, and list sections shows them", async () => {
  const to = join(dir, "sections");
  assert.equal((await go("section", "live-receipt", "--dir", to)).code, 0);
  assert.equal(await readFile(join(to, "live-receipt.tsx"), "utf8"), "section code");
  assert.match((await go("list", "sections")).out, /live-receipt +Prices/);
  assert.equal((await go("screen", "fuse-box", "--dir", to)).code, 0);
  assert.equal(await readFile(join(to, "fuse-box.tsx"), "utf8"), "screen code");
  const wrong = await go("section", "receipt", "--dir", to);
  assert.equal(wrong.code, 1);
  assert.match(wrong.out, /Did you mean live-receipt/);
});

test("add copies a primitive with its helpers and says what to install", async () => {
  const to = join(dir, "add");
  const r = await go("add", "button", "badge", "--dir", to);
  assert.equal(r.code, 0);
  assert.equal(await readFile(join(to, "lib/cn.ts"), "utf8"), "export const cn = 1;");
  assert.match(r.out, /npm install class-variance-authority/);
});

test("helpers go by slug or name, and need no styles", async () => {
  const to = join(dir, "helpers");
  const r = await go("add", "useToggle", "--dir", to);
  assert.equal(r.code, 0);
  assert.equal(await readFile(join(to, "hooks/use-toggle.ts"), "utf8"), "export const useToggle = 1;");
  assert.doesNotMatch(r.out, /npm install/);
  assert.match((await go("show", "use-toggle")).out, /## Source \(hooks\/use-toggle\.ts\)/);
  assert.match((await go("list", "helpers")).out, /use-toggle +State/);
});

test("add keeps your edits unless forced", async () => {
  const to = join(dir, "edits");
  await go("add", "badge", "--dir", to);
  await writeFile(join(to, "lib/cn.ts"), "mine");
  assert.match((await go("add", "badge", "--dir", to)).out, /left alone/);
  assert.equal(await readFile(join(to, "lib/cn.ts"), "utf8"), "mine");
  await go("add", "badge", "--dir", to, "--force");
  assert.equal(await readFile(join(to, "lib/cn.ts"), "utf8"), "export const cn = 1;");
});

test("--dry-run writes nothing", async () => {
  const to = join(dir, "dry");
  assert.match((await go("template", "shop", "--dir", to, "--dry-run")).out, /would add/);
  await assert.rejects(readFile(join(to, "page.tsx")));
});

test("never writes outside the folder", async () => {
  for (const path of ["../out.txt", "/etc/out.txt", "."])
    await assert.rejects(writeFiles([{ path, code: "x" }], { dir: join(dir, "safe"), log() {} }), /Refusing/);
});

test("skill, wrong names, unknown commands and bad options", async () => {
  const to = join(dir, "skill");
  assert.equal((await go("skill", "--dir", to)).code, 0);
  assert.match(await readFile(join(to, "SKILL.md"), "utf8"), /^---\nname: yaykit/);
  const wrong = await go("add", "buton");
  assert.equal(wrong.code, 1);
  assert.match(wrong.out, /No primitive called/);
  assert.equal((await go("dance")).code, 1);
  assert.equal((await go("add", "button", "--nope")).code, 1);
  assert.equal((await go("--help")).code, 0);
  assert.match((await go("--version")).out, /^\d+\.\d+\.\d+/);
  assert.match((await go("search")).out, /Say what you're looking for/);
});
