"use client";

import { useEffect, useState } from "react";

/** The id of the section being read, for a table of contents. `offset` is the height of a sticky header. */
export const useActiveHeading = (ids: string[], offset = 96) => {
  const [active, setActive] = useState<string>();
  const key = ids.join(" ");
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const found = key.split(" ").map((id) => document.getElementById(id)).filter((el) => el !== null);
      const passed = found.filter((el) => el.getBoundingClientRect().top <= offset + 1);
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setActive((atEnd ? found : passed).at(-1)?.id ?? found[0]?.id);
    };
    const later = () => {
      frame ||= requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", later);
      window.removeEventListener("resize", later);
    };
  }, [key, offset]);
  return active;
};
