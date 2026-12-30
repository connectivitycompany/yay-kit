"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useEventCallback } from "./use-event-callback";

interface Ask<C> {
  /** What the person typed. */
  filter: string;
  /** Where the last page ended. Undefined for the first one. */
  cursor?: C;
  signal: AbortSignal;
}

interface Page<T, C> {
  items: T[];
  /** Where the next page starts. Leave it out on the last one. */
  cursor?: C | null;
}

interface State<T, C> {
  items: T[];
  cursor?: C;
  error?: unknown;
  loading: boolean;
  loadingMore: boolean;
}

/** A list from your server that can be searched and loaded page by page. Only the newest search counts. */
export const useAsyncList = <T, C = string>(load: (ask: Ask<C>) => Promise<Page<T, C>>, { filter: first = "", delay = 300 }: { filter?: string; delay?: number } = {}) => {
  const [{ cursor, ...state }, setState] = useState<State<T, C>>({ items: [], loading: true, loadingMore: false });
  const [filter, writeFilter] = useState(first);
  const latest = useEventCallback(load);
  const current = useRef<AbortController>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const run = useCallback(async (text: string, from?: C) => {
    clearTimeout(timer.current);
    current.current?.abort();
    const mine = (current.current = new AbortController());
    const more = from !== undefined;
    setState((was) => ({ ...was, error: undefined, loading: !more, loadingMore: more }));
    try {
      const page = await latest({ filter: text, cursor: from, signal: mine.signal });
      if (mine.signal.aborted) return;
      setState((was) => ({ items: more ? [...was.items, ...page.items] : page.items, cursor: page.cursor ?? undefined, loading: false, loadingMore: false }));
    } catch (error) {
      if (!mine.signal.aborted) setState((was) => ({ ...was, error, loading: false, loadingMore: false }));
    }
  }, [latest]);

  useEffect(() => {
    void run(first);
    return () => {
      clearTimeout(timer.current);
      current.current?.abort();
    };
    // only once: later searches go through setFilter
  }, [run]);

  const setFilter = (text: string) => {
    writeFilter(text);
    clearTimeout(timer.current);
    current.current?.abort();
    setState((was) => ({ ...was, loading: true, loadingMore: false }));
    timer.current = setTimeout(() => void run(text), delay);
  };

  return {
    ...state,
    filter,
    setFilter,
    hasMore: cursor !== undefined,
    loadMore: () => {
      if (cursor !== undefined && !state.loading && !state.loadingMore) void run(filter, cursor);
    },
    reload: () => void run(filter),
  };
};
