import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Field } from "./field";
import { MultiSelect, FilterBar, JsonViewer, EmojiPicker, ModelPicker, WorkspaceSwitcher, type FilterValue } from "./pickers";
import { PricingTable, QuantityStepper, ProductCard, CartSummary, cartTotals, type CartLine } from "./storefront";
import { PasswordStrength, passwordScore, LoginForm, TwoFactorSetup, otpauthUri, ImageCropper } from "./account";

const milks = [
  { value: "oat", label: "Oat" },
  { value: "soy", label: "Soy" },
  { value: "almond", label: "Almond" },
];

describe("MultiSelect", () => {
  it("picks several, shows chips, removes with Backspace", async () => {
    function Demo() {
      const [v, setV] = React.useState<string[]>([]);
      return <Field label="Milks"><MultiSelect options={milks} value={v} onValueChange={setV} /></Field>;
    }
    const { container } = render(<Demo />);
    const box = screen.getByRole("combobox", { name: "Milks" });
    await userEvent.click(box);
    await userEvent.keyboard("{Enter}{ArrowDown}{Enter}");
    expect(screen.getByRole("option", { name: "Oat" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");
    expect(screen.getByRole("button", { name: "Remove Soy" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}{Backspace}");
    expect(screen.queryByRole("button", { name: "Remove Soy" })).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Soy removed. 1 selected.");
    await expectNoA11yViolations(container);
  });

  it("stops at max", async () => {
    const on = vi.fn();
    render(<MultiSelect aria-label="Milks" options={milks} defaultValue={["oat"]} max={1} onValueChange={on} />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(screen.getByRole("option", { name: "Soy" }));
    expect(on).not.toHaveBeenCalled();
    expect(screen.getByText("1 of 1 picked")).toBeInTheDocument();
  });
});

describe("FilterBar", () => {
  it("toggles a facet and removes a chip", async () => {
    function Demo() {
      const [v, setV] = React.useState<FilterValue>({ status: [] });
      return <FilterBar facets={[{ id: "status", label: "Status", options: [{ value: "open", label: "Open", count: 12 }, { value: "done", label: "Done", count: 3 }] }]} value={v} onValueChange={setV} search="" onSearchChange={() => {}} resultCount={v.status?.length ? 12 : 15} />;
    }
    const { container } = render(<Demo />);
    expect(screen.getByRole("search", { name: "Filters" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Status/ }));
    await userEvent.click(screen.getByRole("checkbox", { name: /Open/ }));
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Status, 1 selected" })).toBeInTheDocument();
    expect(screen.getByText("12 results")).toBeInTheDocument();
    await expectNoA11yViolations(container);
    await userEvent.click(screen.getByRole("button", { name: "Remove Status: Open" }));
    expect(screen.getByText("15 results")).toBeInTheDocument();
  });
});

describe("JsonViewer", () => {
  it("opens and closes branches", async () => {
    const { container } = render(<JsonViewer label="Order" data={{ id: 7, items: [{ name: "Latte" }], paid: true, note: null }} />);
    const items = screen.getByRole("button", { name: /"items"/ });
    expect(items).toHaveAttribute("aria-expanded", "false");
    expect(items).toHaveTextContent("1 item");
    await userEvent.click(items);
    expect(items).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(screen.getByRole("button", { name: "Expand all" }));
    expect(screen.getByText('"Latte"')).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Collapse all" }));
    expect(screen.queryByText('"Latte"')).toBeNull();
    await expectNoA11yViolations(container);
  });
});

describe("EmojiPicker", () => {
  it("searches by name and moves with arrows", async () => {
    const on = vi.fn();
    const { container } = render(<EmojiPicker onSelect={on} recent={["👍"]} />);
    expect(screen.getByRole("group", { name: "Recent" })).toBeInTheDocument();
    await userEvent.type(screen.getByRole("searchbox", { name: "Search emoji" }), "taco");
    await userEvent.click(screen.getByRole("button", { name: "taco" }));
    expect(on).toHaveBeenCalledWith({ char: "🌮", name: "taco" });
    await userEvent.clear(screen.getByRole("searchbox"));
    const first = screen.getAllByRole("button", { name: "thumbs up" })[0]!;
    first.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toHaveAttribute("data-i", "1");
    await expectNoA11yViolations(container);
  });
});

describe("ModelPicker and WorkspaceSwitcher", () => {
  it("picks a model from a radio menu", async () => {
    const on = vi.fn();
    render(<ModelPicker value="s" onValueChange={on} models={[{ id: "s", name: "Swift S", speed: 3, cost: 1, context: 32000 }, { id: "d", name: "Deep L", speed: 1, cost: 3, context: 200000 }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Model: Swift S" }));
    const deep = screen.getByRole("menuitemradio", { name: /Deep L/ });
    expect(within(deep).getByRole("img", { name: "High cost" })).toBeInTheDocument();
    expect(deep).toHaveTextContent("200K context");
    await userEvent.click(deep);
    expect(on).toHaveBeenCalledWith("d");
  });

  it("switches workspace and runs account items", async () => {
    const on = vi.fn();
    const out = vi.fn();
    render(<WorkspaceSwitcher value="a" onValueChange={on} workspaces={[{ id: "a", name: "Acme Studio", plan: "Pro" }, { id: "b", name: "Side Project", unread: 3 }]} user={{ name: "Sam Rivera" }} actions={[{ id: "out", label: "Sign out", onSelect: out }]} />);
    await userEvent.click(screen.getByRole("button", { name: /Acme Studio/ }));
    expect(screen.getByRole("menuitemradio", { name: "Side Project, 3 unread" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("menuitem", { name: "Sign out" }));
    expect(out).toHaveBeenCalled();
  });
});

describe("PricingTable", () => {
  it("switches billing and compares plans", async () => {
    const onSelect = vi.fn();
    function Demo() {
      const [b, setB] = React.useState<"month" | "year">("month");
      return (
        <PricingTable billing={b} onBillingChange={setB} onSelect={onSelect} yearlyNote="2 months free" current="free"
          plans={[{ id: "free", name: "Free", price: { month: 0, year: 0 } }, { id: "pro", name: "Pro", price: { month: 12, year: 10 }, featured: true, badge: "Popular" }, { id: "biz", name: "Business", price: null }]}
          features={[{ label: "Projects", values: { free: "3", pro: "Unlimited", biz: "Unlimited" } }, { label: "SSO", group: "Security", values: { biz: true } }]} />
      );
    }
    const { container } = render(<Demo />);
    expect(screen.getByText("$12.00")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: /Yearly/ }));
    expect(screen.getByText("$10.00")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Free — your current plan" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Choose Pro" }));
    expect(onSelect).toHaveBeenCalledWith("pro", "year");
    expect(screen.getAllByText("Not included").length).toBe(2);
    await expectNoA11yViolations(container);
  });
});

describe("Shop", () => {
  it("QuantityStepper turns into a bin at the minimum", async () => {
    const onRemove = vi.fn();
    const onChange = vi.fn();
    render(<QuantityStepper label="Quantity of Latte" value={1} onValueChange={onChange} onRemove={onRemove} />);
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalled();
    screen.getByRole("spinbutton", { name: "Quantity of Latte" }).focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("ProductCard says the sale in words", async () => {
    const onAdd = vi.fn();
    const { container } = render(<ProductCard name="Canvas tote" image="/t.png" price={24} compareAt={32} currency="EUR" locale="en-IE" rating={4} reviews={120} onAdd={onAdd} wished={false} onWishedChange={() => {}} swatches={[{ name: "Sand", color: "#e8dcc4" }, { name: "Ink", color: "#222" }]} swatch="Sand" />);
    expect(screen.getByText("−25%")).toBeInTheDocument();
    expect(container.textContent).toContain("Now €24.00");
    expect(container.textContent).toContain("was €32.00");
    expect(screen.getByRole("radio", { name: "Sand" })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("button", { name: "Add to cart: Canvas tote" }));
    expect(onAdd).toHaveBeenCalled();
    await expectNoA11yViolations(container);
  });

  it("cartTotals handles discount, free shipping and tax", () => {
    const lines: CartLine[] = [{ id: "a", name: "A", price: 10, qty: 3 }];
    expect(cartTotals(lines, { shipping: 5, freeShippingAt: 50 })).toMatchObject({ subtotal: 30, shipping: 5, total: 35, count: 3 });
    expect(cartTotals(lines, { discount: 5, shipping: 5, freeShippingAt: 25, taxRate: 0.1 })).toMatchObject({ shipping: 0, tax: 2.5, total: 27.5 });
  });

  it("CartSummary applies a code and removes lines", async () => {
    function Demo() {
      const [lines, setLines] = React.useState<CartLine[]>([{ id: "a", name: "Latte", price: 4, qty: 2 }, { id: "b", name: "Bagel", price: 3, qty: 1 }]);
      return <CartSummary lines={lines} shipping={4} freeShippingAt={20} onCheckout={() => {}} onQtyChange={(id, q) => setLines(lines.map((l) => (l.id === id ? { ...l, qty: q } : l)))} onRemove={(id) => setLines(lines.filter((l) => l.id !== id))} onApplyCoupon={(c) => (c.toUpperCase() === "HELLO" ? { discount: 2, label: "−$2 welcome" } : "That code isn't valid.")} />;
    }
    const { container } = render(<Demo />);
    expect(screen.getByText("Add $9.00 more for free shipping")).toBeInTheDocument();
    await userEvent.type(screen.getByRole("textbox", { name: "Discount code" }), "nope{Enter}");
    expect(screen.getByRole("alert")).toHaveTextContent("isn't valid");
    await userEvent.clear(screen.getByRole("textbox", { name: "Discount code" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Discount code" }), "hello{Enter}");
    expect(screen.getByText("HELLO")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Checkout · \$13\.00/ })).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole("button", { name: "Remove" })[0]!);
    expect(screen.queryByText("Bagel")).toBeNull();
    await expectNoA11yViolations(container);
  });
});

describe("Account", () => {
  it("passwordScore rewards length and punishes common words", () => {
    expect(passwordScore("password1").score).toBeLessThanOrEqual(1);
    expect(passwordScore("Tiger-Lamp-Orbit-42").score).toBeGreaterThanOrEqual(3);
    expect(passwordScore("samrivera2024!", ["Sam Rivera"]).warning).toMatch(/name/);
  });

  it("PasswordStrength is a meter with words", async () => {
    const { container } = render(<PasswordStrength value="Tiger-Lamp-Orbit-42" />);
    expect(screen.getByRole("meter", { name: "Password strength" })).toHaveAttribute("aria-valuetext", "Very strong");
    await expectNoA11yViolations(container);
  });

  it("LoginForm checks fields, focuses the first error, then submits", async () => {
    const onSubmit = vi.fn().mockResolvedValue("Wrong email or password.");
    const { container } = render(<LoginForm onSubmit={onSubmit} onForgot={() => {}} providers={[{ id: "g", label: "Test ID" }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.getByLabelText("Email")).toHaveFocus();
    expect(screen.getByLabelText("Email")).toHaveAttribute("autocomplete", "username");
    await userEvent.type(screen.getByLabelText("Email"), "test@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "not-the-one");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ email: "test@example.com", remember: true }));
    expect(await screen.findByText("Wrong email or password.")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("TwoFactorSetup walks the three steps", async () => {
    const onDone = vi.fn();
    expect(otpauthUri("ABCD", "Yay App", "test@example.com")).toBe("otpauth://totp/Yay%20App:test%40example.com?secret=ABCD&issuer=Yay%20App&digits=6&period=30");
    const { container } = render(<TwoFactorSetup secret="JBSWY3DPEHPK3PXP" issuer="Yay App" account="test@example.com" onVerify={(c) => c === "123456"} backupCodes={["aaaa-1111", "bbbb-2222"]} onDone={onDone} />);
    await expectNoA11yViolations(container);
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { name: "Enter the 6-digit code" })).toBeInTheDocument();
    expect(document.activeElement?.tagName).toBe("INPUT");
    await userEvent.keyboard("111111");
    expect(await screen.findByRole("alert")).toHaveTextContent("didn't work");
    await userEvent.keyboard("123456");
    expect(await screen.findByRole("heading", { name: "Save your backup codes" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Turn on two-step sign-in" })).toBeDisabled();
    await userEvent.click(screen.getByRole("checkbox", { name: /saved my backup codes/ }));
    await userEvent.click(screen.getByRole("button", { name: "Turn on two-step sign-in" }));
    expect(onDone).toHaveBeenCalled();
  });

  it("ImageCropper zooms with buttons and keys", async () => {
    const { container } = render(<ImageCropper src="/a.png" />);
    const frame = screen.getByRole("group", { name: /Crop photo/ });
    expect(screen.getByRole("button", { name: "Zoom out" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(screen.getByText("Zoom 125%")).toBeInTheDocument();
    frame.focus();
    await userEvent.keyboard("-");
    expect(screen.getByText("Zoom 115%")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
