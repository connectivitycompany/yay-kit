"use client";

import { useMediaQuery } from "./use-media-query";

/** True on a narrow window, up to where Tailwind's `md` starts. For layout alone, plain `md:` classes are better. */
export const useIsMobile = (below = 768) => useMediaQuery(`(max-width: ${below - 0.02}px)`);
