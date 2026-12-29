import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { Runner } from "./runner";

export const metadata: Metadata = { title: "Live demo" };

/** The @theme blocks of a stylesheet, without the rest. */
const themeOf = (file: string) => {
  const css = file.replace(/\/\*[\s\S]*?\*\//g, "");
  return [...css.matchAll(/@theme[^{]*\{/g)].map((m) => {
    let depth = 0;
    let end = m.index;
    do {
      if (css[end] === "{") depth++;
      if (css[end] === "}") depth--;
      end++;
    } while (depth || !css.slice(m.index, end).includes("{"));
    return css.slice(m.index, end);
  }).join("\n");
};

/** Runs code from the editor on a docs page. It only works inside a sandboxed frame: see runner.tsx. */
const LivePage = async () => {
  const read = (...path: string[]) => readFile(join(process.cwd(), ...path), "utf8");
  const tokens = join("..", "..", "packages", "tokens", "src");
  const [tailwind, base, colors] = await Promise.all([read("node_modules", "tailwindcss", "theme.css"), read(tokens, "tokens.css"), read(tokens, "colors.css")]);
  const css = `@layer theme { ${themeOf(tailwind)} }
@layer utilities { @tailwind utilities; }
${themeOf(base)}
${themeOf(colors)}
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));`;
  return <Runner css={css} />;
};

export default LivePage;
