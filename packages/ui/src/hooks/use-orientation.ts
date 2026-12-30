"use client";

import { useMediaQuery } from "./use-media-query";

/** "portrait" when the window is taller than it's wide, otherwise "landscape". */
export const useOrientation = (): "portrait" | "landscape" => (useMediaQuery("(orientation: portrait)") ? "portrait" : "landscape");
