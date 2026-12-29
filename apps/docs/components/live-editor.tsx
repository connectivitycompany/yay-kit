"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Button, cn, toast } from "@yaykit/ui";
import { MAIN, SEALED, type Files, type FromFrame, type ToFrame } from "@/lib/sandbox";
import { FrameLoader } from "./live-frame";

const looks = () => ({ ...document.documentElement.dataset }) as Record<string, string>;

/** Demos that open something over the page need more room than they take up at first. */
const opens = /Dialog|Drawer|Sheet|Menu|Popover|Select|Combobox|Picker|Command|Lightbox|Tour|HoverCard/;

/** The demo and its code, side by side in one box: change the code and the demo follows. */
export const LiveEditor = ({ title, files, code, onCode, full = false }: { title: string; files: Files; code: string; onCode: (code: string) => void; full?: boolean }) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [ran, setRan] = useState(false);
  const [height, setHeight] = useState(0);
  const [error, setError] = useState("");
  const [slow, setSlow] = useState(false);
  const waiting = useRef<ReturnType<typeof setTimeout>>(undefined);
  // a new key starts the frame again
  const [round, setRound] = useState(0);
  const hint = useId();
  const original = files[MAIN]!;

  useEffect(() => {
    const hear = (e: MessageEvent<FromFrame>) => {
      if (e.source !== frame.current?.contentWindow) return;
      const m = e.data;
      if (m?.yay === "ready") setReady(true);
      if (m?.yay === "error" || m?.yay === "ran") {
        clearTimeout(waiting.current);
        setSlow(false);
      }
      if (m?.yay === "error") {
        setRan(true);
        setError(m.message);
      }
      if (m?.yay === "ran") {
        setRan(true);
        setError("");
      }
      if (m?.yay === "ran" || m?.yay === "size") setHeight(m.height);
    };
    window.addEventListener("message", hear);
    return () => {
      window.removeEventListener("message", hear);
      clearTimeout(waiting.current);
    };
  }, []);

  const post = (m: ToFrame) => frame.current?.contentWindow?.postMessage(m, "*");

  useEffect(() => {
    if (!ready) return;
    const tell = () => post({ yay: "look", look: looks() });
    tell();
    const seen = new MutationObserver(tell);
    seen.observe(document.documentElement, { attributeFilter: ["data-theme", "data-palette", "data-style", "data-season", "data-look"] });
    return () => seen.disconnect();
  }, [ready, round]);

  const first = useRef(true);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      post({ yay: "run", files: { ...files, [MAIN]: code }, full });
      clearTimeout(waiting.current);
      waiting.current = setTimeout(() => setSlow(true), 4000);
    }, first.current ? 0 : 350);
    first.current = false;
    return () => clearTimeout(t);
  }, [ready, round, files, code, full]);

  const reset = () => {
    onCode(original);
    setError("");
    setSlow(false);
    clearTimeout(waiting.current);
    setReady(false);
    setRan(false);
    first.current = true;
    setRound((r) => r + 1);
  };
  const copy = () => navigator.clipboard.writeText(code).then(() => toast.success("Copied! Yay."), () => toast.danger("Couldn't copy it. Please try again."));

  /** Enter keeps the line's indent. Tab is left alone, so the keyboard can always get out. */
  const enter = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey || e.metaKey || e.ctrlKey || e.nativeEvent.isComposing) return;
    const el = e.currentTarget;
    const before = el.value.slice(0, el.selectionStart);
    const indent = before.slice(before.lastIndexOf("\n") + 1).match(/^ */)![0];
    if (!indent) return;
    e.preventDefault();
    // insertText keeps undo working
    document.execCommand("insertText", false, `\n${indent}`);
  };

  return (
    <div className="overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-[#1d1a2b] text-[#fff6e9] shadow-sticker">
      <div className="relative bg-canvas" style={{ height: Math.min(720, Math.max(full ? 560 : opens.test(original) ? 460 : 260, height)) }}>
        {ran ? null : <FrameLoader />}
        <iframe key={round} ref={frame} src="/demo/live" title={`${title}, live result`} sandbox={`allow-scripts allow-forms allow-modals allow-popups${SEALED ? "" : " allow-same-origin"}`} className={cn("absolute inset-0 size-full border-0 transition-opacity duration-300", ran ? "" : "opacity-0")} />
      </div>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-2">
        <p role="status" className={cn("m-0 min-w-0 flex-1 basis-60 text-sm [overflow-wrap:anywhere]", error || slow ? "font-semibold text-[#ffb3a3]" : "text-[#fff6e9]/75")}>
          {slow ? "This code isn't finishing. Copy it if you want to keep it, then reload the page." : error || (code === original ? "Change the code. The demo follows." : "Showing your version.")}
        </p>
        <div className="flex gap-2">
          <Button size="sm" variant="sunny" disabled={code === original && !error && !slow} onClick={reset}>Reset</Button>
          <Button size="sm" variant="sunny" onClick={copy}>Copy</Button>
        </div>
      </div>
      <textarea
        aria-label={`${title}, code`}
        aria-describedby={hint}
        value={code}
        onChange={(e) => onCode(e.target.value)}
        onKeyDown={enter}
        rows={Math.min(24, Math.max(8, code.split("\n").length + 1))}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        wrap="off"
        className="block w-full resize-y overflow-auto border-0 border-t-2 border-[#fff6e9]/15 bg-transparent px-5 py-4 font-mono text-base leading-relaxed text-inherit caret-[#ffc531] outline-none [scrollbar-color:rgb(255_246_233/0.28)_transparent] selection:bg-[#ffc531] selection:text-[#1d1a2b] focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-dashed focus-visible:outline-[#ffd866] sm:text-[0.85rem]"
      />
      <span id={hint} className="sr-only">The live result above updates as you type. Tab moves on.</span>
    </div>
  );
};
