"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Button,
  Card,
  ConfettiButton,
  EmptyState,
  Field,
  Input,
  PhoneInput,
  RadioCard,
  RadioCardGroup,
  Separator,
  Steps,
} from "@yaykit/ui";
import { useCart } from "../_lib/cart";
import { BASE, money } from "../_lib/config";
import { findProduct, unitPrice } from "../_lib/products";

const shipping = [
  { value: "standard", title: "Standard", description: "3–5 days", price: 3.5 },
  { value: "express", title: "Express", description: "1–2 days", price: 9 },
];

const CheckoutPage = () => {
  const cart = useCart();
  const [step, setStep] = useState(0);
  const [ship, setShip] = useState("standard");
  const [done, setDone] = useState(false);
  const shipCost = cart.subtotal >= 25 ? 0 : (shipping.find((s) => s.value === ship)?.price ?? 0);

  if (done) {
    return (
      <>
        <h1 className="sr-only">Checkout</h1>
        <EmptyState headingLevel={2} title="Order placed — yay!" description="We sent a confirmation to your email. Your stickers ship in about 3 days." actions={<Button asChild><Link href={BASE}>Back to the shop</Link></Button>} />
      </>
    );
  }
  if (!cart.lines.length) {
    return (
      <>
        <h1 className="sr-only">Checkout</h1>
        <EmptyState headingLevel={2} title="Your cart is empty" description="Add a pack or two first." actions={<Button asChild><Link href={BASE}>Browse stickers</Link></Button>} />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Checkout</h1>
      <Steps current={step} onStepClick={setStep} steps={[{ title: "Details" }, { title: "Shipping" }, { title: "Payment" }]} />
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-6">
          {step === 0 ? (
            <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); setStep(1); }}>
              <h2 className="m-0 font-display text-xl font-extrabold">Your details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" required><Input autoComplete="name" required /></Field>
                <Field label="Email" required><Input type="email" autoComplete="email" required /></Field>
              </div>
              <Field label="Phone" hint="Only for delivery questions."><PhoneInput /></Field>
              <Field label="Address" required><Input autoComplete="street-address" required /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="City" required><Input autoComplete="address-level2" required /></Field>
                <Field label="Postcode" required><Input autoComplete="postal-code" required /></Field>
              </div>
              <Button type="submit" className="self-end">Continue to shipping</Button>
            </form>
          ) : step === 1 ? (
            <div className="flex flex-col gap-4">
              <h2 className="m-0 font-display text-xl font-extrabold">Shipping</h2>
              <RadioCardGroup aria-label="Shipping speed" value={ship} onValueChange={setShip}>
                {shipping.map((s) => (
                  <RadioCard key={s.value} value={s.value} title={s.title} description={s.description} meta={cart.subtotal >= 25 ? "Free" : money.format(s.price)} />
                ))}
              </RadioCardGroup>
              <div className="flex justify-between">
                <Button variant="ghost" onClick={() => setStep(0)}>Back</Button>
                <Button onClick={() => setStep(2)}>Continue to payment</Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <h2 className="m-0 font-display text-xl font-extrabold">Payment</h2>
              <p className="m-0 text-fg-muted">
                Hand payment to your provider here (for example a hosted checkout page). This demo never asks for card details.
              </p>
              <div className="flex justify-between">
                <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
                <ConfettiButton
                  onClick={() => {
                    cart.clear();
                    setDone(true);
                  }}
                >
                  Place order · {money.format(cart.subtotal + shipCost)}
                </ConfettiButton>
              </div>
            </div>
          )}
        </Card>
        <Card className="h-fit gap-3 p-6">
          <h2 className="m-0 font-display text-xl font-extrabold">Summary</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
            {cart.lines.map((l) => {
              const p = findProduct(l.id)!;
              return (
                <li key={`${l.id}-${l.finish}`} className="flex justify-between gap-3">
                  <span>{l.qty} × {p.name} <span className="capitalize text-fg-muted">({l.finish})</span></span>
                  <span className="tabular-nums">{money.format(unitPrice(p, l.finish) * l.qty)}</span>
                </li>
              );
            })}
          </ul>
          <Separator />
          <div className="flex justify-between text-sm"><span>Shipping</span><span className="tabular-nums">{shipCost ? money.format(shipCost) : "Free"}</span></div>
          <div className="flex justify-between font-display text-lg font-extrabold"><span>Total</span><span className="tabular-nums">{money.format(cart.subtotal + shipCost)}</span></div>
        </Card>
      </div>
    </div>
  );
};

export default CheckoutPage;
