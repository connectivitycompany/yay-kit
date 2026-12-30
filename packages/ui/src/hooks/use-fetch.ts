"use client";

import { useCallback, useEffect } from "react";
import { useLatestRequest } from "./use-latest-request";

/** Loads JSON from an address, and again when the address changes. Pass null to wait. For caching, use TanStack Query or SWR. */
export const useFetch = <T,>(url: string | null, init?: RequestInit) => {
  const { data, error, loading, run } = useLatestRequest(async (address: string, signal: AbortSignal) => {
    const answer = await fetch(address, { ...init, signal });
    if (!answer.ok) throw new Error(`${answer.status} ${answer.statusText}`.trim());
    return (await answer.json()) as T;
  });
  const reload = useCallback(() => {
    if (url !== null) void run(url);
  }, [url, run]);
  useEffect(reload, [reload]);
  return { data, error: error as Error | undefined, loading: loading || (url !== null && data === undefined && error === undefined), reload };
};
