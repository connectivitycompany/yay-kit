"use client";

import { Card, Gauge, RadialRings } from "@yaykit/ui";

export default function BudgetCardBlock() {
  return (
    <div className="grid w-full gap-6 md:grid-cols-2">
      <Card className="items-center p-5">
        <Gauge title="Budget used" description="4 days left this month" value={76} zones={[70, 90]} lowIsGood valueFormat={{ style: "unit", unit: "percent" }} locale="en-US" />
      </Card>
      <Card className="p-5">
        <RadialRings
          title="Envelopes"
          locale="en-US"
          rings={[
            { label: "Food", value: 540, max: 700 },
            { label: "Fun", value: 380, max: 600 },
            { label: "Transport", value: 210, max: 300 },
          ]}
        />
      </Card>
    </div>
  );
}
