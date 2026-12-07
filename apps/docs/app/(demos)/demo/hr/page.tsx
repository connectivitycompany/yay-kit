"use client";

import { Avatar, AvatarFallback, AvatarStatus, Badge, Card, CardDescription, CardHeader, CardTitle, Chart, FunnelChart, HoverMembers, Stat, StatHelp, StatLabel, StatTrend, StatValue } from "@yaykit/ui";
import { headcount, hiring, openRoles, people, timeOff } from "./_lib/data";
import { PageHead } from "./_lib/shell";

const teams = [...new Set(people.map((p) => p.team))];

export default function HrOverview() {
  return (
    <>
      <PageHead title="Hi Lusine" lead="48 people, 6 teams, 3 open roles." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5"><Stat><StatLabel>Headcount</StatLabel><StatValue>48</StatValue><StatHelp><StatTrend direction="up">+3</StatTrend> this month</StatHelp></Stat></Card>
        <Card className="p-5"><Stat><StatLabel>Open roles</StatLabel><StatValue>3</StatValue><StatHelp>175 applicants</StatHelp></Stat></Card>
        <Card className="p-5"><Stat><StatLabel>Off today</StatLabel><StatValue>3</StatValue><StatHelp>1 sick, 2 planned</StatHelp></Stat></Card>
        <Card className="p-5"><Stat><StatLabel>Avg. time here</StatLabel><StatValue>2.4 yrs</StatValue><StatHelp><StatTrend direction="up">+0.2</StatTrend> vs last year</StatHelp></Stat></Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card className="p-5">
          <FunnelChart title="Hiring this quarter" description="All open roles together" steps={hiring} locale="en-US" />
        </Card>
        <Card className="p-5">
          <Chart type="line" title="Headcount" description="Last 6 months" data={headcount} xKey="month" series={[{ key: "people", label: "People" }]} height={220} locale="en-US" />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <CardHeader>
            <CardTitle as="h2">Teams</CardTitle>
            <CardDescription>Hover or Tab to a team to see who's in it</CardDescription>
          </CardHeader>
          <ul className="m-0 flex list-none flex-col gap-5 p-0">
            {teams.map((t) => (
              <li key={t} className="flex flex-wrap items-end justify-between gap-3">
                <span className="font-display text-lg font-extrabold">{t}</span>
                <HoverMembers label={`${t} team`} className="pt-7" members={people.filter((p) => p.team === t).map((p) => ({ name: p.name, tone: p.tone }))} />
              </li>
            ))}
          </ul>
        </Card>
        <div className="flex flex-col gap-6">
          <Card className="p-5">
            <CardHeader><CardTitle as="h2">Off today</CardTitle></CardHeader>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {timeOff.map((o) => {
                const p = people.find((x) => x.name === o.name)!;
                return (
                  <li key={o.name} className="flex items-center gap-3">
                    <AvatarStatus status="away" label="Away">
                      <Avatar size="sm"><AvatarFallback tone={p.tone}>{o.name.split(" ").map((w) => w[0]).join("")}</AvatarFallback></Avatar>
                    </AvatarStatus>
                    <span className="min-w-0 flex-1"><span className="block font-semibold">{o.name}</span><span className="text-sm text-fg-muted">{o.why}</span></span>
                    <span className="text-sm text-fg-muted">until {o.until}</span>
                  </li>
                );
              })}
            </ul>
          </Card>
          <Card className="p-5">
            <CardHeader><CardTitle as="h2">Open roles</CardTitle></CardHeader>
            <ul className="m-0 flex list-none flex-col p-0">
              {openRoles.map((r) => (
                <li key={r.title} className="flex flex-wrap items-center gap-2 border-b-2 border-dashed border-line py-3 last:border-0">
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{r.title}</span><span className="text-sm text-fg-muted">{r.team} · {r.applicants} applicants</span></span>
                  <Badge variant="sunny">{r.stage}</Badge>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
