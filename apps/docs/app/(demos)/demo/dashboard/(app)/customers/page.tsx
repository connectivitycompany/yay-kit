"use client";

import { Avatar, AvatarFallback, Card, Input } from "@yaykit/ui";
import { useState } from "react";
import { customerList, money } from "../../_lib/data";

const CustomersPage = () => {
  const [q, setQ] = useState("");
  const shown = customerList.filter((c) => (c.name + c.email).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="max-w-sm">
        <Input type="search" aria-label="Search customers" placeholder="Search customers…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <p className="m-0 text-sm text-fg-muted" aria-live="polite">{shown.length} customers</p>
      <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((c) => (
          <li key={c.id}>
            <Card className="flex-row items-center gap-4 p-5">
              <Avatar size="lg"><AvatarFallback tone={c.tone}>{c.name.split(" ").map((w) => w[0]).join("")}</AvatarFallback></Avatar>
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate font-display font-extrabold">{c.name}</p>
                <p className="m-0 truncate text-sm text-fg-muted">{c.email}</p>
                <p className="m-0 mt-1 text-sm">
                  <span className="font-semibold tabular-nums">{c.orders}</span> orders · <span className="font-semibold tabular-nums">{money.format(c.spent)}</span>
                </p>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
};

export default CustomersPage;
