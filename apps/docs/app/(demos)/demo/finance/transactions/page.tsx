"use client";

import { useMemo, useState } from "react";
import { Badge, Card, EmptyState, PowerSearch, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, type PowerSearchQuery } from "@yaykit/ui";
import { accounts, categories, money, transactions } from "../_lib/data";
import { PageHead } from "../_lib/shell";

const Transactions = () => {
  const [q, setQ] = useState<PowerSearchQuery>({ text: "", filters: [] });
  const rows = useMemo(() => {
    const text = q.text.toLowerCase();
    return transactions.filter((t) => {
      const byFilter = (key: string, v: string) => q.filters.filter((f) => f.key === key).every((f) => f.value === v) || !q.filters.some((f) => f.key === key);
      const type = t.amount > 0 ? "in" : "out";
      return (!text || t.merchant.toLowerCase().includes(text)) && byFilter("category", t.category) && byFilter("account", t.account) && byFilter("type", type);
    });
  }, [q]);
  const total = rows.reduce((s, t) => s + t.amount, 0);

  return (
    <>
      <PageHead title="Transactions" lead="Try category:food or type:in, then a shop name." />
      <PowerSearch
        label="Search transactions"
        onQueryChange={setQ}
        filters={[
          { key: "category", label: "Category", values: categories },
          { key: "account", label: "Account", values: accounts },
          { key: "type", label: "Money in or out", values: ["in", "out"] },
        ]}
      />
      <Card className="p-0">
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>What</TableHead>
                <TableHead className="hidden sm:table-cell">Category</TableHead>
                <TableHead className="hidden md:table-cell">Account</TableHead>
                <TableHead className="text-end">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="whitespace-nowrap text-fg-muted">{t.date}</TableCell>
                  <TableCell className="font-semibold">{t.merchant}</TableCell>
                  <TableCell className="hidden sm:table-cell"><Badge variant="paper">{t.category}</Badge></TableCell>
                  <TableCell className="hidden capitalize md:table-cell">{t.account}</TableCell>
                  <TableCell className="text-end font-mono font-bold tabular-nums">{money(t.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <EmptyState className="m-5" title="Nothing matches" description="Remove a filter or try another word." />
        )}
      </Card>
      <p className="m-0 text-end text-sm text-fg-muted" aria-live="polite">
        {rows.length} shown · net <strong className="font-mono text-fg">{money(total)}</strong>
      </p>
    </>
  );
};

export default Transactions;
