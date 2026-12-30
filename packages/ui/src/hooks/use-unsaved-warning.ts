"use client";

import { useEffect } from "react";

/** The browser asks "Leave site?" before closing or reloading while `unsaved` is true. Links inside your app don't trigger it. */
export const useUnsavedWarning = (unsaved: boolean) => {
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);
};
