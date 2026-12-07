import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  Input,
  Label,
  RadioGroup,
  RadioGroupItem,
  Skeleton,
  Spinner,
  Switch,
  Textarea,
  Tooltip,
  TooltipProvider,
} from "@yaykit/ui";

/** Showcase for forms, choices, people, feedback and overlays. */
export function SheetMore() {
  return (
    <TooltipProvider>
        {/* ── forms ─────────────────────────────────────── */}
        <Card className="gap-6">
          <CardHeader>
            <div className="flex items-center gap-3">
              <CardTitle>Field, Input, Textarea</CardTitle>
              <Badge variant="mint">a11y wired</Badge>
            </div>
            <CardDescription>
              Field connects the label, hint and error to the input for you, so screen readers read
              them together.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <Field label="Display name" hint="This is what friends will see." required>
              <Input placeholder="Sunny McSticker" autoComplete="nickname" />
            </Field>
            <Field label="Email" error="That doesn’t look like an email yet.">
              <Input type="email" defaultValue="hello@" autoComplete="email" />
            </Field>
            <Field label="Say something nice" hint="The box grows as you type.">
              <Textarea placeholder="Your kit made me say yay…" />
            </Field>
          </CardContent>
        </Card>

        {/* ── choices ───────────────────────────────────── */}
        <Card tilt="right" className="gap-6">
          <CardHeader>
            <CardTitle>Checkbox, Switch, Radio</CardTitle>
            <CardDescription>
              Checks land like a rubber stamp, and the switch knob rolls along its track. Every
              control works with the keyboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-7">
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-3 font-display text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">
                Checkbox
              </legend>
              <div className="flex items-center gap-3">
                <Checkbox id="c1" defaultChecked />
                <Label htmlFor="c1">Send me the changelog</Label>
              </div>
              <div className="flex items-center gap-3">
                <Checkbox id="c2" />
                <Label htmlFor="c2">Confetti on success</Label>
              </div>
              <div className="flex items-center gap-3">
                <Checkbox id="c3" checked="indeterminate" />
                <Label htmlFor="c3">Some of the stickers</Label>
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-3">
              <legend className="mb-3 font-display text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">
                Switch
              </legend>
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="s1">Wiggle on hover</Label>
                <Switch id="s1" defaultChecked />
              </div>
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="s2">Sound effects</Label>
                <Switch id="s2" />
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-3 font-display text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">
                Radio group
              </legend>
              <RadioGroup defaultValue="glossy" aria-label="Sticker finish">
                {[
                  { value: "glossy", label: "Glossy" },
                  { value: "matte", label: "Matte" },
                  { value: "holo", label: "Holographic" },
                ].map((o) => (
                  <div key={o.value} className="flex items-center gap-3">
                    <RadioGroupItem value={o.value} id={`r-${o.value}`} />
                    <Label htmlFor={`r-${o.value}`}>{o.label}</Label>
                  </div>
                ))}
              </RadioGroup>
            </fieldset>
          </CardContent>
        </Card>

        {/* ── people + feedback ─────────────────────────── */}
        <Card tilt="left" className="gap-6">
          <CardHeader>
            <CardTitle>Avatar, Spinner, Skeleton</CardTitle>
            <CardDescription>
              Avatars stack at different angles. The spinner is the dashed cut line, turning. A
              skeleton is the dashed outline of a sticker that hasn’t loaded yet.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-7">
            <div className="flex flex-wrap items-center gap-6">
              <AvatarGroup>
                <Avatar><AvatarFallback tone="tomato">AM</AvatarFallback></Avatar>
                <Avatar><AvatarFallback tone="sunny">LK</AvatarFallback></Avatar>
                <Avatar><AvatarFallback tone="mint">JS</AvatarFallback></Avatar>
                <Avatar><AvatarFallback tone="sky">RT</AvatarFallback></Avatar>
                <Avatar><AvatarFallback tone="berry">+9</AvatarFallback></Avatar>
              </AvatarGroup>
              <div className="flex items-center gap-3">
                <Avatar size="sm"><AvatarFallback tone="mint">S</AvatarFallback></Avatar>
                <Avatar size="md"><AvatarFallback tone="sky">M</AvatarFallback></Avatar>
                <Avatar size="lg"><AvatarFallback tone="tomato">L</AvatarFallback></Avatar>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <Spinner size="sm" tone="muted" />
              <Spinner tone="primary" />
              <Spinner size="lg" />
              <Button variant="sunny" disabled aria-busy="true">
                <Spinner size="sm" label="Saving" />
                Saving…
              </Button>
            </div>

            <div className="flex items-center gap-4 rounded-[16px] bg-sunken/60 p-4">
              <Skeleton className="size-12 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-2/3 rounded-pill" />
                <Skeleton className="h-4 w-1/2 rounded-pill" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── overlays ──────────────────────────────────── */}
        <Card className="gap-6">
          <CardHeader>
            <CardTitle>Tooltip &amp; Dialog</CardTitle>
            <CardDescription>
              A tooltip is a small ink note. A dialog is a big sticker on a dimmed page: focus stays
              inside it, and Escape closes it.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-4">
            <Tooltip content="Copied! Yay.">
              <Button variant="paper">Hover or focus me</Button>
            </Tooltip>
            <Tooltip content="Below, for a change" side="bottom">
              <Button variant="mint" tilt="right">Tooltip below</Button>
            </Tooltip>

            <Dialog>
              <DialogTrigger asChild>
                <Button>Open dialog</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Name your sticker pack</DialogTitle>
                  <DialogDescription>
                    Give it a name you’ll remember. You can rename it later.
                  </DialogDescription>
                </DialogHeader>
                <Field label="Pack name" hint="Up to 32 characters.">
                  <Input placeholder="Summer stickers" maxLength={32} />
                </Field>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="paper" tilt="right">Cancel</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button>Save pack</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
    </TooltipProvider>
  );
}
