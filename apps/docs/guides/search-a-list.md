A list from your server that people can search and keep loading. [useAsyncList](/helpers/use-async-list) handles the waiting, the pages and answers that arrive in the wrong order.

## On your server

Return some items, and a `cursor` that says where the next page starts. Leave it out on the last page.

```json
{ "items": [{ "id": "1", "name": "Ada" }], "cursor": "2" }
```

## In your app

```tsx Customers.tsx
"use client";

import { Alert, Button, Input, Spinner, useAsyncList } from "@yaykit/ui";

interface Customer {
  id: string;
  name: string;
}

export const Customers = () => {
  const { items, filter, setFilter, loading, loadingMore, hasMore, loadMore, error, reload } = useAsyncList<Customer>(async ({ filter, cursor, signal }) => {
    const query = new URLSearchParams({ q: filter, ...(cursor ? { cursor } : {}) });
    const res = await fetch(`/api/customers?${query}`, { signal });
    if (!res.ok) throw new Error(`The server answered ${res.status}`);
    return res.json();
  });

  return (
    <div className="flex flex-col gap-4">
      <Input type="search" aria-label="Search customers" value={filter} onChange={(event) => setFilter(event.target.value)} />
      {error ? <Alert tone="danger">That didn't load. <button onClick={reload}>Try again</button></Alert> : null}
      <ul aria-busy={loading} className={loading ? "opacity-50" : ""}>
        {items.map(({ id, name }) => <li key={id}>{name}</li>)}
      </ul>
      {!loading && !items.length && !error ? <p>No customer called “{filter}”.</p> : null}
      {loading || loadingMore ? <Spinner /> : null}
      {hasMore && !loading ? <Button variant="paper" onClick={loadMore}>Show more</Button> : null}
    </div>
  );
};
```

It waits 300 ms after the last key press before asking. Pass `{ delay: 0 }` as the second argument to ask right away.
