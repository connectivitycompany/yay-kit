import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** The calls as plain text. lib/helper-calls.ts runs in the browser, so on the server its file is read instead. */
export const helperCalls = async (slug: string) => {
  const text = await readFile(join(process.cwd(), "lib", "helper-calls.ts"), "utf8");
  const start = text.search(new RegExp(`^  "?${slug}"?: `, "m"));
  if (start < 0) return [];
  const rest = text.slice(start + 1), end = rest.search(/^  "?[a-z][\w-]*"?: |^\};/m);
  const part = rest.slice(0, end < 0 ? undefined : end);
  const read = (literal?: string) => (literal ? (JSON.parse(literal) as string) : "");
  const setup = read(/setup: ("(?:[^"\\]|\\.)*")/.exec(part)?.[1]);
  const calls = [...part.matchAll(/^ +\[("(?:[^"\\]|\\.)*"), \(\) => /gm)].map((found) => `${read(found[1])};`);
  return [...(setup ? [setup, ""] : []), ...calls];
};
