import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ApprovalCard, GanttChart, MentionComposer, MessageRow, type ApprovalStatus, type Person } from "./workspace";

const people: Person[] = [
  { id: "a", name: "Gor Meshinyan", initials: "GM", tone: "tomato" },
  { id: "s", name: "Sam Lee", initials: "SL", tone: "sky" },
  { id: "m", name: "Mia Chen", initials: "MC", tone: "berry" },
];

describe("MessageRow", () => {
  it("is named by its author, shows replies and actions", async () => {
    const user = userEvent.setup();
    const thread = vi.fn();
    const react = vi.fn();
    const { container } = render(
      <div role="log" aria-label="general">
        <MessageRow author={people[0]!} at={new Date(2026, 10, 29, 9, 41)} locale="en-US" reactions={[{ emoji: "🎉", label: "party", count: 2 }]} onReact={react} replies={{ count: 3, people }} onOpenThread={thread}>
          Shipped the new board!
        </MessageRow>
      </div>,
    );
    expect(screen.getByRole("article", { name: /Gor Meshinyan/ })).toHaveTextContent("Shipped the new board!");
    await user.click(screen.getByRole("button", { name: "3 replies" }));
    expect(thread).toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "React to Gor Meshinyan's message with thumbs up" }));
    expect(react).toHaveBeenCalledWith("👍");
    await expectNoA11yViolations(container);
  });
});

describe("MentionComposer", () => {
  it("suggests people after @, inserts with Enter and sends", async () => {
    const user = userEvent.setup();
    const sent = vi.fn();
    const H = () => {
      const [v, setV] = useState("");
      return <MentionComposer value={v} onValueChange={setV} onSubmit={(t) => { sent(t); setV(""); }} people={people} label="Message #general" />;
    };
    const { container } = render(<H />);
    const box = screen.getByRole("textbox", { name: "Message #general" });
    await user.type(box, "Thanks @s");
    expect(screen.getByRole("listbox", { name: "People to mention" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Sam Lee/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("status")).toHaveTextContent("1 person to mention");
    await expectNoA11yViolations(container);
    await user.keyboard("{Enter}");
    expect(box).toHaveValue("Thanks @sam ");
    expect(screen.queryByRole("listbox")).toBeNull();
    await user.keyboard("!{Enter}");
    expect(sent).toHaveBeenCalledWith("Thanks @sam !");
  });
});

describe("ApprovalCard", () => {
  it("approves, can always allow, and announces the result", async () => {
    const user = userEvent.setup();
    const approve = vi.fn();
    const H = () => {
      const [s, setS] = useState<ApprovalStatus>("pending");
      return <ApprovalCard agent="Scout" action="Send 3 emails" risk="high" details="to: anna@example.com" status={s} onApprove={(a) => { approve(a); setS("approved"); }} onDeny={() => setS("denied")} />;
    };
    const { container } = render(<H />);
    expect(screen.getByRole("region", { name: "Send 3 emails" })).toHaveTextContent("High risk — can't be undone");
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("checkbox", { name: "Always allow this" }));
    await user.click(screen.getByRole("button", { name: "Approve" }));
    expect(approve).toHaveBeenCalledWith(true);
    expect(screen.getByRole("status")).toHaveTextContent("Approved");
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
  });
});

describe("GanttChart", () => {
  it("reads each task in words and opens it", async () => {
    const user = userEvent.setup();
    const open = vi.fn();
    const { container } = render(
      <GanttChart
        locale="en-US"
        from={new Date(2026, 11, 1)}
        days={10}
        today={new Date(2026, 11, 3)}
        onTaskClick={open}
        tasks={[{ id: "t", title: "Design review", start: new Date(2026, 11, 2), end: new Date(2026, 11, 5), progress: 60, group: "Website", assignee: people[1] }]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Open Design review: Dec 2 to Dec 5, 60% done, Sam Lee" }));
    expect(open).toHaveBeenCalled();
    await expectNoA11yViolations(container);
  });
});
