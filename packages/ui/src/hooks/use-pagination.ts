"use client";

import { useState } from "react";

/** The page numbers for a list. `from` and `to` go straight into `items.slice(from, to)`. */
export const usePagination = ({ total, perPage = 10, initial = 1 }: { total: number; perPage?: number; initial?: number }) => {
  const [asked, setAsked] = useState(initial);
  const pages = Math.max(1, Math.ceil(total / perPage));
  const within = (n: number) => Math.min(pages, Math.max(1, n));
  // the list can get shorter while someone is on its last page
  const page = within(asked);
  return {
    page,
    pages,
    from: (page - 1) * perPage,
    to: Math.min(total, page * perPage),
    next: () => setAsked(within(page + 1)),
    back: () => setAsked(within(page - 1)),
    goTo: (to: number) => setAsked(within(to)),
    hasNext: page < pages,
    hasBack: page > 1,
  };
};
