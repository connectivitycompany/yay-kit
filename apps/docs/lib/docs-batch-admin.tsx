"use client";

import { useState } from "react";
import { Button, CheckboxMatrix, PlanPicker, Tour, type Plan } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const MatrixDemo = () => {
  const [v, setV] = useState<Record<string, string[]>>({ view: ["admin", "editor", "viewer"], edit: ["admin", "editor"], delete: ["admin"], billing: [] });
  return (
    <div className="w-full">
      <CheckboxMatrix
        caption="What each role can do"
        rowHeader="Permission"
        rows={[{ id: "view", label: "View projects" }, { id: "edit", label: "Create and edit" }, { id: "delete", label: "Delete projects" }, { id: "billing", label: "Manage billing" }]}
        columns={[{ id: "owner", label: "Owner" }, { id: "admin", label: "Admin" }, { id: "editor", label: "Editor" }, { id: "viewer", label: "Viewer" }]}
        value={v}
        onValueChange={setV}
        isLocked={(_, c) => c === "owner"}
      />
    </div>
  );
};

const plans: Plan[] = [
  { id: "free", name: "Free", price: { monthly: 0, yearly: 0 }, description: "For trying things out.", features: ["3 projects", "2 members"] },
  { id: "team", name: "Team", price: { monthly: 12, yearly: 10 }, description: "For small teams.", features: ["Unlimited projects", "10 members", "Roles"], popular: true },
  { id: "business", name: "Business", price: { monthly: 29, yearly: 24 }, description: "For growing companies.", features: ["Everything in Team", "Audit log", "SSO"] },
];

const PlanDemo = () => {
  const [i, setI] = useState<"monthly" | "yearly">("yearly");
  const [v, setV] = useState("team");
  return <PlanPicker className="w-full" locale="en-US" plans={plans} value={v} onValueChange={setV} interval={i} onIntervalChange={setI} current="free" />;
};

const TourDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setOpen(true)}>Take the tour</Button>
        <Button id="demo-tour-new" variant="paper">+ New project</Button>
      </div>
      <div id="demo-tour-box" className="rounded-card border-2 border-dashed border-line p-6 text-center text-fg-muted">Your projects show up here.</div>
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          { target: "#demo-tour-new", title: "Start something", body: "Make a project for anything your team is working on." },
          { target: "#demo-tour-box", title: "Your projects", body: "They show up here once you make one." },
        ]}
      />
    </div>
  );
};

export const adminDocs: Record<string, ComponentDoc> = {
  "checkbox-matrix": {
    importLine: `import { CheckboxMatrix } from "@yaykit/ui";`,
    sections: [{ id: "roles", title: "Roles and permissions", description: "Also good for notification settings (types × email / push / in-app).", code: `<CheckboxMatrix caption="What each role can do" rows={permissions} columns={roles} value={grants} onValueChange={setGrants} isLocked={(row, col) => col === "owner"} />`, render: () => <MatrixDemo />, align: "start" }],
    a11y: ["A real table with a caption, column headers and row headers.", "Every checkbox is named by its row and column (“Delete projects: Editor”).", "Locked cells are disabled, stay ticked and say “always on”. The row names stay pinned while the table scrolls on phones."],
    props: [
      { name: "rows / columns", type: "{ id; label; description? }[]", description: "What goes down and across." },
      { name: "value / onValueChange", type: "Record<rowId, columnId[]>", description: "Which cells are ticked." },
      { name: "caption", type: "string", description: "Names the table." },
      { name: "isLocked", type: "(rowId, columnId) => boolean", description: "Cells that can't change." },
    ],
  },
  "plan-picker": {
    importLine: `import { PlanPicker, type Plan } from "@yaykit/ui";`,
    sections: [{ id: "plans", title: "Choose a plan", code: `<PlanPicker plans={plans} value={plan} onValueChange={setPlan} interval={interval} onIntervalChange={setInterval} current="free" />`, render: () => <PlanDemo />, align: "start" }],
    a11y: ["Monthly / Yearly is a radio group (←/→) that says how much yearly saves.", "Plans are radio cards in a fieldset; “Popular” and “Current” are words, not just colours.", "Yearly prices also show the yearly total."],
    props: [
      { name: "plans", type: "{ id; name; price: { monthly; yearly }; features; description?; popular? }[]", description: "Prices are per month." },
      { name: "value / onValueChange", type: "string", description: "The picked plan." },
      { name: "interval / onIntervalChange", type: "\"monthly\" | \"yearly\"", description: "Billing period." },
      { name: "current / currency / locale", type: "string", description: "Your current plan and formatting." },
    ],
  },
  tour: {
    importLine: `import { Tour } from "@yaykit/ui";`,
    sections: [{ id: "tour", title: "A guided tour", code: `<Tour open={open} onOpenChange={setOpen} steps={[{ target: "#new-project", title: "Start something", body: "…" }]} />`, render: () => <TourDemo /> }],
    a11y: ["A dialog named by the step title that takes focus and keeps Tab inside; ←/→ move between steps.", "Esc or “Skip tour” ends it and focus goes back to where you were.", "If a target is missing or hidden (like a sidebar on phones), the card shows in the middle. Scrolling is instant with reduced motion."],
    props: [
      { name: "steps", type: "{ target: selector; title; body }[]", description: "What to point at, in order." },
      { name: "open / onOpenChange", type: "boolean", description: "Controlled." },
      { name: "onFinish", type: "() => void", description: "After the last step's Done." },
    ],
  },
};
