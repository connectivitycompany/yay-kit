import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Whiteboard, describeItem, type WbItem } from "./whiteboard";

const start: WbItem[] = [
  { id: "a", kind: "sticky", x: 0, y: 0, w: 180, h: 160, text: "Went well", color: "#fff1a8" },
  { id: "b", kind: "rect", x: 300, y: 0, w: 200, h: 120, text: "Next steps", color: "#ffffff" },
];

const Board = ({ spy }: { spy?: (i: WbItem[]) => void }) => {
  const [items, setItems] = useState(start);
  return <Whiteboard label="Retro board" items={items} onItemsChange={(i) => { setItems(i); spy?.(i); }} cursors={[{ id: "s", name: "Sam", x: 10, y: 10, color: "#1f6f6c" }]} />;
};

describe("Whiteboard", () => {
  it("moves the selected item with arrow keys and undoes it", async () => {
    const user = userEvent.setup();
    let last: WbItem[] = start;
    const { container } = render(<Board spy={(i) => (last = i)} />);
    expect(screen.getByRole("application", { name: "Retro board" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
    const note = screen.getByRole("button", { name: /Sticky note: Went well/ });
    note.focus();
    await user.keyboard("{ArrowRight}{Shift>}{ArrowDown}{/Shift}");
    expect(last[0]).toMatchObject({ x: 10, y: 50 });
    await user.keyboard("{Control>}z{/Control}");
    expect(last[0]).toMatchObject({ x: 10, y: 0 });
  });

  it("edits text with Enter and deletes with Delete", async () => {
    const user = userEvent.setup();
    let last: WbItem[] = start;
    render(<Board spy={(i) => (last = i)} />);
    screen.getByRole("button", { name: /Rectangle: Next steps/ }).focus();
    await user.keyboard("{Enter}");
    const box = screen.getByRole("textbox", { name: "Rectangle text" });
    await user.clear(box);
    await user.type(box, "Ship it");
    await user.keyboard("{Escape}");
    expect(last.find((i) => i.id === "b")).toMatchObject({ text: "Ship it" });
    screen.getByRole("button", { name: /^Rectangle: Ship it/ }).focus();
    await user.keyboard("{Delete}");
    expect(last.map((i) => i.id)).toEqual(["a"]);
  });

  it("draws an arrow between two items from the keyboard and lists it in the outline", async () => {
    const user = userEvent.setup();
    let last: WbItem[] = start;
    render(<Board spy={(i) => (last = i)} />);
    await user.click(screen.getByRole("button", { name: "Arrow between two items" }));
    screen.getByRole("button", { name: /Sticky note: Went well/ }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("Now pick where it points");
    screen.getByRole("button", { name: /Rectangle: Next steps/ }).focus();
    await user.keyboard("{Enter}");
    const arrow = last.find((i) => i.kind === "arrow")!;
    expect(describeItem(arrow, last)).toBe("Arrow from “Went well” to “Next steps”");
    await user.click(screen.getByRole("button", { name: "Outline" }));
    expect(screen.getByRole("complementary", { name: "Outline" })).toHaveTextContent("Arrow from “Went well” to “Next steps”");
  });

  it("adds a sticky note where you click with the sticky tool", async () => {
    let last: WbItem[] = start;
    render(<Board spy={(i) => (last = i)} />);
    fireEvent.click(screen.getByRole("button", { name: "Sticky note" }));
    const board = screen.getByRole("application");
    act(() => {
      fireEvent.pointerDown(board, { button: 0, clientX: 200, clientY: 300, pointerId: 1 });
    });
    expect(last).toHaveLength(3);
    expect(screen.getByRole("textbox", { name: "Sticky note text" })).toHaveFocus();
  });
});
