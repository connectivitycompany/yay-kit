"use client";

import { useMemo, useState } from "react";
import { ActionBar, Badge, Button, DataTable, SegmentedControl, toast, type DataTableColumn } from "@yaykit/ui";
import { DownloadIcon } from "../../_lib/icons";
import { money, orders, statusTone, type Order } from "../../_lib/data";

const columns: DataTableColumn<Order>[] = [
  { key: "id", header: "Order", sortable: true, searchable: true, className: "font-mono text-xs" },
  { key: "date", header: "Date", sortable: true },
  { key: "customer", header: "Customer", sortable: true, searchable: true },
  { key: "pack", header: "Pack", searchable: true },
  { key: "qty", header: "Qty", sortable: true, align: "end" },
  { key: "total", header: "Total", sortable: true, align: "end", cell: (o) => money.format(o.total) },
  { key: "status", header: "Status", sortable: true, cell: (o) => <Badge variant={statusTone[o.status]}>{o.status}</Badge> },
];

const OrdersPage = () => {
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);
  const rows = useMemo(() => (status === "all" ? orders : orders.filter((o) => o.status === status)), [status]);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          aria-label="Filter by status"
          value={status}
          onValueChange={(v) => {
            setStatus(v);
            setSelected([]);
          }}
          options={[
            { value: "all", label: "All" },
            { value: "New", label: "New" },
            { value: "Printing", label: "Printing" },
            { value: "Shipped", label: "Shipped" },
          ]}
        />
        <Button variant="paper" size="sm" onClick={() => toast("Export started — we'll email you the CSV")}>
          <DownloadIcon /> Export
        </Button>
      </div>
      <DataTable data={rows} columns={columns} rowKey={(o) => o.id} caption="Orders" defaultPageSize={10} selectable selected={selected} onSelectedChange={setSelected} />
      <ActionBar open={selected.length > 0} title={`${selected.length} selected`} onClose={() => setSelected([])}>
        <Button size="sm" variant="sunny" onClick={() => { toast.success(`Marked ${selected.length} as shipped`); setSelected([]); }}>Mark shipped</Button>
        <Button size="sm" variant="paper" onClick={() => toast("Printing labels…")}>Print labels</Button>
      </ActionBar>
    </>
  );
};

export default OrdersPage;
