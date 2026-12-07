"use client";

import { ComparisonTable } from "@yaykit/ui";

export default function PricingCompareBlock() {
  return (
    <section aria-labelledby="pc-title" className="flex w-full flex-col gap-6">
      <h2 id="pc-title" className="m-0 text-center font-display text-4xl font-extrabold tracking-[-0.04em]">Compare plans</h2>
      <ComparisonTable
        caption="Plan comparison"
        plans={[{ name: "Doodle", price: "Free" }, { name: "Holo", price: "$12/mo", highlight: true }, { name: "Studio", price: "$39/mo" }]}
        rows={[
          { feature: "Designs a month", values: ["10", "Unlimited", "Unlimited"] },
          { feature: "Holo finish", values: [false, true, true] },
          { feature: "Custom shapes", values: [false, true, true] },
          { feature: "Order tracking", values: [false, true, true] },
          { feature: "Team seats", values: ["1", "1", "5"] },
          { feature: "Brand kit", values: [false, false, true] },
        ]}
      />
    </section>
  );
}
