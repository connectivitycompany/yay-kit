"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useEventCallback } from "./use-event-callback";

/** Runs a request and keeps only the newest answer. An older one that arrives late is ignored, and its signal is aborted. */
export const useLatestRequest = <I, T>(ask: (input: I, signal: AbortSignal) => Promise<T>) => {
  const [state, setState] = useState<{ data?: T; error?: unknown; loading: boolean }>({ loading: false });
  const current = useRef<AbortController>(null);
  const latest = useEventCallback(ask);
  const run = useCallback(async (input: I) => {
    current.current?.abort();
    const mine = (current.current = new AbortController());
    setState((was) => ({ ...was, error: undefined, loading: true }));
    try {
      const data = await latest(input, mine.signal);
      if (!mine.signal.aborted) setState({ data, loading: false });
    } catch (error) {
      if (!mine.signal.aborted) setState({ error, loading: false });
    }
  }, [latest]);
  useEffect(() => () => current.current?.abort(), []);
  return { ...state, run };
};
