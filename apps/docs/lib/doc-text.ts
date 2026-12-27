import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

/** What each primitive's page says, as plain text: the registry and the pages for AI tools read it. */
export const docsBySlug = async () => {
  const dir = join(process.cwd(), "lib");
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
