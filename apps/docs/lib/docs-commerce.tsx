"use client";

import { useEffect, useState } from "react";
import { Button, Card, ItemOptions, OrderTracker, toast, type OptionGroup } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const groups: OptionGroup[] = [
  { id: "size", label: "Size", type: "one", required: true, choices: [{ id: "s", label: "Small" }, { id: "m", label: "Medium", price: 0.5 }, { id: "l", label: "Large", price: 1 }] },
  { id: "milk", label: "Milk", type: "one", choices: [{ id: "whole", label: "Whole" }, { id: "oat", label: "Oat", price: 0.6 }] },
  { id: "extra", label: "Extras", type: "many", max: 2, choices: [{ id: "shot", label: "Extra shot", price: 0.9 }, { id: "vanilla", label: "Vanilla", price: 0.5 }, { id: "honey", label: "Honey", soldOut: true }] },
];

const steps = [
  { id: "got", label: "Order received", description: "The kitchen has your order." },
  { id: "making", label: "Being made" },
  { id: "way", label: "On its way", description: "Coming to your table." },
  { id: "done", label: "Enjoy!" },
];

const TrackerDemo = ({ horizontal }: { horizontal?: boolean }) => {
  const [i, setI] = useState(1);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % steps.length), 2500);
    return () => clearInterval(t);
  }, []);
  const last = i === steps.length - 1;
  return (
    <Card className="w-full max-w-lg p-6">
      <OrderTracker
        steps={steps}
        current={i}
        status={last ? "done" : "active"}
        headline={last ? "Served — enjoy!" : `About ${(steps.length - 1 - i) * 4} min`}
        orientation={horizontal ? "horizontal" : "vertical"}
      />
    </Card>
  );
};

export const commerceDocs: Record<string, ComponentDoc> = {
  "item-options": {
    importLine: `import { ItemOptions, type OptionGroup } from "@yaykit/ui";`,
    sections: [
      {
        id: "coffee",
        title: "Order a coffee",
        description: "Size is required; extras are capped at two; honey is sold out.",
        code: `<ItemOptions
  name="Lemon honey latte"
  basePrice={3.8}
  groups={[{ id: "size", label: "Size", type: "one", required: true, choices: [...] }, …]}
  onAdd={(r) => cart.add(r)}
/>`,
        render: () => (
          <Card className="w-full max-w-md p-6">
            <ItemOptions
              name="Lemon honey latte"
              description="Espresso, honey and a twist of lemon."
              basePrice={3.8}
              groups={groups}
              defaultSelections={{ milk: ["whole"] }}
              locale="en-US"
              onAdd={(r) => toast.success(`Added ${r.quantity} · $${r.total.toFixed(2)}`)}
            />
          </Card>
        ),
      },
    ],
    a11y: [
      "Each group is a fieldset: “one” groups are radio buttons, “many” groups are checkboxes. Prices are part of each choice's name.",
      "Required groups say so; pressing Add without them names what's missing.",
      "When the extras limit is reached, the rest are disabled (not hidden). Sold-out choices say “Sold out”.",
      "The quantity is announced as it changes.",
    ],
    props: [
      { name: "name / description / basePrice", type: "…", description: "The item." },
      { name: "groups", type: "{ id; label; type; required?; max?; choices }[]", description: "Option groups; a choice can add a price or be soldOut." },
      { name: "onAdd", type: "({ quantity, selections, note, unitPrice, total }) => void", description: "When they add it." },
      { name: "defaultSelections / allowNote / maxQuantity", type: "…", description: "Starting picks, the note box and the limit." },
      { name: "currency / locale", type: "string", default: `"USD" / reader's`, description: "Price formatting." },
      { name: "optionsTotal()", type: "function", description: "The same maths, for your server." },
    ],
  },
  "order-tracker": {
    importLine: `import { OrderTracker } from "@yaykit/ui";`,
    sections: [
      { id: "live", title: "A live order", description: "This one advances by itself.", code: `<OrderTracker steps={steps} current={1} headline="About 8 min" />`, render: () => <TrackerDemo /> },
      { id: "row", title: "In a row", code: `<OrderTracker orientation="horizontal" steps={steps} current={2} />`, render: () => <TrackerDemo horizontal /> },
      {
        id: "cancelled",
        title: "Cancelled",
        code: `<OrderTracker steps={steps} current={1} status="cancelled" />`,
        render: () => (
          <Card className="w-full max-w-lg gap-4 p-6">
            <OrderTracker steps={steps} current={1} status="cancelled" headline="Order cancelled" />
            <Button variant="paper" className="self-start">Order again</Button>
          </Card>
        ),
      },
    ],
    a11y: [
      "An ordered list; the current step has aria-current=\"step\" and finished steps say “(done)”.",
      "Every change is announced politely (“Now: Being made”).",
      "Status uses ticks, numbers and words, not colour alone.",
    ],
    props: [
      { name: "steps", type: "{ id; label; description?; time?; icon? }[]", description: "In order." },
      { name: "current", type: "number", description: "Index of the step happening now." },
      { name: "status", type: `"active" | "done" | "cancelled"`, default: `"active"`, description: "Done ticks everything; cancelled stops at the current step." },
      { name: "headline / orientation", type: "ReactNode / vertical | horizontal", description: "Big line on top; layout." },
    ],
  },
};
