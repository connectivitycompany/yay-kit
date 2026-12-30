"use client";

import * as React from "react";
import { Component, useEffect, useRef, useState, type ComponentType, type ReactNode, type RefObject } from "react";
import * as jsxRuntime from "react/jsx-runtime";
import * as kit from "@yaykit/ui";
import { transform } from "sucrase";
import { compile } from "tailwindcss";
import { guardLoops, makeTick } from "@/lib/loop-guard";
import { MAIN, SEALED, type Files, type FromFrame, type ToFrame } from "@/lib/sandbox";

const say = (m: FromFrame) => window.parent.postMessage(m, "*");
const words = (e: unknown) => (e instanceof Error ? e.message : String(e)).split("\n")[0]!.replace(/^Error transforming [^:]+: /, "");

const tick = makeTick();

type Run = (require: (name: string) => unknown, exports: Record<string, unknown>, tick: unknown) => void;

/**
 * In a sealed frame the browser hides what goes wrong later (after a click, in a promise) in code made by our own
 * scripts, which count as coming from elsewhere there. An inline script has no such limit.
 */
const evaluate = (code: string): Run => {
  new Function(code); // finds typing mistakes, with their message
  const holder = window as unknown as { __yay?: Run };
  const script = document.createElement("script");
  script.textContent = `window.__yay = function (require, exports, __tick) {${code}\n}`;
  document.head.append(script);
  script.remove();
  const run = holder.__yay!;
  delete holder.__yay;
  return run;
};

/** Turns the files into a component. `import` reaches React, the kit and the files next to it, nothing else. */
const load = (files: Files): ComponentType => {
  const done: Record<string, Record<string, unknown>> = {};
  const file = (path: string) => {
    if (done[path]) return done[path];
    const exports: Record<string, unknown> = (done[path] = {});
    const { code } = transform(files[path]!, { transforms: ["typescript", "jsx", "imports"], jsxRuntime: "automatic", production: true });
    const need = (name: string) => {
      if (name === "react") return { ...React, default: React, __esModule: true };
      if (name === "react/jsx-runtime") return jsxRuntime;
      if (name === "@yaykit/ui") return kit;
      const local = Object.keys(files).find((f) => f.replace(/\.tsx?$/, "") === `src/${name.replace(/^\.\//, "")}`);
      if (local) return file(local);
      throw new Error(`Only "react" and "@yaykit/ui" can be imported here, not "${name}".`);
    };
    evaluate(guardLoops(code))(need, exports, tick);
    return exports;
  };
  const main = file(MAIN).default;
  if (typeof main !== "function") throw new Error("Keep one “export default” component, so there's something to show.");
  return main as ComponentType;
};

/** Every class the page's own stylesheet has, so ours can hold them all in the right order. */
const pageClasses = () => {
  const found = new Set<string>();
  const walk = (rules: CSSRuleList) => {
    for (const r of rules) {
      if ("selectorText" in r) for (const m of (r as CSSStyleRule).selectorText.matchAll(/\.((?:\\.|[\w-])+)/g)) found.add(m[1]!.replace(/\\(.)/g, "$1"));
      if ("cssRules" in r) walk((r as CSSGroupingRule).cssRules);
    }
  };
  for (const s of document.styleSheets) {
    try {
      walk(s.cssRules);
    } catch {
      // a stylesheet from another place can't be read: its classes still work, only their order may differ
    }
  }
  return [...found];
};

class Catch extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  componentDidCatch(e: unknown) {
    say({ yay: "error", message: words(e) });
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const Ran = ({ box }: { box: RefObject<HTMLDivElement | null> }) => {
  useEffect(() => say({ yay: "ran", height: box.current!.scrollHeight }), [box]);
  return null;
};

export const Runner = ({ css }: { css: string }) => {
  const box = useRef<HTMLDivElement>(null);
  const [demo, setDemo] = useState<{ Demo: ComponentType; full: boolean; n: number } | null>(null);

  useEffect(() => {
    // Without the sandbox this code would run as the site itself, so another site could put its own code in.
    if ((SEALED && self.origin !== "null") || window.parent === window) return;

    const style = document.createElement("style");
    document.head.append(style);
    let sheet: ReturnType<typeof compile> | undefined;
    let n = 0;
    const run = async (files: Files, full: boolean) => {
      const mine = ++n;
      try {
        const Demo = load(files);
        const known = sheet ? [] : pageClasses();
        sheet ??= compile(css);
        const made = (await sheet).build([...known, ...Object.values(files).flatMap((f) => f.split(/[\s"'`]+/))]);
        if (mine !== n) return;
        style.textContent = made;
        setDemo({ Demo, full, n: mine });
      } catch (e) {
        if (mine === n) say({ yay: "error", message: words(e) });
      }
    };
    const hear = (e: MessageEvent<ToFrame>) => {
      if (e.source !== window.parent || (!SEALED && e.origin !== self.origin)) return;
      if (e.data?.yay === "run") void run(e.data.files, e.data.full);
      if (e.data?.yay === "look") {
        const root = document.documentElement;
        root.classList.add("yay-switching");
        for (const k of ["theme", "palette", "style", "season"]) {
          if (e.data.look[k]) root.dataset[k] = e.data.look[k];
          else delete root.dataset[k];
        }
        setTimeout(() => root.classList.remove("yay-switching"), 100);
      }
    };
    const oops = (e: ErrorEvent) => say({ yay: "error", message: words(e.error ?? e.message) });
    const refused = (e: PromiseRejectionEvent) => say({ yay: "error", message: words(e.reason) });
    const size = new ResizeObserver(() => box.current && say({ yay: "size", height: box.current.scrollHeight }));
    size.observe(box.current!);
    window.addEventListener("message", hear);
    window.addEventListener("error", oops);
    window.addEventListener("unhandledrejection", refused);
    say({ yay: "ready" });
    return () => {
      size.disconnect();
      window.removeEventListener("message", hear);
      window.removeEventListener("error", oops);
      window.removeEventListener("unhandledrejection", refused);
      style.remove();
    };
  }, [css]);

  return (
    <div ref={box}>
      {demo ? (
        <Catch key={demo.n}>
          {demo.full ? <demo.Demo /> : <div className="flex min-h-65 flex-wrap content-center items-center justify-center gap-5 p-8 [:where(&>*)]:max-w-full"><demo.Demo /></div>}
          <Ran box={box} />
        </Catch>
      ) : null}
      {/* the examples expect what a real layout has; toasts come from the site's own */}
      <kit.DialogHost />
    </div>
  );
};
