"use client";

import { Avatar, AvatarFallback, AvatarStatus, Card, DataTable } from "@yaykit/ui";
import { people, type Person } from "../_lib/data";
import { PageHead } from "../_lib/shell";

const since = (ym: string) => new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${ym}-01T00:00:00Z`));

export default function People() {
  return (
    <>
      <PageHead title="People" lead="Everyone at the studio. Dots show who's around right now." />
      <Card className="p-4">
        <DataTable<Person>
          caption="People"
          searchable
          data={people}
          rowKey={(p) => p.id}
          columns={[
            {
              key: "name",
              header: "Name",
              sortable: true,
              searchable: true,
              cell: (p) => (
                <span className="flex items-center gap-3">
                  <AvatarStatus status={p.status}>
                    <Avatar size="sm"><AvatarFallback tone={p.tone}>{p.name.split(" ").map((w) => w[0]).join("")}</AvatarFallback></Avatar>
                  </AvatarStatus>
                  <span className="font-semibold">{p.name}</span>
                </span>
              ),
            },
            { key: "role", header: "Role", sortable: true, searchable: true },
            { key: "team", header: "Team", sortable: true, searchable: true },
            { key: "location", header: "Where", sortable: true, searchable: true },
            { key: "started", header: "Joined", sortable: true, align: "end", cell: (p) => since(p.started) },
          ]}
        />
      </Card>
    </>
  );
}
