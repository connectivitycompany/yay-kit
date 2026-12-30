"use client";

import { Button, usePagination } from "@yaykit/ui";

const Example = () => {
  const orders = Array.from({ length: 23 }, (_, i) => `Order ${i + 1}`);
  const { page, pages, from, to, next, back, hasNext, hasBack } = usePagination({ total: orders.length, perPage: 5 });
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ul className="m-0 min-h-32 ps-5">{orders.slice(from, to).map((order) => <li key={order}>{order}</li>)}</ul>
      <div className="flex items-center justify-between">
        <Button size="sm" variant="paper" disabled={!hasBack} onClick={back}>Back</Button>
        <span className="tabular-nums">{page} / {pages}</span>
        <Button size="sm" variant="paper" disabled={!hasNext} onClick={next}>Next</Button>
      </div>
    </div>
  );
};

export default Example;
