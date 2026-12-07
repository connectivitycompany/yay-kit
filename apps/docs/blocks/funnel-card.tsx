"use client";

import { Card, DonutChart, FunnelChart } from "@yaykit/ui";

export default function FunnelCardBlock() {
  return (
    <div className="grid w-full gap-6 xl:grid-cols-[1.4fr_1fr]">
      <Card className="p-5">
        <FunnelChart
          title="From ad to sign-up"
          description="Last 30 days"
          locale="en-US"
          steps={[
            { label: "Saw an ad", value: 84000 },
            { label: "Visited", value: 12400 },
            { label: "Added to cart", value: 3100 },
            { label: "Signed up", value: 960 },
          ]}
        />
      </Card>
      <Card className="p-5">
        <DonutChart
          title="Spend by channel"
          centerLabel="Spent"
          locale="en-US"
          valueFormat={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          data={[
            { label: "Social", value: 1800 },
            { label: "Search", value: 890 },
            { label: "Email", value: 350 },
            { label: "Creators", value: 200 },
          ]}
        />
      </Card>
    </div>
  );
}
