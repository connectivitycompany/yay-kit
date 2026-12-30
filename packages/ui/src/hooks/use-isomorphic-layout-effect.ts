"use client";

import { useEffect, useLayoutEffect } from "react";

/** useLayoutEffect in the browser and useEffect on the server, where a layout effect can't run. */
export const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
