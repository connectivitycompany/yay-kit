In the Next.js App Router, pages run on the server unless you say otherwise. Most of YaYKit just works there. These are the few rules.

## Use primitives anywhere

Files that need the browser start with `"use client"` already. A server page can use them directly, and load its data right there.

```tsx app/orders/page.tsx
import { Badge, Card } from "@yaykit/ui";
import { getOrders } from "@/lib/orders";
import { DeleteButton } from "./delete-button";

const Orders = async () => {
  const orders = await getOrders();
  return (
    <ul className="grid gap-3">
      {orders.map(({ id, title, status }) => (
        <li key={id}>
          <Card className="flex items-center gap-3 p-4">
            <span className="flex-1">{title}</span>
            <Badge>{status}</Badge>
            <DeleteButton id={id} />
          </Card>
        </li>
      ))}
    </ul>
  );
};

export default Orders;
```

## Clicks need a client file

The server can't send a function to the browser, so `onClick` on a server page is an error. Move only that button to its own file.

```tsx app/orders/delete-button.tsx
"use client";

import { ask, Button } from "@yaykit/ui";
import { deleteOrder } from "./actions";

export const DeleteButton = ({ id }: { id: string }) => (
  <Button variant="paper" onClick={async () => (await ask({ title: "Delete this order?", action: "Delete", tone: "danger" })) && deleteOrder(id)}>
    Delete
  </Button>
);
```

Two exceptions are fine on the server: server actions, such as `<form action={save}>`, and passing other pieces as `children`.

## What only runs in the browser

- Hooks, `toast`, `ask` and `openDialog`. Call them from a client file.
- `buttonVariants` and similar functions. On the server, use `<Button asChild>` around your link instead.
- Props that take a function, such as a table's custom cells or `onValueChange`.

Plain functions like `cn` and `formatPrice` work in both places.
