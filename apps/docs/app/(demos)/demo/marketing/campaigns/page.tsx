"use client";

import { Badge, Card, DataTable } from "@yaykit/ui";
import { campaigns, statusTone, usd, type Campaign } from "../_lib/data";
import { PageHead } from "../_lib/shell";

const fmt = new Intl.NumberFormat("en-US", usd);

export default function Campaigns() {
  return (
    <>
      <PageHead title="Campaigns" lead="Sort by any column; search by name or channel." />
      <Card className="p-4">
        <DataTable<Campaign>
          caption="Campaigns"
          searchable
          data={campaigns}
          rowKey={(c) => c.id}
          columns={[
            { key: "name", header: "Campaign", sortable: true, searchable: true, cell: (c) => <span className="font-semibold">{c.name}</span> },
            { key: "channel", header: "Channel", sortable: true, searchable: true },
            { key: "status", header: "Status", sortable: true, cell: (c) => <Badge variant={statusTone[c.status]}>{c.status}</Badge> },
            { key: "spend", header: "Spend", sortable: true, align: "end", cell: (c) => <span className="font-mono tabular-nums">{fmt.format(c.spend)}</span> },
            { key: "signups", header: "Sign-ups", sortable: true, align: "end" },
            { key: "cps", header: "Per sign-up", sortable: true, align: "end", accessor: (c) => c.spend / c.signups, cell: (c) => <span className="font-mono tabular-nums">${(c.spend / c.signups).toFixed(2)}</span> },
          ]}
        />
      </Card>
    </>
  );
}
