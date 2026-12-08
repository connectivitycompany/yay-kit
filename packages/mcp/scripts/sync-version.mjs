// Keeps src/version.mjs in step with package.json after `changeset version` bumps it.
import { readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const { version } = JSON.parse(await readFile(new URL("package.json", root), "utf8"));
const file = new URL("src/version.mjs", root);
const next = `export const VERSION = ${JSON.stringify(version)};\n`;
if ((await readFile(file, "utf8")) !== next) {
  await writeFile(file, next);
  console.log(`@yaykit/mcp: VERSION set to ${version}`);
}
