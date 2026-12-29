"use client";

import type { FormEvent } from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  Field,
  Input,
  NativeSelect,
  Progress,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  toast,
} from "@yaykit/ui";

const Toggle = ({ id, label, hint, on }: { id: string; label: string; hint: string; on?: boolean }) => (
  <div className="flex items-start justify-between gap-4 py-2">
    <label htmlFor={id} className="flex flex-col">
      <span className="font-semibold">{label}</span>
      <span className="text-sm text-fg-muted">{hint}</span>
    </label>
    <Switch id={id} defaultChecked={on} />
  </div>
);

const SettingsPage = () => {
  const save = (e: FormEvent) => {
    e.preventDefault();
    toast.success("Saved! Yay.");
  };
  return (
    <Tabs defaultValue="profile" className="gap-6">
      <TabsList aria-label="Settings sections">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        <Card className="max-w-2xl p-6">
          <form onSubmit={save} className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <Avatar size="lg"><AvatarFallback tone="sunny">AP</AvatarFallback></Avatar>
              <Button type="button" variant="paper" size="sm">Change photo</Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name"><Input defaultValue="Ana Perez" autoComplete="name" /></Field>
              <Field label="Email"><Input type="email" defaultValue="ana@example.com" autoComplete="email" /></Field>
            </div>
            <Field label="Shop name"><Input defaultValue="Sticker Studio" /></Field>
            <Field label="About" hint="Shown on your shop page."><Textarea defaultValue="Tiny stickers, big feelings." /></Field>
            <Field label="Currency">
              <NativeSelect defaultValue="USD">
                <option value="USD">US dollar</option>
                <option value="EUR">Euro</option>
                <option value="AMD">Armenian dram</option>
              </NativeSelect>
            </Field>
            <Button type="submit" className="self-start">Save profile</Button>
          </form>
        </Card>
      </TabsContent>

      <TabsContent value="billing">
        <div className="grid max-w-3xl gap-5 md:grid-cols-2">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="m-0 font-display text-lg font-extrabold">Holo plan</h2>
              <Badge variant="tomato" tilt="right">Current</Badge>
            </div>
            <p className="m-0 font-display text-4xl font-extrabold">$12<span className="text-base font-semibold text-fg-muted"> / month</span></p>
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-sm"><span>Designs this month</span><span className="tabular-nums">42 / unlimited</span></div>
              <Progress value={42} aria-label="Designs used" />
            </div>
            <div className="flex gap-2">
              <Button size="sm">Upgrade to Studio</Button>
              <Button size="sm" variant="ghost">Cancel plan</Button>
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="m-0 font-display text-lg font-extrabold">Payment method</h2>
            <div className="flex items-center gap-3 rounded-[14px] border-2 border-dashed border-line p-3">
              <span aria-hidden="true" className="grid h-8 w-12 place-items-center rounded-[6px] bg-ink font-display text-xs font-extrabold text-[#fff]">VISA</span>
              <span className="flex-1 text-sm">Card ending in <span className="tabular-nums">4242</span></span>
              <Button size="sm" variant="paper">Change</Button>
            </div>
            <p className="m-0 text-sm text-fg-muted">Next charge on Dec 27, 2026.</p>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="notifications">
        <Card className="max-w-2xl gap-1 p-6">
          <Toggle id="n1" label="New orders" hint="Every time someone buys." on />
          <Toggle id="n2" label="Low stock" hint="When a pack drops under 20." on />
          <Toggle id="n3" label="Weekly report" hint="A summary every Monday." />
          <Toggle id="n4" label="Tips & news" hint="A monthly email from us." />
        </Card>
      </TabsContent>
    </Tabs>
  );
};

export default SettingsPage;
