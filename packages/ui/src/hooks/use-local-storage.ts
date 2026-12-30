"use client";

import { useStored } from "./use-stored";

/** State that's still there tomorrow, and the same in every open tab. */
export const useLocalStorage = <T,>(key: string, initial: T) => useStored("localStorage", key, initial);
