"use client";

import { useRef, useState } from "react";

/** Runs a save, keeps one going at a time, and turns a returned message or a throw into an error. */
export const useSave = (failed: string) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const running = useRef(false);
  const save = async (work: () => Promise<string | void> | string | void) => {
    if (running.current) return false;
    running.current = true;
    setBusy(true);
    setError("");
    try {
      const problem = await work();
      if (problem) setError(problem);
      return !problem;
    } catch {
      setError(failed);
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  };
  return { busy, error, setError, save };
};

export const Problem = ({ children }: { children?: string }) => (children ? <p role="alert" className="m-0 text-sm font-semibold text-danger">{children}</p> : null);

export const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
