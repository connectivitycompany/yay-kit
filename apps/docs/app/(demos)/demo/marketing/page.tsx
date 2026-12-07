"use client";

import { Card, Chart, DonutChart, FunnelChart, Sparkline, Stat, StatHelp, StatLabel, StatValue } from "@yaykit/ui";
import { channelShare, funnel, kpis, usd, weeklySpend } from "./_lib/data";
import { PageHead } from "./_lib/shell";

export default function MarketingOverview() {
  return (
    <>
      <PageHead title="Marketing" lead="Last 30 days, all channels." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="flex-row items-end justify-between gap-3 p-5">
            <Stat>
              <StatLabel>{k.label}</StatLabel>
              <StatValue>{k.value}</StatValue>
              <StatHelp>{k.help}</StatHelp>
            </Stat>
            <Sparkline values={k.trend} label={k.label} className="shrink-0" locale="en-US" />
          </Card>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <FunnelChart title="From ad to sign-up" description="Where people drop off" steps={funnel} locale="en-US" />
        </Card>
        <Card className="p-5">
          <DonutChart title="Spend by channel" centerLabel="Spent" data={channelShare} valueFormat={usd} locale="en-US" />
        </Card>
      </div>
      <Card className="p-5">
        <Chart type="bar" stacked title="Weekly spend" description="Stacked by channel" data={weeklySpend} xKey="week" series={[{ key: "social", label: "Social" }, { key: "search", label: "Search" }, { key: "email", label: "Email" }]} valueFormat={usd} locale="en-US" height={260} />
      </Card>
    </>
  );
}
