import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { parse } from "@babel/parser";
import { SITE_URL } from "./site";

/* The code on a primitive's page is shortened for reading. To run it somewhere else we need all of it,
   so this takes what the live preview really renders, plus every helper it uses in the same file. */

type Node = { type: string; start: number; end: number } & Record<string, unknown>;
type Part = { node: Node; code: string; needs: Set<string> };

const isNode = (v: unknown): v is Node => typeof v === "object" && v !== null && typeof (v as Node).type === "string";

const names = (root: unknown, out = new Set<string>()): Set<string> => {
  if (Array.isArray(root)) root.forEach((n) => names(n, out));
  else if (isNode(root)) {
    if (root.type === "Identifier" || root.type === "JSXIdentifier") out.add(root.name as string);
    for (const [key, value] of Object.entries(root)) {
      if (key === "loc" || key.endsWith("Comments")) continue;
      // `a.name` and `{ name: … }` aren't uses of `name`
      if (key === "property" && !root.computed) continue;
      if (key === "key" && !root.computed && !root.shorthand) continue;
      if (key === "name" && root.type === "JSXAttribute") continue;
      names(value, out);
    }
  }
  return out;
};

const keyOf = (p: Node) => {
  const k = p.key as Node | undefined;
  return k ? ((k.name ?? k.value) as string) : undefined;
};
const props = (o: Node) => Object.fromEntries((o.properties as Node[]).filter((p) => p.type === "ObjectProperty").map((p) => [keyOf(p)!, p.value as Node]));
/** Moves a piece of code to the left edge, then in by `by` spaces. */
const reindent = (code: string, by: number) => {
  const [first = "", ...rest] = code.split("\n");
  const last = rest.at(-1)?.match(/^ */)![0].length ?? 0;
  return [first, ...rest.map((l) => (l.trim() ? " ".repeat(by) + l.slice(Math.min(last, l.match(/^ */)![0].length)) : ""))].join("\n");
};
const body = (fn: Node) => fn.body as Node;

export type Sandbox = Record<string, Record<string, string>>;

const readFileSandboxes = async (dir: string, file: string) => {
  const src = await readFile(join(dir, file), "utf8");
  const text = (n: Node) => src.slice(n.start, n.end);
  const program = (parse(src, { sourceType: "module", plugins: ["typescript", "jsx"] }) as unknown as { program: { body: Node[] } }).program.body;

  const parts = new Map<string, Part>();
  const imported = new Map<string, { from: string; code: string }>();
  let docs: Node | undefined;

  for (const st of program) {
    if (st.type === "ImportDeclaration") {
      const from = (st.source as Node).value as string;
      for (const sp of st.specifiers as Node[]) {
        const isType = st.importKind === "type" || sp.importKind === "type";
        const code = sp.type === "ImportSpecifier" ? `${isType ? "type " : ""}${text(sp).replace(/^type /, "")}` : "";
        imported.set((sp.local as Node).name as string, { from, code });
      }
      continue;
    }
    const decl = st.type === "ExportNamedDeclaration" ? (st.declaration as Node) : st;
    if (decl?.type === "VariableDeclaration") {
      // one part for `const a = 1, b = 2`, so using both doesn't copy the line twice
      const part = { node: decl, code: text(decl), needs: names(decl) };
      for (const d of decl.declarations as Node[]) {
        const id = d.id as Node;
        if (st.type === "ExportNamedDeclaration" && /Docs$/.test(id.name as string)) docs = d.init as Node;
        for (const n of id.type === "Identifier" ? [id.name as string] : names(id)) parts.set(n, part);
      }
    } else if (decl?.id) parts.set((decl.id as Node).name as string, { node: decl, code: text(decl), needs: names(decl) });
  }

  const out: Record<string, Sandbox> = {};
  if (!docs) return out;

  const build = (render: Node, params: Map<string, Node>) => {
    const used = new Set<Part>();
    const imports = new Map<string, Set<string>>();
    const consts: string[] = [];
    const seen = new Set<string>();
    const need = (all: Set<string>) => {
      for (const n of all) {
        if (seen.has(n)) continue;
        seen.add(n);
        const param = params.get(n);
        if (param) {
          consts.push(`const ${n} = ${text(param)};`);
          need(names(param));
        } else if (parts.has(n)) {
          const p = parts.get(n)!;
          used.add(p);
          need(p.needs);
        } else if (imported.has(n)) {
          const { from, code } = imported.get(n)!;
          if (!imports.has(from)) imports.set(from, new Set());
          imports.get(from)!.add(code);
        }
      }
    };
    need(names(render));
    const helpers = [...used].sort((a, b) => a.node.start - b.node.start).map((p) => p.code);
    // React types are global in the docs project, not in a fresh one
    const whole = [...helpers, ...consts, text(render)].join("\n");
    const lines = [
      ...(/\bReact\./.test(whole) ? [`import type * as React from "react";`] : []),
      ...[...imports].map(([from, list]) => `import { ${[...list].sort().join(", ")} } from "${from}";`),
    ];
    const b = body(render), name = seen.has("LiveDemo") ? "Example" : "LiveDemo";
    const inner = b.type === "BlockStatement" ? reindent(text(b), 0) : `(\n  ${reindent(text(b), 2)}\n)`;
    const code = [lines.join("\n"), ...helpers, ...consts, `const ${name} = () => ${inner};\n\nexport default ${name};`].filter(Boolean).join("\n\n");
    return { code, locals: [...imports.keys()].filter((f) => f.startsWith("./")) };
  };

  for (const entry of docs.properties as Node[]) {
    if (entry.type !== "ObjectProperty") continue;
    let value = entry.value as Node;
    const params = new Map<string, Node>();
    if (value.type === "CallExpression") {
      const helper = parts.get((value.callee as Node).name as string);
      const fn = (helper?.node.declarations as Node[] | undefined)?.[0]?.init as Node | undefined;
      if (!fn || fn.type !== "ArrowFunctionExpression") continue;
      const args = value.arguments as Node[];
      (fn.params as Node[]).forEach((p, i) => {
        const id = p.type === "AssignmentPattern" ? (p.left as Node) : p;
        if (args[i]) params.set(id.name as string, args[i]);
      });
      value = body(fn);
    }
    if (value.type !== "ObjectExpression") continue;
    const sections = props(value).sections;
    if (sections?.type !== "ArrayExpression") continue;
    const demos: Sandbox = {};
    for (const s of sections.elements as Node[]) {
      if (s.type !== "ObjectExpression") continue;
      const p = props(s);
      const render = p.render?.type === "Identifier" ? params.get(p.render.name as string) : p.render;
      if (p.id?.type !== "StringLiteral" || render?.type !== "ArrowFunctionExpression") continue;
      const { code, locals } = build(render, params);
      const files: Record<string, string> = { "src/Demo.tsx": `${code.replaceAll('"/media/', `"${SITE_URL}/media/`)}\n` };
      for (const l of locals) files[`src/${l.slice(2)}.ts`] = await readFile(join(dir, `${l.slice(2)}.ts`), "utf8");
      demos[p.id.value as string] = files;
    }
    out[keyOf(entry)!] = demos;
  }
  return out;
};

let all: Promise<Record<string, Sandbox>> | undefined;

/** Every live preview as files that run on their own: slug → demo → files. */
export const sandboxes = () =>
  (all ??= (async () => {
    const dir = join(process.cwd(), "lib");
    const files = (await readdir(dir)).filter((f) => /^docs-.*\.tsx$/.test(f));
    return Object.assign({}, ...(await Promise.all(files.map((f) => readFileSandboxes(dir, f)))));
  })());
