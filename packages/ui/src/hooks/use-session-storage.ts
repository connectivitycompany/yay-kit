"use client";

import { useStored } from "./use-stored";

/** State that survives a reload and is gone when the tab closes. */
export const useSessionStorage = <T,>(key: string, initial: T) => useStored("sessionStorage", key, initial);
