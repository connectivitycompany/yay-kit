import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { PromptInput, StreamingText, SuggestionChips, ThinkingPanel, ToolCallCard } from "./ai";
import { Kanban, type KanbanColumn } from "./kanban";
import { DeviceScroll, MediaExpand, ScrollMorph } from "./motion/heroes";
import { Dock, FloatingNavbar } from "./navbar";
import { TimeSlotPicker, WeekSchedule } from "./scheduling";
import { BentoGrid, BentoTile, ComparisonTable, DeviceFrame, LogoCloud } from "./showcase";

describe("heroes and nav", () => {
  it("scroll heroes render their content (calm: no pinning)", () => {
    render(
      <div data-motion="reduce">
        <DeviceScroll title={<h2>Your dashboard</h2>}><p>Screen</p></DeviceScroll>
        <MediaExpand media={<div>pic</div>} title={<h2>Big picture</h2>} />
        <ScrollMorph stages={[{ title: "One", tone: "bg-primary" }, { title: "Two", tone: "bg-accent" }]} />
      </div>,
    );
    expect(screen.getByRole("heading", { name: "Your dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Big picture" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "One" })).toBeInTheDocument();
  });

  it("FloatingNavbar is a header; Dock is a nav of labelled items", async () => {
    const onSel = vi.fn();
    const { container } = render(
      <>
        <FloatingNavbar><a href="/">Home</a></FloatingNavbar>
        <Dock label="Apps" items={[{ label: "Home", icon: "🏠", href: "/", active: true }, { label: "Shop", icon: "🛒", onSelect: onSel }]} />
      </>,
    );
    expect(screen.getByRole("banner")).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Apps" });
    expect(within(nav).getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    await userEvent.setup().click(within(nav).getByRole("button", { name: "Shop" }));
    expect(onSel).toHaveBeenCalled();
    await expectNoA11yViolations(container);
  });
});

describe("AI kit", () => {
  it("PromptInput sends on Enter, adds lines with Shift+Enter, and turns into Stop", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const Demo = ({ busy = false }) => {
      const [v, setV] = useState("");
      return <PromptInput value={v} onValueChange={setV} onSubmit={onSubmit} busy={busy} />;
    };
    const { rerender } = render(<Demo />);
    const box = screen.getByRole("textbox", { name: "Message" });
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    await user.type(box, "Hi{Shift>}{Enter}{/Shift}there{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("Hi\nthere");
    rerender(<Demo busy />);
    expect(screen.getByRole("button", { name: "Stop generating" })).toBeInTheDocument();
  });

  it("StreamingText is busy while streaming", () => {
    const { rerender } = render(<StreamingText text="Hello wor" streaming />);
    expect(screen.getByText(/Hello/).closest("[aria-busy]")).toHaveAttribute("aria-busy", "true");
    rerender(<StreamingText text="Hello world" />);
    expect(screen.getByText("world").closest("[data-slot]")).not.toHaveAttribute("aria-busy");
  });

  it("ThinkingPanel, SuggestionChips and ToolCallCard", async () => {
    const user = userEvent.setup();
    const onSel = vi.fn();
    const { container } = render(
      <>
        <ThinkingPanel summary="Thought for 4 seconds">Checked the sizes.</ThinkingPanel>
        <SuggestionChips suggestions={["Make it holo"]} onSelect={onSel} />
        <ToolCallCard name="search_packs" status="done" input={{ q: "cats" }} output="3 packs" />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Make it holo" }));
    expect(onSel).toHaveBeenCalledWith("Make it holo");
    expect(screen.getByText("search_packs")).toBeInTheDocument();
    expect(screen.getByText("Done")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});

describe("app pieces", () => {
  it("Kanban moves cards with the keyboard across columns and announces it", async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [cols, setCols] = useState<KanbanColumn[]>([
        { id: "todo", title: "To do", cards: [{ id: "a", title: "Design" }, { id: "b", title: "Print" }] },
        { id: "done", title: "Done", cards: [] },
      ]);
      return <Kanban label="Board" columns={cols} onColumnsChange={setCols} />;
    };
    const { container } = render(<Demo />);
    screen.getByRole("button", { name: "Move Design" }).focus();
    await user.keyboard(" {ArrowRight}");
    expect(within(screen.getByRole("region", { name: /Done/ })).getByText("Design")).toBeInTheDocument();
    expect(screen.getByText("Design: Done, position 1 of 1.")).toBeInTheDocument();
    await user.keyboard(" ");
    await expectNoA11yViolations(container);
  });

  it("Kanban Escape puts the card back", async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [cols, setCols] = useState<KanbanColumn[]>([
        { id: "todo", title: "To do", cards: [{ id: "a", title: "Design" }] },
        { id: "done", title: "Done", cards: [] },
      ]);
      return <Kanban label="Board" columns={cols} onColumnsChange={setCols} />;
    };
    render(<Demo />);
    screen.getByRole("button", { name: "Move Design" }).focus();
    await user.keyboard(" {ArrowRight}{Escape}");
    expect(within(screen.getByRole("region", { name: /To do/ })).getByText("Design")).toBeInTheDocument();
  });

  it("TimeSlotPicker is a radio group that skips full slots", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimeSlotPicker label="Pick a time" locale="en-GB" slots={[{ time: "09:00" }, { time: "10:00", available: false }, { time: "11:00", note: "2 left" }]} value="09:00" onValueChange={onChange} />);
    const g = screen.getByRole("radiogroup", { name: "Pick a time" });
    within(g).getByRole("radio", { name: /^0?9:00/ }).focus();
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith("11:00");
  });

  it("WeekSchedule lists events per day", async () => {
    const onSel = vi.fn();
    render(<WeekSchedule label="Classes" locale="en-GB" start={new Date(2026, 10, 30)} days={2} events={[{ id: "1", title: "Pilates", day: 1, start: "09:00", end: "10:00" }]} onSelect={onSel} />);
    const tue = screen.getByRole("region", { name: /Tuesday/ });
    await userEvent.setup().click(within(tue).getByRole("button", { name: /Pilates/ }));
    expect(onSel).toHaveBeenCalled();
  });

  it("showcase pieces", async () => {
    const { container } = render(
      <>
        <DeviceFrame device="browser" url="shop.example"><p>Page</p></DeviceFrame>
        <BentoGrid><BentoTile size="2x2"><h3>Big</h3></BentoTile></BentoGrid>
        <LogoCloud logos={[{ name: "Paper Cat" }, { name: "Holo Records" }]} />
        <ComparisonTable caption="Plans" plans={[{ name: "Free" }, { name: "Holo", highlight: true }]} rows={[{ feature: "Holo finish", values: [false, true] }]} />
      </>,
    );
    expect(screen.getByText("shop.example")).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Plans" })).toBeInTheDocument();
    expect(screen.getByText("Not included")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
