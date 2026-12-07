import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Avatar, AvatarFallback, AvatarGroup, AvatarStatus } from "./avatar";
import { Field } from "./field";
import { Input } from "./input";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTrigger,
  Citation,
  CitationList,
  DateTimeInput,
  FormActions,
  FormLayout,
  FormSection,
  Markdown,
  Outline,
  OverflowList,
  Timestamp,
  Token,
  formatRelative,
  markdownHeadings,
} from "./practical";

describe("BottomSheet", () => {
  it("opens as a dialog, resizes from the keyboard and closes", async () => {
    const user = userEvent.setup();
    render(
      <BottomSheet>
        <BottomSheetTrigger>Filters</BottomSheetTrigger>
        <BottomSheetContent title="Filters" snapPoints={[0.4, 0.9]}>
          <p>Pick some</p>
        </BottomSheetContent>
      </BottomSheet>,
    );
    await user.click(screen.getByRole("button", { name: "Filters" }));
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    const handle = within(dialog).getByRole("button", { name: /Sheet height 40%/ });
    handle.focus();
    await user.keyboard("{ArrowUp}");
    expect(handle).toHaveAccessibleName(/Sheet height 90%/);
    expect(dialog.style.height).toContain("90dvh");
    await user.keyboard("{Home}");
    expect(handle).toHaveAccessibleName(/40%/);
    await expectNoA11yViolations(document.body);
    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("OverflowList", () => {
  it("caps the row and puts the rest behind a more button", async () => {
    const user = userEvent.setup();
    render(
      <OverflowList max={2}>
        <span>Alpha</span>
        <span>Beta</span>
        <span>Gamma</span>
        <span>Delta</span>
      </OverflowList>,
    );
    const lists = screen.getAllByRole("list");
    expect(within(lists[0]!).getAllByRole("listitem")).toHaveLength(3); // 2 + more
    await user.click(screen.getByRole("button", { name: "+2 more" }));
    expect(await screen.findByText("Gamma", { selector: "[role=dialog] span" })).toBeInTheDocument();
  });
});

describe("Markdown", () => {
  const src = `# Hello *world*

Some **bold** and \`code\` and a [link](https://example.com) and [bad](javascript:alert(1)).

- one
- [x] done

1. first
2. second

> quoted

\`\`\`js
const a = "<b>";
\`\`\`
`;
  it("renders real elements, ids on headings, drops unsafe links", async () => {
    const { container } = render(<Markdown>{src}</Markdown>);
    expect(screen.getByRole("heading", { level: 1, name: "Hello world" })).toHaveAttribute("id", "hello-world");
    expect(screen.getByText("bold").tagName).toBe("STRONG");
    expect(screen.getByRole("link", { name: "link" })).toHaveAttribute("href", "https://example.com");
    expect(screen.queryByRole("link", { name: "bad" })).toBeNull();
    expect(screen.getByRole("checkbox", { name: "done" })).toBeChecked();
    expect(container.querySelector("ol")!.children).toHaveLength(2);
    expect(container.querySelector("blockquote")).toHaveTextContent("quoted");
    expect(container.querySelector("pre code")).toHaveTextContent('const a = "<b>";');
    expect(container.querySelector("b")).toBeNull(); // never injected as HTML
    await expectNoA11yViolations(container);
  });
  it("markdownHeadings feeds Outline", () => {
    expect(markdownHeadings("# A\n```\n# not\n```\n## B c\n#### deep")).toEqual([
      { id: "a", label: "A", level: 1 },
      { id: "b-c", label: "B c", level: 2 },
    ]);
  });
});

describe("Outline", () => {
  it("is a named nav marking the current section", async () => {
    const { container } = render(
      <>
        <h2 id="one">One</h2>
        <h2 id="two">Two</h2>
        <Outline items={[{ id: "one", label: "One" }, { id: "two", label: "Two", level: 2 }]} />
      </>,
    );
    const nav = screen.getByRole("navigation", { name: "On this page" });
    // jsdom puts every heading at top 0, so the last one counts as reached
    expect(within(nav).getByRole("link", { name: "Two" })).toHaveAttribute("aria-current", "location");
    await expectNoA11yViolations(container);
  });
});

describe("Citation", () => {
  it("names the source and shows it on press", async () => {
    const user = userEvent.setup();
    render(
      <p>
        Parks close at dusk.
        <Citation index={2} source={{ title: "Park rules", url: "https://www.city.gov/parks", snippet: "Gates lock at sunset." }} />
      </p>,
    );
    await user.click(screen.getByRole("button", { name: "Source 2: Park rules" }));
    expect(await screen.findByText("city.gov")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Park rules/ })).toHaveAttribute("target", "_blank");
  });
  it("CitationList numbers sources", () => {
    render(<CitationList sources={[{ title: "A" }, { title: "B", url: "https://b.org/x" }]} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("· b.org")).toBeInTheDocument();
  });
});

describe("Timestamp", () => {
  it("formatRelative words", () => {
    const now = new Date(2026, 10, 28, 12, 0);
    expect(formatRelative(new Date(2026, 10, 28, 11, 55), now, "en-US")).toBe("5 minutes ago");
    expect(formatRelative(new Date(2026, 10, 27, 12, 0), now, "en-US")).toBe("yesterday");
    expect(formatRelative(new Date(2026, 10, 28, 12, 0, 10), now, "en-US")).toBe("now");
  });
  it("renders a time element with an ISO datetime", async () => {
    const d = new Date(Date.now() - 3 * 3600_000);
    render(<Timestamp date={d} locale="en-US" />);
    const t = await screen.findByText("3 hours ago");
    expect(t.tagName).toBe("TIME");
    expect(t).toHaveAttribute("datetime", d.toISOString());
  });
});

describe("Token", () => {
  it("shows mention prefix visually and can be removed", async () => {
    const user = userEvent.setup();
    let removed = false;
    render(
      <p>
        Hi <Token kind="mention" onRemove={() => (removed = true)}>Maria</Token>
      </p>,
    );
    expect(screen.getByText("@")).toHaveAttribute("aria-hidden", "true");
    await user.click(screen.getByRole("button", { name: "Remove Maria" }));
    expect(removed).toBe(true);
  });
});

describe("DateTimeInput", () => {
  it("is one labelled group with a date and a time part", async () => {
    const { container } = render(
      <Field label="Pickup">
        <DateTimeInput locale="en-GB" defaultValue={new Date(2026, 10, 28, 14, 5)} name="pickup" />
      </Field>,
    );
    expect(screen.getByRole("group", { name: "Pickup" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Date" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Time" })).toBeInTheDocument();
    expect(container.querySelector("input[name=pickup]")).toHaveValue("2026-11-28T14:05");
    // ids stay unique
    const ids = [...container.querySelectorAll("[id]")].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    await expectNoA11yViolations(container);
  });
});

describe("FormLayout", () => {
  it("sections are labelled regions with actions at the end", async () => {
    const { container } = render(
      <FormLayout>
        <FormSection title="You" description="So we know who's ordering.">
          <Field label="Name">
            <Input />
          </Field>
        </FormSection>
        <FormActions note="Saved on this device">
          <button type="submit">Save</button>
        </FormActions>
      </FormLayout>,
    );
    expect(screen.getByRole("region", { name: "You" })).toBeInTheDocument();
    expect(screen.getByText("Saved on this device")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});

describe("Avatar extras", () => {
  it("AvatarGroup folds extras into +N and AvatarStatus speaks the state", async () => {
    const { container } = render(
      <AvatarGroup aria-label="Team" max={2} total={9}>
        <Avatar><AvatarFallback>AB</AvatarFallback></Avatar>
        <Avatar><AvatarFallback>CD</AvatarFallback></Avatar>
        <Avatar><AvatarFallback>EF</AvatarFallback></Avatar>
      </AvatarGroup>,
    );
    expect(screen.getByRole("group", { name: "Team" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "7 more" })).toHaveTextContent("+7");
    expect(screen.queryByText("EF")).toBeNull();
    await expectNoA11yViolations(container);

    render(
      <AvatarStatus status="busy">
        <Avatar><AvatarFallback>GH</AvatarFallback></Avatar>
      </AvatarStatus>,
    );
    expect(screen.getByText("Busy")).toHaveClass("sr-only");
  });
});

