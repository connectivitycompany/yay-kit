"use client";

import { Button, toast } from "@yaykit/ui";
import { loadSandbox, type Files } from "@/lib/sandbox";
import { shapes } from "@/lib/looks";
import { designStyles, fontWeights } from "@/lib/design-styles";

const project = (title: string, files: Files, full: boolean): Files => {
  const look = document.documentElement.dataset;
  const palette = look.palette === "custom" ? (look.look ? undefined : "sage") : look.palette;
  const attrs = [`data-theme="${look.theme ?? "light"}"`, palette && `data-palette="${palette}"`, look.style && `data-style="${look.style}"`, look.season && `data-season="${look.season}"`, look.look && `data-look="${look.look}"`].filter(Boolean).join(" ");
  const worn = designStyles.find((s) => s.id === look.look);
  const fonts: readonly string[] = worn ? worn.fonts.map(([, slug]) => slug) : shapes.find((s) => s.id === (look.style ?? "sticker"))!.fonts;
  // only when it's used, so the other demos also run on versions from before it
  const asks = Object.values(files).some((code) => !code.includes("<DialogHost") && /\b(ask|openDialog)\b[^;]*from "@yaykit\/ui"/.test(code));
  return {
    "package.json": JSON.stringify(
      {
        name: "yaykit-demo",
        private: true,
        type: "module",
        scripts: { dev: "vite", build: "vite build" },
        stackblitz: { startCommand: "npm run dev" },
        dependencies: { ...Object.fromEntries(fonts.map((f) => [`@fontsource/${f}`, "^5.0.0"])), "@yaykit/tokens": "latest", "@yaykit/ui": "latest", react: "^19.0.0", "react-dom": "^19.0.0" },
        devDependencies: { "@tailwindcss/vite": "^4.1.0", "@types/react": "^19.0.0", "@types/react-dom": "^19.0.0", "@vitejs/plugin-react": "^5.0.0", tailwindcss: "^4.1.0", typescript: "^5.9.0", vite: "^7.0.0" },
      },
      null,
      2,
    ),
    "vite.config.ts": `import tailwindcss from "@tailwindcss/vite";\nimport react from "@vitejs/plugin-react";\nimport { defineConfig } from "vite";\n\nexport default defineConfig({ plugins: [react(), tailwindcss()] });\n`,
    "tsconfig.json": JSON.stringify({ compilerOptions: { target: "ES2022", lib: ["ES2023", "DOM", "DOM.Iterable"], module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, noEmit: true, skipLibCheck: true, allowImportingTsExtensions: true }, include: ["src"] }, null, 2),
    "index.html": `<!doctype html>\n<html lang="en" ${attrs}>\n  <head>\n    <meta charset="utf-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1" />\n    <title>YaYKit | ${title}</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n`,
    "src/index.css": `${fonts.flatMap((f) => fontWeights(f).map((w) => `@import "@fontsource/${f}/${w}.css";\n`)).join("")}@import "tailwindcss";\n@import "@yaykit/tokens/tokens.css";\n@import "@yaykit/tokens/themes.css";\n@import "@yaykit/tokens/colors.css";\n${worn ? `@import "@yaykit/tokens/looks.css";\n` : ""}@import "@yaykit/ui/styles.css";\n@source "../node_modules/@yaykit/ui/dist";\n\n@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));\n\nbody {\n  min-height: 100dvh;\n  background: var(--yay-color-canvas);\n  color: var(--yay-color-fg);\n  font-family: var(--yay-font-body-stack);\n}\n`,
    "src/main.tsx": `import { createRoot } from "react-dom/client";\nimport { ${asks ? "DialogHost, " : ""}Toaster } from "@yaykit/ui";\nimport Demo from "./Demo";\nimport "./index.css";\n\ncreateRoot(document.getElementById("root")!).render(\n  <>\n    ${full ? "<Demo />" : `<main className="flex min-h-dvh flex-wrap items-center justify-center gap-5 p-8 [:where(&>*)]:max-w-full">\n      <Demo />\n    </main>`}\n    <Toaster />\n${asks ? "    <DialogHost />\n" : ""}  </>,\n);\n`,
    ...files,
  };
};

const send = (title: string, files: Files, full: boolean) => {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = "https://stackblitz.com/run?file=src%2FDemo.tsx";
  form.target = "_blank";
  form.rel = "noopener";
  form.hidden = true;
  const add = (name: string, value: string) => {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.append(input);
  };
  add("project[title]", `YaYKit | ${title}`);
  add("project[description]", "A YaYKit demo from yaykit.co");
  add("project[template]", "node");
  // a form field turns line breaks into CRLF; StackBlitz reads both
  for (const [path, code] of Object.entries(project(title, files, full))) add(`project[files][${path}]`, code);
  document.body.append(form);
  form.submit();
  form.remove();
};

/** Opens a new tab with a small project that runs the demo: these files, or the ones found by slug and demo. */
export const OpenInStackBlitz = ({ title, files, slug, demo, full = false }: { title: string; files?: Files; slug?: string; demo?: string; full?: boolean }) => {
  const load = () => (files || !slug ? undefined : loadSandbox(slug));
  const open = async () => {
    try {
      const found = files ?? (await load())?.[demo!];
      if (!found) throw new Error("no files");
      send(title, found, full);
    } catch {
      toast.danger("Couldn't open it. Please try again.");
    }
  };
  return (
    <Button size="sm" variant="ghost" onClick={open} onPointerEnter={load} onFocus={load}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M10 13.6H4.2L15 2l-3 8.4h5.8L7 22Z" /></svg>
      Open in StackBlitz
      <span className="sr-only"> ({title}, opens in a new tab)</span>
    </Button>
  );
};
