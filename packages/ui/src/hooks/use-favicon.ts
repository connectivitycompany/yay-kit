"use client";

import { useEffect } from "react";

/** Swaps the tab's icon, and puts the old one back afterwards. Pass null to leave it alone. */
export const useFavicon = (href: string | null) => {
  useEffect(() => {
    if (href === null) return;
    // the page's own icons step aside, so there's only one to choose from
    const own = [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')];
    const link = Object.assign(document.createElement("link"), { rel: "icon", href });
    own.forEach((icon) => {
      icon.rel = "yay-resting-icon";
    });
    document.head.append(link);
    return () => {
      link.remove();
      own.forEach((icon) => {
        icon.rel = "icon";
      });
    };
  }, [href]);
};
