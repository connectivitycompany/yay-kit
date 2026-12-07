import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";
import { Alert, AlertDescription, AlertTitle } from "./alert";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import { Kbd, KbdGroup } from "./kbd";
import { Pagination, getPageItems } from "./pagination";
import { Progress } from "./progress";
import { Separator } from "./separator";
import { Slider } from "./slider";
import { Tag } from "./tag";

describe("Accordion", () => {
  function renderAccordion() {
    return render(
      <Accordion type="single" collapsible defaultValue="a">
        <AccordionItem value="a">
          <AccordionTrigger>Do they stick?</AccordionTrigger>
          <AccordionContent>Yes, to almost anything.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>Are they waterproof?</AccordionTrigger>
          <AccordionContent>The vinyl ones are.</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
  }

  it("opens one section at a time and reports aria-expanded", async () => {
    const user = userEvent.setup();
    renderAccordion();
    const first = screen.getByRole("button", { name: "Do they stick?" });
    const second = screen.getByRole("button", { name: "Are they waterproof?" });
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(second).toHaveAttribute("aria-expanded", "false");

    await user.click(second);
    expect(second).toHaveAttribute("aria-expanded", "true");
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("region", { name: "Are they waterproof?" })).toHaveTextContent("The vinyl ones are.");
  });

  it("moves between headers with arrow keys", async () => {
    const user = userEvent.setup();
    renderAccordion();
    await user.tab();
    expect(screen.getByRole("button", { name: "Do they stick?" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "Are they waterproof?" })).toHaveFocus();
  });

  it("has no axe violations", async () => {
    const { container } = renderAccordion();
    await expectNoA11yViolations(container);
  });
});

describe("Alert", () => {
  it("uses role=alert for danger and role=status for info", () => {
    render(
      <>
        <Alert tone="danger">
          <AlertTitle>Upload failed</AlertTitle>
          <AlertDescription>Too big.</AlertDescription>
        </Alert>
        <Alert tone="info">
          <AlertTitle>Heads up</AlertTitle>
        </Alert>
      </>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Upload failed");
    expect(screen.getByRole("status")).toHaveTextContent("Heads up");
  });
});

describe("Progress", () => {
  it("exposes value and max as a progressbar", () => {
    render(<Progress aria-label="Upload" value={30} />);
    const bar = screen.getByRole("progressbar", { name: "Upload" });
    expect(bar).toHaveAttribute("aria-valuenow", "30");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
  });

  it("is indeterminate with value={null}", () => {
    render(<Progress aria-label="Working" value={null} />);
    const bar = screen.getByRole("progressbar", { name: "Working" });
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar).toHaveAttribute("data-state", "indeterminate");
  });
});

describe("Slider", () => {
  it("steps with arrow keys and names each knob", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Slider
        defaultValue={[20, 80]}
        thumbLabels={["Minimum price", "Maximum price"]}
        onValueChange={onValueChange}
      />,
    );
    const min = screen.getByRole("slider", { name: "Minimum price" });
    expect(screen.getByRole("slider", { name: "Maximum price" })).toHaveAttribute("aria-valuenow", "80");
    min.focus();
    await user.keyboard("{ArrowRight}");
    expect(min).toHaveAttribute("aria-valuenow", "21");
    expect(onValueChange).toHaveBeenLastCalledWith([21, 80]);
  });
});

describe("Breadcrumb", () => {
  it("is a labelled nav and marks the current page", async () => {
    const { container } = render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Stickers</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByText("Stickers")).toHaveAttribute("aria-current", "page");
    await expectNoA11yViolations(container);
  });
});

describe("Pagination", () => {
  it("collapses long ranges around the current page", () => {
    expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageItems(10, 20)).toEqual([1, "ellipsis-start", 9, 10, 11, "ellipsis-end", 20]);
    expect(getPageItems(2, 20)).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 20]);
    expect(getPageItems(19, 20)).toEqual([1, "ellipsis-start", 16, 17, 18, 19, 20]);
    // never hide a single page behind "…"
    expect(getPageItems(4, 20)).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 20]);
    // same slot count everywhere, so the bar keeps its width
    for (let p = 1; p <= 20; p++) expect(getPageItems(p, 20)).toHaveLength(7);
  });

  it("marks the current page, disables Previous on page 1, and keeps focus on Next", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [page, setPage] = useState(1);
      return <Pagination count={10} page={page} onPageChange={setPage} />;
    }
    render(<Demo />);
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();

    const next = screen.getByRole("button", { name: "Next page" });
    await user.click(next);
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    expect(next).toHaveFocus();
  });

  it("renders links when getHref is given", () => {
    render(<Pagination count={3} page={2} getHref={(p) => `?page=${p}`} />);
    expect(screen.getByRole("link", { name: "Page 3" })).toHaveAttribute("href", "?page=3");
    expect(screen.getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  });
});

describe("Tag", () => {
  it("removes with an accessible × button", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<Tag onRemove={onRemove}>Holographic</Tag>);
    await user.click(screen.getByRole("button", { name: "Remove Holographic" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});

describe("Separator, Kbd, EmptyState", () => {
  it("separator is decorative by default and a real separator when asked", () => {
    const { container } = render(
      <>
        <Separator />
        <Separator decorative={false} />
      </>,
    );
    expect(screen.getAllByRole("separator")).toHaveLength(1);
    expect(container.querySelectorAll("[data-slot=separator]")).toHaveLength(2);
  });

  it("Kbd renders keyboard semantics", () => {
    render(
      <KbdGroup>
        <Kbd>⌘</Kbd>+<Kbd>K</Kbd>
      </KbdGroup>,
    );
    expect(screen.getByText("K").tagName).toBe("KBD");
  });

  it("EmptyState uses the requested heading level and passes axe", async () => {
    const { container } = render(
      <EmptyState
        headingLevel={2}
        title="No sticker packs yet"
        description="Make your first pack."
        actions={<Button>New pack</Button>}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "No sticker packs yet" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
