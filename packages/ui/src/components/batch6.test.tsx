import { useState } from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { CodeBlock } from "./code-block";
import { Combobox } from "./combobox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./command";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "./context-menu";
import { Field } from "./field";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "./menubar";
import { SkipNavContent, SkipNavLink, VisuallyHidden } from "./skip-nav";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";
import { TagsInput } from "./tags-input";

describe("Table", () => {
  it("renders semantic rows and a sortable header with aria-sort", async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [dir, setDir] = useState<"ascending" | "descending">("ascending");
      return (
        <Table aria-label="Packs">
          <TableHeader>
            <TableRow>
              <TableHead sort={dir} onSort={() => setDir((d) => (d === "ascending" ? "descending" : "ascending"))}>
                Name
              </TableHead>
              <TableHead>Stickers</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Summer</TableCell>
              <TableCell>12</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      );
    };
    const { container } = render(<Demo />);
    const header = screen.getByRole("columnheader", { name: "Name" });
    expect(header).toHaveAttribute("aria-sort", "ascending");
    await user.click(within(header).getByRole("button"));
    expect(header).toHaveAttribute("aria-sort", "descending");
    expect(screen.getByRole("cell", { name: "Summer" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});

describe("TagsInput", () => {
  it("adds on Enter, rejects duplicates, removes with Backspace and ×", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Field label="Keywords">
        <TagsInput defaultValue={["cats"]} onValueChange={onValueChange} />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Keywords" });
    await user.type(input, "pizza{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["cats", "pizza"]);
    expect(screen.getByText("Added pizza")).toBeInTheDocument();

    await user.type(input, "Cats{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("already added");
    expect(input).toHaveValue("Cats");

    await user.clear(input);
    await user.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith(["cats"]);

    await user.click(screen.getByRole("button", { name: "Remove cats" }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("splits pasted lists and respects max", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TagsInput aria-label="Tags" max={3} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("textbox", { name: "Tags" }));
    await user.paste("a, b, c, d");
    expect(onValueChange).toHaveBeenLastCalledWith(["a", "b", "c"]);
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
  });
});

const countries = [
  { value: "am", label: "Armenia" },
  { value: "ar", label: "Argentina" },
  { value: "jp", label: "Japan" },
  { value: "ke", label: "Kenya", disabled: true },
];

describe("Combobox", () => {
  it("filters as you type and picks with Enter", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Field label="Country">
        <Combobox options={countries} onValueChange={onValueChange} />
      </Field>,
    );
    const input = screen.getByRole("combobox", { name: "Country" });
    await user.type(input, "ar");
    const listbox = await screen.findByRole("listbox", { name: "Country" });
    expect(within(listbox).getAllByRole("option").map((o) => o.textContent)).toEqual(["Armenia", "Argentina"]);
    expect(input).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("ar");
    expect(input).toHaveValue("Argentina");
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("selects the shown label on focus so typing replaces it", async () => {
    const user = userEvent.setup();
    render(<Combobox aria-label="Country" options={countries} defaultValue="am" />);
    const input = screen.getByRole("combobox", { name: "Country" });
    await user.click(input);
    await user.keyboard("jap");
    expect(input).toHaveValue("jap");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Japan"]);
  });

  it("skips disabled options, closes on Escape and restores the label", async () => {
    const user = userEvent.setup();
    render(<Combobox aria-label="Country" options={countries} defaultValue="jp" />);
    const input = screen.getByRole("combobox", { name: "Country" });
    expect(input).toHaveValue("Japan");
    input.focus();
    await user.keyboard("{ArrowDown}");
    expect(input).toHaveAttribute("aria-activedescendant");
    const activeId = input.getAttribute("aria-activedescendant")!;
    expect(document.getElementById(activeId)).toHaveTextContent("Japan");
    await user.keyboard("{ArrowDown}");
    // Kenya is disabled → wraps back to Armenia
    expect(document.getElementById(input.getAttribute("aria-activedescendant")!)).toHaveTextContent("Armenia");
    await user.type(input, "zz");
    await user.keyboard("{Escape}");
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).toHaveValue("Japan");
  });
});

describe("Command", () => {
  const renderCommand = (onSelect = vi.fn()) => {
    render(
      <Command label="Commands">
        <CommandInput />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Packs">
            <CommandItem onSelect={onSelect}>New pack</CommandItem>
            <CommandItem onSelect={onSelect} keywords={["remove"]}>Delete pack</CommandItem>
          </CommandGroup>
          <CommandGroup heading="Theme">
            <CommandItem onSelect={onSelect}>Dark mode</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>,
    );
    return onSelect;
  };

  it("filters by text and keywords, and runs the active item with Enter", async () => {
    const user = userEvent.setup();
    const onSelect = renderCommand();
    const input = screen.getByRole("combobox", { name: "Commands" });
    await user.type(input, "remove");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Delete pack"]);
    expect(screen.queryByRole("group", { name: "Theme" })).not.toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("Delete pack");
  });

  it("moves with arrows (wrapping) and shows the empty state", async () => {
    const user = userEvent.setup();
    renderCommand();
    const input = screen.getByRole("combobox", { name: "Commands" });
    const active = () => document.getElementById(input.getAttribute("aria-activedescendant") ?? "")?.textContent;
    // nothing is highlighted until you type or use the arrows
    expect(input).not.toHaveAttribute("aria-activedescendant");
    await user.click(input);
    await user.keyboard("{ArrowUp}");
    expect(active()).toBe("Dark mode");
    await user.keyboard("{ArrowDown}");
    expect(active()).toBe("New pack");
    await user.type(input, "zzz");
    expect(screen.getByRole("status")).toHaveTextContent("Nothing found.");
  });
});

describe("ContextMenu & Menubar", () => {
  it("ContextMenu opens on right-click", async () => {
    const onSelect = vi.fn();
    render(
      <ContextMenu>
        <ContextMenuTrigger>Right-click me</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onSelect={onSelect}>Duplicate</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    fireEvent.contextMenu(screen.getByText("Right-click me"));
    const item = await screen.findByRole("menuitem", { name: "Duplicate" });
    fireEvent.click(item);
    expect(onSelect).toHaveBeenCalled();
  });

  it("Menubar opens a menu and moves to the next with ArrowRight", async () => {
    const user = userEvent.setup();
    render(
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Undo</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    );
    expect(screen.getByRole("menubar")).toBeInTheDocument();
    screen.getByRole("menuitem", { name: "File" }).focus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("menuitem", { name: "New" })).toBeInTheDocument();
    await user.keyboard("{ArrowRight}");
    expect(await screen.findByRole("menuitem", { name: "Undo" })).toBeInTheDocument();
  });
});

describe("SkipNav, VisuallyHidden, CodeBlock", () => {
  it("skip link points at the content target", () => {
    render(
      <>
        <SkipNavLink />
        <SkipNavContent>Main</SkipNavContent>
      </>,
    );
    const link = screen.getByRole("link", { name: "Skip to content" });
    const target = document.getElementById(link.getAttribute("href")!.slice(1));
    expect(target).toHaveTextContent("Main");
    expect(target).toHaveAttribute("tabindex", "-1");
  });

  it("VisuallyHidden text is still in the accessible name", () => {
    render(
      <button type="button">
        ★<VisuallyHidden>Add to favourites</VisuallyHidden>
      </button>,
    );
    expect(screen.getByRole("button", { name: /Add to favourites/ })).toBeInTheDocument();
  });

  it("CodeBlock shows numbered lines and copies the code", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const { container } = render(<CodeBlock filename="hello.ts" code={"const a = 1;\nconst b = 2;"} lineNumbers highlight={[2]} />);
    expect(screen.getByRole("figure", { name: "hello.ts" })).toBeInTheDocument();
    expect(container.querySelectorAll("[data-line]")).toHaveLength(2);
    expect(container.querySelector('[data-line="2"]')).toHaveAttribute("data-highlighted");
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenCalledWith("const a = 1;\nconst b = 2;");
    await waitFor(() => expect(screen.getByRole("button", { name: "Copied!" })).toBeInTheDocument());
  });
});
