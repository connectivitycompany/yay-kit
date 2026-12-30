"use client";

import { Button, Input, useAsyncList } from "@yaykit/ui";

const Example = () => {
  const { items, filter, setFilter, loading, hasMore, loadMore } = useAsyncList<string, number>(async ({ filter, cursor = 0 }) => {
    // your server would do this
    await new Promise((done) => setTimeout(done, 500));
    const found = Array.from({ length: 40 }, (_, i) => `Order ${i + 101}`).filter((order) => order.includes(filter));
    return { items: found.slice(cursor, cursor + 4), cursor: cursor + 4 < found.length ? cursor + 4 : null };
  });
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Input type="search" aria-label="Search orders" placeholder="Try 12" value={filter} onChange={(event) => setFilter(event.target.value)} />
      <ul aria-busy={loading} aria-label="Orders" className={`m-0 list-none p-0 transition-opacity duration-300 ${loading ? "opacity-50" : ""}`}>
        {items.map((order) => <li key={order}>{order}</li>)}
      </ul>
      {hasMore ? <Button variant="paper" size="sm" onClick={loadMore}>Show more</Button> : null}
    </div>
  );
};

export default Example;
