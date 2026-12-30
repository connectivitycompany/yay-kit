"use client";

import { useEffect, useState } from "react";

export type ScriptStatus = "idle" | "loading" | "ready" | "error";

const loaded = new Map<string, Promise<void>>();

const load = (src: string) => {
  const known = loaded.get(src);
  if (known) return known;
  const promise = new Promise<void>((resolve, reject) => {
    const script = Object.assign(document.createElement("script"), { src, async: true });
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      loaded.delete(src);
      reject(new Error(`Couldn't load ${src}`));
    };
    document.head.append(script);
  });
  loaded.set(src, promise);
  return promise;
};

/** Loads someone else's script once, however many components ask for it. Pass null to wait. Only use addresses you trust. */
export const useScript = (src: string | null): ScriptStatus => {
  const [state, setState] = useState<{ src: string | null; status: ScriptStatus }>({ src: null, status: "idle" });
  useEffect(() => {
    if (src === null) return;
    let gone = false;
    const say = (status: ScriptStatus) => !gone && setState({ src, status });
    load(src).then(() => say("ready"), () => say("error"));
    return () => {
      gone = true;
    };
  }, [src]);
  return src === null ? "idle" : state.src === src ? state.status : "loading";
};
