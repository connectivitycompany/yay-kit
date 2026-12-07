"use client";

import { Avatar, AvatarFallback, Button, Field, Input, NativeSelect, Separator, Switch, Textarea, toast } from "@yaykit/ui";

function Row({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-4 py-6 md:grid-cols-[14rem_1fr]">
      <div>
        <h3 className="m-0 font-display text-base font-extrabold">{title}</h3>
        <p className="m-0 mt-1 text-sm text-fg-muted">{hint}</p>
      </div>
      <div className="flex max-w-lg flex-col gap-4">{children}</div>
    </div>
  );
}

function Toggle({ id, label, hint, on }: { id: string; label: string; hint: string; on?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className="flex flex-col">
        <span className="font-semibold">{label}</span>
        <span className="text-sm text-fg-muted">{hint}</span>
      </label>
      <Switch id={id} defaultChecked={on} />
    </div>
  );
}

export default function SettingsBlock() {
  return (
    <form
      className="w-full rounded-card border-4 border-edge bg-surface px-7 shadow-sticker"
      onSubmit={(e) => {
        e.preventDefault();
        toast.success("Saved! Yay.");
      }}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-line py-6">
        <div>
          <h2 className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">Settings</h2>
          <p className="m-0 text-sm text-fg-muted">How your shop looks and talks to you.</p>
        </div>
        <Button type="submit">Save changes</Button>
      </header>
      <Row title="Profile" hint="Shown on your shop page.">
        <div className="flex items-center gap-4">
          <Avatar size="lg"><AvatarFallback tone="sunny">SS</AvatarFallback></Avatar>
          <Button type="button" variant="paper" size="sm">Change photo</Button>
        </div>
        <Field label="Shop name">
          <Input defaultValue="Sticker Studio" />
        </Field>
        <Field label="About" hint="A sentence or two.">
          <Textarea defaultValue="Tiny stickers, big feelings. Printed in Yerevan." />
        </Field>
      </Row>
      <Separator />
      <Row title="Region" hint="Prices and dates follow this.">
        <Field label="Currency">
          <NativeSelect defaultValue="USD">
            <option value="USD">US dollar</option>
            <option value="EUR">Euro</option>
            <option value="AMD">Armenian dram</option>
          </NativeSelect>
        </Field>
      </Row>
      <Separator />
      <Row title="Notifications" hint="Choose what reaches your inbox.">
        <Toggle id="n-orders" label="New orders" hint="Every time someone buys." on />
        <Toggle id="n-reviews" label="Reviews" hint="When a customer leaves stars." on />
        <Toggle id="n-tips" label="Tips & news" hint="A monthly email from us." />
      </Row>
    </form>
  );
}
