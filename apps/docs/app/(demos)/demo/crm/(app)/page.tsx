"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, Card, Kanban, RollingNumber, Stat, StatLabel, type KanbanColumn } from "@yaykit/ui";
import { money } from "../_lib/config";
import { board, type Contact } from "../_lib/data";

const PipelinePage = () => {
  const [cols, setCols] = useState<KanbanColumn[]>(board);
  const sum = (id: string) => cols.find((c) => c.id === id)?.cards.reduce((n, c) => n + (c.value as number), 0) ?? 0;
  const open = cols.filter((c) => c.id !== "won").reduce((n, c) => n + c.cards.reduce((m, x) => m + (x.value as number), 0), 0);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="gap-1 p-5"><Stat><StatLabel>Open pipeline</StatLabel><RollingNumber value={open} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} className="font-display text-3xl font-extrabold" /></Stat></Card>
        <Card className="gap-1 p-5"><Stat><StatLabel>Won this month</StatLabel><RollingNumber value={sum("won")} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} className="font-display text-3xl font-extrabold" /></Stat></Card>
        <Card className="gap-1 p-5"><Stat><StatLabel>Deals</StatLabel><RollingNumber value={cols.reduce((n, c) => n + c.cards.length, 0)} className="font-display text-3xl font-extrabold" /></Stat></Card>
      </div>
      <p className="m-0 text-sm text-fg-muted">Drag deals between stages — or focus a grip, press Space and use the arrow keys.</p>
      <h2 className="sr-only">Pipeline</h2>
      <Kanban
        label="Deal pipeline"
        columns={cols}
        onColumnsChange={setCols}
        renderCard={(c) => (
          <div className="flex flex-col gap-2">
            <p className="m-0 font-display font-extrabold">{c.title}</p>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs text-fg-muted">
                <Avatar size="sm"><AvatarFallback tone={c.tone as Contact["tone"]}>{String(c.contact).split(" ").map((w) => w[0]).join("")}</AvatarFallback></Avatar>
                {String(c.contact)}
              </span>
              <span className="font-display text-sm font-extrabold tabular-nums">{money.format(c.value as number)}</span>
            </div>
          </div>
        )}
      />
    </>
  );
};

export default PipelinePage;
