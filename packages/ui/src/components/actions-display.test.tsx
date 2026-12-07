import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { cn } from "../lib/cn";
import { Avatar, AvatarFallback, AvatarGroup } from "./avatar";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { Skeleton } from "./skeleton";
import { Spinner } from "./spinner";

describe("cn", () => {
  it("lets later YaYKit utilities override earlier ones", () => {
    expect(cn("shadow-sticker", "shadow-none")).toBe("shadow-none");
    expect(cn("bg-primary", "bg-accent")).toBe("bg-accent");
    expect(cn("rounded-sticker", "rounded-full")).toBe("rounded-full");
  });
});

describe("Button", () => {
  it("defaults to type=button so it never submits a form by surprise", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("type", "button");
  });

  it("keeps an explicit submit type", () => {
    render(<Button type="submit">Send</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("calls onClick and is reachable by keyboard", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Yay</Button>);
    await user.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not fire when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Nope</Button>);
    await user.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders its child with asChild and does not add type", () => {
    render(
      <Button asChild>
        <a href="/docs">Docs</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link).toHaveAttribute("href", "/docs");
    expect(link).not.toHaveAttribute("type");
    expect(link).toHaveAttribute("data-slot", "button");
  });

  it("merges custom classes over variant classes", () => {
    render(<Button className="bg-accent">X</Button>);
    const cls = screen.getByRole("button").className;
    expect(cls).toContain("bg-accent");
    expect(cls).not.toMatch(/(^|\s)bg-primary(\s|$)/);
  });
});

describe("display components", () => {
  it("Badge, Card and Avatar render accessible content", async () => {
    const { container } = render(
      <div>
        <Badge>New</Badge>
        <Card>
          <CardHeader>
            <CardTitle>Summer pack</CardTitle>
            <CardDescription>12 stickers</CardDescription>
          </CardHeader>
          <CardContent>Body</CardContent>
        </Card>
        <AvatarGroup>
          <Avatar>
            <AvatarFallback>AM</AvatarFallback>
          </Avatar>
        </AvatarGroup>
      </div>,
    );
    expect(screen.getByRole("heading", { name: "Summer pack", level: 3 })).toBeInTheDocument();
    expect(screen.getByText("AM")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});

describe("Spinner & Skeleton", () => {
  it("Spinner announces a status with its label", () => {
    render(<Spinner label="Saving" />);
    expect(screen.getByRole("status")).toHaveTextContent("Saving");
  });

  it("Skeleton is hidden from assistive tech", () => {
    const { container } = render(<Skeleton className="h-4" />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });
});
