"use client";

import { useEffect } from "react";

/** Changes the tab's title, and puts the old one back when the component goes away. In Next.js, use `metadata` for the page's own title. */
export const useDocumentTitle = (title: string | null) => {
  useEffect(() => {
    if (title === null) return;
    const before = document.title;
    document.title = title;
    return () => {
      document.title = before;
    };
  }, [title]);
};
