"use client";

import { useStored } from "./use-stored";

/** Follows a stored value that something else writes. Null when there's nothing. */
export const useReadLocalStorage = <T,>(key: string) => useStored<T | null>("localStorage", key, null)[0];
