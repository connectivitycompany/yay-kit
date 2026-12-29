import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { CheckboxMatrix, PlanPicker, Tour, type Plan } from "./admin";

describe("CheckboxMatrix", () => {
  it("names each cell by row and column and keeps locked cells on", async () => {
    const user = userEvent.setup();
    let last: Record<string, string[]> = {};
    const H = () => {
      const [v, setV] = useState<Record<string, string[]>>({ edit: ["editor"] });
      return (
        <CheckboxMatrix
          caption="What each role can do"
          rowHeader="Permission"
          rows={[{ id: "edit", label: "Edit projects" }, { id: "bill", label: "Manage billing" }]}
          columns={[{ id: "owner", label: "Owner" }, { id: "editor", label: "Editor" }]}
          value={v}
          onValueChange={(x) => { setV(x); last = x; }}
          isLocked={(_, c) => c === "owner"}
        />
      );
    };
    const { container } = render(<H />);
    expect(screen.getByRole("table", { name: "What each role can do" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Edit projects: Owner (always on)" })).toBeDisabled();
    await user.click(screen.getByRole("checkbox", { name: "Manage billing: Editor" }));
    expect(last).toEqual({ edit: ["editor"], bill: ["editor"] });
    await expectNoA11yViolations(container);
  });
});

describe("PlanPicker", () => {
  const plans: Plan[] = [
    { id: "free", name: "Free", price: { monthly: 0, yearly: 0 }, features: ["1 project"] },
    { id: "pro", name: "Pro", price: { monthly: 12, yearly: 10 }, features: ["Unlimited projects"], popular: true },
  ];
  it("switches billing and picks a plan", async () => {
    const user = userEvent.setup();
    const pick = vi.fn();
    const H = () => {
      const [i, setI] = useState<"monthly" | "yearly">("monthly");
      const [v, setV] = useState("free");
      return <PlanPicker locale="en-US" plans={plans} value={v} onValueChange={(x) => { setV(x); pick(x); }} interval={i} onIntervalChange={setI} current="free" />;
    };
    const { container } = render(<H />);
    expect(screen.getByRole("radio", { name: /Yearly Save 17%/ })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /Yearly/ }));
    expect(screen.getByText("$120 billed yearly")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /^Pro/ }));
    expect(pick).toHaveBeenCalledWith("pro");
    await expectNoA11yViolations(container);
  });
});

describe("Tour", () => {
  it("walks through steps and gives focus back", async () => {
    const user = userEvent.setup();
    const done = vi.fn();
    const H = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Take the tour</button>
          <nav id="nav">Menu</nav>
          <main id="main">Content</main>
          <Tour open={open} onOpenChange={setOpen} onFinish={done} steps={[{ target: "#nav", title: "Your menu", body: "Everything lives here." }, { target: "#main", title: "Your work", body: "Projects show up here." }]} />
        </>
      );
    };
    render(<H />);
    const start = screen.getByRole("button", { name: "Take the tour" });
    await user.click(start);
    expect(screen.getByRole("dialog", { name: "Your menu" })).toHaveFocus();
    expect(screen.getByText("Step 1 of 2")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("dialog", { name: "Your work" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(done).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(start).toHaveFocus();
  });
});
