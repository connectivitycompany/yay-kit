import { useState } from "react";
import { render, screen, within, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Carousel } from "./carousel";
import { Chart } from "./chart";
import { DataTable, type DataTableColumn } from "./data-table";
import { FloatingPanel } from "./floating-panel";
import { QrCode } from "./qr-code";
import { RichTextEditor } from "./rich-text-editor";
import { Field } from "./field";

const sales = [
  { month: "Jan", tea: 12, cake: 8 },
  { month: "Feb", tea: 18, cake: 11 },
  { month: "Mar", tea: 9, cake: 15 },
];

describe("Chart", () => {
  it("is an image with a name and a data table fallback", async () => {
    const { container } = render(
      <Chart type="bar" title="Sales" data={sales} xKey="month" series={[{ key: "tea", label: "Tea" }, { key: "cake", label: "Cake" }]} />,
    );
    expect(screen.getByRole("img", { name: /Sales/ })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Legend" })).toHaveTextContent("Tea");
    const table = screen.getByRole("table", { name: /Sales — data/, hidden: true });
    expect(within(table).getAllByRole("row", { hidden: true })).toHaveLength(4);
    await expectNoA11yViolations(container);
  });

  it("arrow keys move the readout across points", async () => {
    const user = userEvent.setup();
    render(<Chart type="line" title="Tea" data={sales} xKey="month" series={[{ key: "tea", label: "Tea" }]} />);
    screen.getByRole("img", { name: /Tea/ }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("Jan");
    await user.keyboard("{End}");
    expect(screen.getByRole("status")).toHaveTextContent("Mar");
    expect(screen.getByRole("status")).toHaveTextContent("9");
  });
});

type Person = { id: string; name: string; city: string; age: number };
const people: Person[] = Array.from({ length: 12 }, (_, i) => ({
  id: String(i),
  name: ["Ana", "Ben", "Cleo", "Dev", "Eli", "Fay", "Gus", "Hana", "Ivo", "Jin", "Kai", "Lu"][i]!,
  city: i % 2 ? "Yerevan" : "Lisbon",
  age: 20 + ((i * 7) % 30),
}));
const cols: DataTableColumn<Person>[] = [
  { key: "name", header: "Name", sortable: true, searchable: true },
  { key: "city", header: "City", searchable: true },
  { key: "age", header: "Age", sortable: true, align: "end" },
];

describe("DataTable", () => {
  it("searches, sorts and pages", async () => {
    const user = userEvent.setup();
    const { container } = render(<DataTable data={people} columns={cols} rowKey={(p) => p.id} caption="People" defaultPageSize={5} />);
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(6);
    await user.type(screen.getByRole("searchbox", { name: "Search People" }), "yerevan");
    expect(within(table).getAllByRole("row")).toHaveLength(6); // 6 Yerevan rows → first page of 5 + header
    await user.clear(screen.getByRole("searchbox", { name: "Search People" }));
    await user.type(screen.getByRole("searchbox", { name: "Search People" }), "cleo");
    expect(within(table).getAllByRole("row")).toHaveLength(2);
    await user.clear(screen.getByRole("searchbox", { name: "Search People" }));

    await user.click(screen.getByRole("button", { name: /Name/ }));
    await user.click(screen.getByRole("button", { name: /Name/ }));
    expect(within(table).getAllByRole("row")[1]).toHaveTextContent("Lu");
    expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveAttribute("aria-sort", "descending");
    await expectNoA11yViolations(container);
  });

  it("selects rows, with select-all on the page", async () => {
    const user = userEvent.setup();
    const onSel = vi.fn();
    render(<DataTable data={people} columns={cols} rowKey={(p) => p.id} caption="People" defaultPageSize={5} selectable onSelectedChange={onSel} />);
    await user.click(screen.getByRole("checkbox", { name: "Select Ben" }));
    expect(onSel).toHaveBeenLastCalledWith(["1"]);
    await user.click(screen.getByRole("checkbox", { name: "Select all rows on this page" }));
    expect(onSel.mock.lastCall![0]).toHaveLength(5);
  });

  it("shows an empty state", async () => {
    const user = userEvent.setup();
    render(<DataTable data={people} columns={cols} rowKey={(p) => p.id} caption="People" emptyTitle="Nobody here" />);
    await user.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByText("Nobody here")).toBeInTheDocument();
  });
});

describe("Carousel", () => {
  it("labels the carousel, slides and controls", async () => {
    const { container } = render(
      <Carousel label="Featured">
        <div>One</div>
        <div>Two</div>
        <div>Three</div>
      </Carousel>,
    );
    const region = screen.getByRole("region", { name: "Featured" });
    expect(region).toHaveAttribute("aria-roledescription", "carousel");
    expect(screen.getByRole("group", { name: "2 of 3" })).toHaveTextContent("Two");
    expect(screen.getByRole("button", { name: "Previous slide" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Go to slide 1" })).toHaveAttribute("aria-current", "true");
    await expectNoA11yViolations(container);
  });
});

describe("FloatingPanel", () => {
  const Demo = () => {
    const [open, setOpen] = useState(true);
    return (
      <FloatingPanel inline open={open} onOpenChange={setOpen} title="Notes" defaultPosition={{ x: 20, y: 20 }}>
        <p>Jot here</p>
      </FloatingPanel>
    );
  };
  it("is a non-modal dialog that moves with arrows and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    const dialog = screen.getByRole("dialog", { name: "Notes" });
    expect(dialog).toHaveAttribute("aria-modal", "false");
    const bar = screen.getByRole("button", { name: /Move Notes/ });
    bar.focus();
    await user.keyboard("{ArrowRight}");
    expect(dialog.style.left).toBe("30px");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("minimises and restores", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Minimise panel" }));
    expect(screen.queryByText("Jot here")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Expand panel" }));
    expect(screen.getByText("Jot here")).toBeInTheDocument();
  });
});

describe("QrCode", () => {
  it("renders a named image", async () => {
    const { container } = render(<QrCode value="https://yaykit.dev" />);
    expect(screen.getByRole("img", { name: "QR code for https://yaykit.dev" })).toBeInTheDocument();
    expect(container.querySelector("path")?.getAttribute("d")?.length).toBeGreaterThan(100);
    await expectNoA11yViolations(container);
  });
  it("reports text that is too long", () => {
    render(<QrCode value={"x".repeat(400)} />);
    expect(screen.getByRole("alert")).toHaveTextContent(/too long/);
  });
});

describe("RichTextEditor", () => {
  it("is a labelled multiline textbox with a formatting toolbar", async () => {
    const { container } = render(
      <Field label="Description">
        <RichTextEditor defaultValue="<p>Hi</p>" />
      </Field>,
    );
    const box = screen.getByRole("textbox", { name: "Description" });
    expect(box).toHaveAttribute("aria-multiline", "true");
    expect(box.innerHTML).toBe("<p>Hi</p>");
    const bar = screen.getByRole("toolbar", { name: "Formatting" });
    expect(within(bar).getByRole("button", { name: "Bold" })).toHaveAttribute("aria-pressed", "false");
    await expectNoA11yViolations(container);
  });

  it("roves focus in the toolbar and Alt+F10 jumps there", async () => {
    const user = userEvent.setup();
    render(<RichTextEditor label="Notes" />);
    screen.getByRole("textbox", { name: "Notes" }).focus();
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "F10", altKey: true });
    expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Italic" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("button", { name: "Redo" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("textbox")).toHaveFocus();
  });

  it("emits HTML on input", () => {
    const onValue = vi.fn();
    render(<RichTextEditor label="Notes" onValueChange={onValue} />);
    const box = screen.getByRole("textbox");
    box.innerHTML = "<p>Hello</p>";
    fireEvent.input(box);
    expect(onValue).toHaveBeenCalledWith("<p>Hello</p>");
  });
});
