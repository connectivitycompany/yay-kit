import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { BankCard, CardWallet, ExpressCheckout, LiveCardForm, PaySheet, TapToPay } from "./wallet";

const cards = [{ id: "a", issuer: "Harbour", brand: "visa" as const, last4: "4242", details: <p>Balance €5</p> }, { id: "b", issuer: "Far", brand: "mastercard" as const, last4: "4444", details: <p>Balance €9</p> }];

describe("wallet", () => {
  it("BankCard never reads out the whole number or the code", async () => {
    const { container } = render(<BankCard number="4242 4242 4242 4242" code="123" name="Nora" expiry="04/29" />);
    const name = screen.getByRole("img").getAttribute("aria-label")!;
    expect(name).toBe("Visa ending 4242, Nora, Expires 04/29");
    await expectNoA11yViolations(container);
  });

  it("BankCard fills up from the left while typing, and shows only the end of a saved card", () => {
    const { container, rerender } = render(<BankCard number="4242" />);
    expect(container.textContent).toContain("4242••••••••••••");
    rerender(<BankCard last4="4242" brand="visa" />);
    expect(container.textContent).toContain("••••••••••••4242");
  });

  it("LiveCardForm draws what's typed, turns over for the code and saves once it checks out", async () => {
    const user = userEvent.setup(), save = vi.fn();
    const { container } = render(<LiveCardForm onSave={save} />);
    const box = () => container.querySelector<HTMLElement>("[data-slot=bank-card] [style*=rotateY]")!.style.transform;
    await user.type(screen.getByLabelText(/Card number/), "4242424242424242");
    expect(screen.getByRole("img", { name: /Visa ending 4242/ })).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Expiry/), "0439");
    expect(box()).toBe("rotateY(0deg)");
    await user.type(screen.getByLabelText(/Security code/), "123");
    expect(box()).toBe("rotateY(180deg)");
    await user.type(screen.getByLabelText(/Name on card/), "Nora");
    expect(box()).toBe("rotateY(0deg)");
    await user.click(screen.getByRole("button", { name: "Save card" }));
    expect(save).toHaveBeenCalledWith({ number: "4242424242424242", month: "04", year: "2039", code: "123", name: "Nora" });
    await expectNoA11yViolations(container);
  });

  it("LiveCardForm keeps an American Express card on its front", async () => {
    const user = userEvent.setup();
    const { container } = render(<LiveCardForm onSave={vi.fn()} />);
    await user.type(screen.getByLabelText(/Card number/), "378282246310005");
    await user.type(screen.getByLabelText(/Security code/), "1234");
    expect(container.querySelector<HTMLElement>("[data-slot=bank-card] [style*=rotateY]")!.style.transform).toBe("rotateY(0deg)");
  });

  it("CardWallet takes one card out at a time and puts it back", async () => {
    const user = userEvent.setup();
    const { container } = render(<CardWallet cards={cards} hint="Pick one" />);
    expect(screen.getByText("Pick one")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Harbour, ending 4242" }));
    expect(screen.getByText("Balance €5")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Far, ending 4444" }));
    expect(screen.queryByText("Balance €5")).toBeNull();
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Far, ending 4444" }));
    expect(screen.queryByText("Balance €9")).toBeNull();
  });

  it("PaySheet says when a card is declined, and pays once with another", async () => {
    const user = userEvent.setup();
    let finish = () => {};
    const pay = vi.fn((id: string) => (id === "a" ? "Declined." : new Promise<void>((done) => { finish = done; })));
    const { container } = render(<PaySheet merchant="Bakery" total="€12" cards={cards} onPay={pay} />);
    await user.click(screen.getByRole("button", { name: "Pay €12" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Declined.");
    await user.click(screen.getByRole("button", { name: "Change" }));
    await user.click(screen.getByRole("radio", { name: /4444/ }));
    expect(screen.queryByRole("alert")).toBeNull();
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Pay €12" }));
    const busy = screen.getByRole("button", { name: "Paying…" });
    busy.click();
    expect(pay).toHaveBeenCalledTimes(2);
    await act(async () => finish());
    await waitFor(() => expect(within(screen.getByRole("status")).getByText("Paid")).toBeInTheDocument());
  });

  it("ExpressCheckout opens one wallet, says when it fails, and leaves official buttons alone", async () => {
    const user = userEvent.setup(), pay = vi.fn(() => "No luck.");
    const { container } = render(<ExpressCheckout methods={[{ id: "x", label: "Official", button: <button type="button">Their button</button> }, { id: "lark", label: "Lark" }]} onPay={pay}><p>Card form</p></ExpressCheckout>);
    await user.click(screen.getByRole("button", { name: "Their button" }));
    expect(pay).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Lark" }));
    expect(pay).toHaveBeenCalledWith("lark");
    expect(await screen.findByRole("alert")).toHaveTextContent("No luck.");
    await expectNoA11yViolations(container);
  });

  it("TapToPay announces where it is", async () => {
    const { container, rerender } = render(<TapToPay amount="€4" />);
    expect(screen.getByRole("status")).toHaveTextContent("Hold your card or phone here");
    rerender(<TapToPay amount="€4" status="paid" />);
    expect(screen.getByRole("status")).toHaveTextContent("Paid.");
    await expectNoA11yViolations(container);
  });
});
