"use client";

import { Avatar, AvatarFallback, Badge, DataTable, type DataTableColumn } from "@yaykit/ui";
import { money } from "../../_lib/config";
import { contacts, type Contact } from "../../_lib/data";

const tone = { Lead: "paper", Qualified: "sunny", Proposal: "tomato", Won: "mint" } as const;
const cols: DataTableColumn<Contact>[] = [
  {
    key: "name",
    header: "Name",
    sortable: true,
    searchable: true,
    cell: (c) => (
      <span className="flex items-center gap-2">
        <Avatar size="sm"><AvatarFallback tone={c.tone}>{c.name.split(" ").map((w) => w[0]).join("")}</AvatarFallback></Avatar>
        <span className="flex flex-col"><span className="font-semibold">{c.name}</span><span className="text-xs text-fg-muted">{c.email}</span></span>
      </span>
    ),
  },
  { key: "company", header: "Company", sortable: true, searchable: true },
  { key: "stage", header: "Stage", sortable: true, cell: (c) => <Badge variant={tone[c.stage as keyof typeof tone]}>{c.stage}</Badge> },
  { key: "value", header: "Value", sortable: true, align: "end", cell: (c) => money.format(c.value) },
  { key: "owner", header: "Owner", sortable: true },
];

const ContactsPage = () => <DataTable data={contacts} columns={cols} rowKey={(c) => c.id} caption="Contacts" defaultPageSize={10} selectable />;

export default ContactsPage;
