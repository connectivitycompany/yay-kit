import type { ReactNode } from "react";
import {
  AnimatedIcon,
  Avatar,
  AvatarFallback,
  AvatarGroup,
  Badge,
  Button,
  Checkbox,
  Input,
  Kbd,
  KbdGroup,
  Progress,
  Separator,
  Skeleton,
  Spinner,
  Switch,
  Tag,
} from "@yaykit/ui";
import type { CatalogEntry } from "@/lib/catalog";
import { Glyph } from "./glyph";

const MiniSticker = ({ className = "", children }: { className?: string; children?: ReactNode }) => (
  <div className={`rounded-[12px] border-[3px] border-edge bg-surface shadow-sticker ${className}`}>
    {children}
  </div>
);

const ink = (w: string, tone = "bg-fg/80") => <span className={`block h-1.5 rounded-pill ${tone} ${w}`} />;

const blk = (c: string, cls = "size-6") => <span className={`rounded-[6px] border-2 border-edge shadow-sticker ${c} ${cls}`} />;
const frame = (children: ReactNode, cls = "") => (
  <div className={`rounded-[10px] border-2 border-dashed border-fg-muted/40 p-2 ${cls}`}>{children}</div>
);

const layoutThumbs: Record<string, ReactNode> = {
  box: frame(blk("bg-accent", "h-10 w-20")),
  center: frame(<div className="grid h-14 w-24 place-items-center">{blk("bg-primary")}</div>),
  container: (
    <div className="flex w-40 justify-center rounded-[8px] bg-sunken py-2">
      <div className="flex w-24 flex-col gap-1 rounded-[6px] border-2 border-edge bg-surface p-1.5">{ink("w-14")}{ink("w-16", "bg-fg-muted/50")}</div>
    </div>
  ),
  stack: frame(
    <div className="flex w-20 flex-col gap-1">
      {blk("bg-primary", "h-4 w-full")}
      <span className="border-t-2 border-dashed border-line" />
      {blk("bg-accent", "h-4 w-full")}
      <span className="border-t-2 border-dashed border-line" />
      {blk("bg-success", "h-4 w-full")}
    </div>,
  ),
  flex: frame(<div className="flex items-center justify-between gap-1.5">{blk("bg-primary")}{blk("bg-accent", "h-8 w-6")}{blk("bg-success")}</div>),
  grid: frame(<div className="grid grid-cols-3 gap-1">{["bg-primary", "bg-accent", "bg-success", "bg-sky", "bg-berry", "bg-surface"].map((c) => <span key={c}>{blk(c, "size-5")}</span>)}</div>),
  wrap: frame(<div className="flex w-28 flex-wrap gap-1">{["w-8", "w-12", "w-6", "w-10", "w-7"].map((w, i) => <span key={i}>{blk(["bg-primary", "bg-accent", "bg-success"][i % 3]!, `h-4 ${w}`)}</span>)}</div>),
  group: (
    <div className="flex">
      {["bg-surface", "bg-accent", "bg-surface"].map((c, i) => (
        <span key={i} className={`-ms-[2px] h-8 w-10 border-2 border-edge shadow-sticker first:ms-0 first:rounded-s-[9px] last:rounded-e-[9px] ${c}`} />
      ))}
    </div>
  ),
  float: (
    <div className="relative">
      <span className="grid size-12 place-items-center rounded-full border-[3px] border-edge bg-sky font-display font-bold text-ink shadow-sticker">AM</span>
      <span className="absolute -end-1 -top-1 grid size-5 place-items-center rounded-full border-2 border-edge bg-primary text-[9px] font-bold text-on-primary">3</span>
    </div>
  ),
  bleed: (
    <div className="w-36 rounded-[8px] border-2 border-dashed border-fg-muted/40 px-4 py-2">
      {ink("w-16")}
      <div className="-mx-4 my-1.5 h-6 bg-[linear-gradient(135deg,var(--yay-color-accent),var(--yay-color-primary))]" />
      {ink("w-20", "bg-fg-muted/50")}
    </div>
  ),
  "aspect-ratio": (
    <div className="relative grid h-[4.5rem] w-32 place-items-center overflow-hidden rounded-[10px] border-[3px] border-edge bg-[linear-gradient(135deg,var(--yay-color-sky),var(--yay-color-success))] shadow-sticker">
      <span className="rounded-[4px] bg-surface/90 px-1 font-mono text-[10px] font-bold">16 : 9</span>
    </div>
  ),
  resizable: (
    <div className="flex h-16 w-40 overflow-hidden rounded-[10px] border-2 border-edge bg-surface shadow-sticker">
      <div className="w-14 bg-sunken p-1.5">{ink("w-8")}</div>
      <div className="relative w-3 border-x-0"><span className="absolute inset-y-0 start-1/2 border-s-2 border-dashed border-line" /><span className="absolute start-1/2 top-1/2 h-6 w-3 -translate-x-1/2 -translate-y-1/2 rounded-pill border-2 border-edge bg-accent" /></div>
      <div className="flex-1 p-1.5">{ink("w-12")}</div>
    </div>
  ),
  portal: (
    <div className="relative h-16 w-36">
      <div className="absolute start-0 top-4 h-12 w-20 rounded-[8px] border-2 border-dashed border-fg-muted/40" />
      <span className="absolute end-0 top-0 -rotate-3">{blk("bg-accent", "h-8 w-16")}</span>
      <span className="absolute start-14 top-6 text-xs text-fg-muted">↗</span>
    </div>
  ),
  presence: (
    <div className="flex items-center gap-2">
      {blk("bg-primary", "h-8 w-10")}
      <span className="text-xs text-fg-muted">→</span>
      <span className="h-8 w-10 rotate-3 scale-90 rounded-[6px] border-2 border-edge bg-primary opacity-40" />
      <span className="text-xs text-fg-muted">→</span>
      <span className="h-8 w-10 rounded-[6px] border-2 border-dashed border-fg-muted/40" />
    </div>
  ),
  show: (
    <div className="flex items-center gap-2 font-mono text-[10px] font-bold">
      <span className="rounded-[5px] bg-success px-1.5 py-0.5 text-on-success">true</span>
      {blk("bg-accent", "h-7 w-10")}
    </div>
  ),
  for: (
    <div className="flex flex-col gap-1">
      {[0, 1, 2].map((i) => <span key={i} className="flex items-center gap-1.5 font-mono text-[9px] text-fg-muted">{i}{blk(["bg-primary", "bg-accent", "bg-success"][i]!, "h-3.5 w-16")}</span>)}
    </div>
  ),
  "client-only": (
    <div className="flex items-center gap-2 text-[10px] font-bold">
      <span className="rounded-[6px] border-2 border-dashed border-fg-muted/40 px-1.5 py-1 text-fg-muted line-through">server</span>
      <span className="rounded-[6px] border-2 border-edge bg-accent px-1.5 py-1 text-on-accent shadow-sticker">browser</span>
    </div>
  ),
  theme: (
    <div className="flex overflow-hidden rounded-[12px] border-[3px] border-edge shadow-sticker">
      <div className="grid h-14 w-16 place-items-center bg-[#fff6e9]"><span className="size-5 rounded-full border-2 border-white bg-[#d7381b]" /></div>
      <div className="grid h-14 w-16 place-items-center bg-[#15121d]"><span className="size-5 rounded-full border-2 border-[#f7eedf] bg-[#ff5a3c]" /></div>
    </div>
  ),
  "environment-provider": (
    <div className="w-36 rounded-[10px] border-2 border-edge bg-surface p-1 shadow-sticker">
      <div className="mb-1 flex gap-1 px-1">{["bg-primary", "bg-accent", "bg-success"].map((c) => <span key={c} className={`size-1.5 rounded-full ${c}`} />)}</div>
      <div className="grid h-10 place-items-center rounded-[6px] border-2 border-dashed border-line">{blk("bg-accent", "h-5 w-12")}</div>
    </div>
  ),
  checkmark: (
    <div className="flex items-center gap-3">
      <span className="grid size-6 place-items-center rounded-[7px] border-2 border-edge bg-primary text-xs font-bold text-on-primary shadow-sticker">✓</span>
      <span className="grid size-6 place-items-center rounded-full border-2 border-edge bg-surface shadow-sticker"><span className="size-3 rounded-full bg-primary" /></span>
    </div>
  ),
  "direction-provider": (
    <div className="flex flex-col items-center gap-1 font-display text-sm font-bold">
      <span>LTR →</span>
      <span dir="rtl">← RTL</span>
    </div>
  ),
  "locale-provider": (
    <div className="flex flex-col gap-1 text-center text-[11px] font-semibold">
      <span>27 Nov 2026</span>
      <span className="-rotate-1 rounded-[5px] bg-accent px-1 text-on-accent">27.11.2026</span>
      <span>٢٧‏/١١‏/٢٠٢٦</span>
    </div>
  ),
  "format-number": <span className="font-display text-2xl font-extrabold tabular-nums">1.234,50 €</span>,
  "format-byte": <span className="rounded-[8px] border-2 border-edge bg-surface px-2 py-1 font-display text-lg font-extrabold shadow-sticker">1.2 MB</span>,
  icon: (
    <div className="flex items-center gap-3 text-fg">
      <span className="text-xl">★</span>
      <span className="grid size-9 place-items-center rounded-full border-2 border-edge bg-success text-on-success shadow-sticker">✓</span>
      <span className="grid size-9 place-items-center rounded-full border-2 border-edge bg-accent text-on-accent shadow-sticker">♥</span>
    </div>
  ),
  "link-overlay": (
    <div className="relative w-36 rounded-[12px] border-[3px] border-edge bg-surface p-2.5 shadow-sticker outline-2 outline-dashed outline-offset-2 outline-fg-muted/50">
      <span className="font-display text-sm font-extrabold underline decoration-primary decoration-2">Summer pack</span>
      <div className="mt-1">{ink("w-20", "bg-fg-muted/50")}</div>
    </div>
  ),
};

const previews: Record<string, ReactNode> = {
  button: <Button size="sm">Say yay</Button>,
  "icon-button": (
    <div className="flex gap-2">
      <Button size="icon" variant="sunny" aria-label="Star" tabIndex={-1}>★</Button>
      <Button size="icon" variant="paper" aria-label="Plus" tabIndex={-1}>+</Button>
    </div>
  ),
  field: (
    <div className="flex w-36 flex-col gap-1.5">
      {ink("w-12")}
      <Input aria-label="Example" placeholder="hello@" className="h-9 text-sm" tabIndex={-1} />
      {ink("w-20", "bg-fg-muted/50")}
    </div>
  ),
  label: <span className="font-display text-lg font-bold">Label<span className="text-danger">*</span></span>,
  input: <Input aria-label="Example" placeholder="Type here…" className="h-9 w-36 text-sm" tabIndex={-1} />,
  textarea: (
    <div className="flex h-16 w-36 flex-col gap-1.5 rounded-sticker border-2 border-line bg-surface p-2.5">
      {ink("w-24", "bg-fg-muted/60")}
      {ink("w-16", "bg-fg-muted/60")}
    </div>
  ),
  checkbox: (
    <div className="flex flex-col gap-2">
      <Checkbox aria-label="One" defaultChecked tabIndex={-1} />
      <Checkbox aria-label="Two" tabIndex={-1} />
    </div>
  ),
  "radio-group": (
    <div className="flex flex-col gap-2">
      <span className="grid size-6 place-items-center rounded-full border-[2.5px] border-edge bg-surface shadow-sticker">
        <span className="size-3 rounded-full bg-primary" />
      </span>
      <span className="size-6 rounded-full border-[2.5px] border-edge bg-surface [box-shadow:inset_0_0_0_2px_var(--yay-color-line),var(--yay-shadow-sticker)]" />
    </div>
  ),
  switch: (
    <div className="flex flex-col items-center gap-2">
      <Switch aria-label="On" defaultChecked tabIndex={-1} />
      <Switch aria-label="Off" tabIndex={-1} />
    </div>
  ),
  select: (
    <div className="flex h-9 w-36 items-center justify-between rounded-sticker border-2 border-line bg-surface ps-3 pe-1">
      <span className="text-sm">Glossy</span>
      <span className="grid size-6 place-items-center rounded-[7px] border-2 border-edge bg-accent text-[10px] text-on-accent shadow-sticker">▼</span>
    </div>
  ),
  dialog: (
    <div className="relative">
      <MiniSticker className="flex w-36 flex-col gap-2 p-3">
        {ink("w-20")}
        {ink("w-24", "bg-fg-muted/50")}
        <div className="mt-1 flex justify-end gap-1.5">
          <span className="h-4 w-9 rounded-[6px] border-2 border-edge bg-surface shadow-sticker" />
          <span className="h-4 w-9 rounded-[6px] border-2 border-edge bg-primary shadow-sticker" />
        </div>
      </MiniSticker>
      <span className="absolute -end-2 -top-2 grid size-6 place-items-center rounded-full border-2 border-edge bg-accent text-[10px] font-bold text-on-accent shadow-sticker">×</span>
    </div>
  ),
  popover: (
    <div className="flex flex-col items-center gap-1.5">
      <span className="h-5 w-16 rounded-[7px] border-2 border-edge bg-surface shadow-sticker" />
      <MiniSticker className="flex w-28 flex-col gap-1.5 p-2.5">
        {ink("w-16")}
        {ink("w-20", "bg-fg-muted/50")}
      </MiniSticker>
    </div>
  ),
  tooltip: (
    <div className="flex flex-col items-center gap-2">
      <span className="rounded-[8px] border-2 border-edge bg-fg px-2.5 py-1 font-display text-xs font-bold text-canvas">Copied!</span>
      <span className="h-6 w-16 rounded-[8px] border-2 border-edge bg-surface shadow-sticker" />
    </div>
  ),
  "dropdown-menu": (
    <MiniSticker className="flex w-32 flex-col gap-1 p-1.5">
      <span className="rounded-[6px] px-2 py-1">{ink("w-14", "bg-fg/60")}</span>
      <span className="-rotate-1 rounded-[6px] bg-accent px-2 py-1">{ink("w-16", "bg-on-accent")}</span>
      <span className="mx-1 border-t-2 border-dashed border-line" />
      <span className="rounded-[6px] px-2 py-1">{ink("w-12", "bg-danger")}</span>
    </MiniSticker>
  ),
  tabs: (
    <div className="flex items-center gap-1 rounded-[12px] bg-sunken p-1">
      <span className="-rotate-2 rounded-[8px] border-2 border-edge bg-surface px-2.5 py-1 font-display text-xs font-bold shadow-sticker">One</span>
      <span className="px-2 font-display text-xs font-bold text-fg-muted">Two</span>
      <span className="px-2 font-display text-xs font-bold text-fg-muted">Three</span>
    </div>
  ),
  toast: (
    <div className="flex flex-col gap-1.5">
      <div className="-rotate-2 flex w-36 items-center gap-2 rounded-[12px] border-[3px] border-edge bg-success p-2 shadow-sticker-lift">
        <span className="size-4 rounded-full border-2 border-edge" />
        {ink("w-16", "bg-on-success")}
      </div>
      <div className="ms-3 rotate-1 flex w-36 items-center gap-2 rounded-[12px] border-[3px] border-edge bg-surface p-2 shadow-sticker">
        <span className="size-4 rounded-full border-2 border-line" />
        {ink("w-14")}
      </div>
    </div>
  ),
  spinner: (
    <div className="flex items-center gap-3">
      <Spinner tone="primary" />
      <Spinner size="lg" />
    </div>
  ),
  skeleton: (
    <div className="flex w-36 items-center gap-2">
      <Skeleton className="size-9 rounded-full" />
      <div className="flex flex-1 flex-col gap-1.5">
        <Skeleton className="h-2.5 rounded-pill" />
        <Skeleton className="h-2.5 w-2/3 rounded-pill" />
      </div>
    </div>
  ),
  avatar: (
    <AvatarGroup>
      <Avatar size="sm"><AvatarFallback tone="tomato">A</AvatarFallback></Avatar>
      <Avatar size="sm"><AvatarFallback tone="sunny">B</AvatarFallback></Avatar>
      <Avatar size="sm"><AvatarFallback tone="mint">C</AvatarFallback></Avatar>
    </AvatarGroup>
  ),
  badge: (
    <div className="flex flex-wrap justify-center gap-1.5">
      <Badge variant="tomato">Hot</Badge>
      <Badge variant="mint" tilt="right">New</Badge>
    </div>
  ),
  card: (
    <MiniSticker className="flex w-28 -rotate-2 flex-col gap-1.5 rounded-[14px] p-3">
      {ink("w-14")}
      {ink("w-20", "bg-fg-muted/50")}
      {ink("w-16", "bg-fg-muted/50")}
    </MiniSticker>
  ),
  accordion: (
    <div className="flex w-40 flex-col gap-1.5">
      <MiniSticker className="flex -rotate-1 flex-col gap-1.5 p-2 shadow-sticker-lift">
        <span className="flex items-center justify-between">{ink("w-16")}<span className="size-3.5 rounded-full border-2 border-edge bg-accent" /></span>
        <span className="border-t-2 border-dashed border-line" />
        {ink("w-24", "bg-fg-muted/50")}
      </MiniSticker>
      <MiniSticker className="flex items-center justify-between p-2">{ink("w-14")}<span className="size-3.5 rounded-full border-2 border-edge bg-sunken" /></MiniSticker>
    </div>
  ),
  alert: (
    <div className="relative w-40">
      <span className="absolute -top-1.5 start-4 z-10 h-3 w-10 -rotate-3 rounded-[2px] bg-accent" />
      <MiniSticker className="flex items-center gap-2 p-2.5 pt-3">
        <span className="size-5 shrink-0 rounded-full border-2 border-edge bg-accent" />
        <span className="flex flex-col gap-1">{ink("w-16")}{ink("w-20", "bg-fg-muted/50")}</span>
      </MiniSticker>
    </div>
  ),
  progress: (
    <div className="flex w-40 flex-col gap-3">
      <Progress aria-label="Example" value={65} animated={false} />
      <Progress aria-label="Example" value={35} tone="sunny" size="sm" animated={false} />
    </div>
  ),
  slider: (
    <div className="relative h-7 w-40">
      <span className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-pill border-2 border-edge bg-sunken" />
      <span className="absolute start-[20%] end-[30%] top-1/2 h-2 -translate-y-1/2 bg-primary" />
      <span className="absolute start-[14%] top-0 size-7 rounded-full border-[3px] border-edge bg-surface shadow-sticker" />
      <span className="absolute end-[24%] top-0 size-7 rounded-full border-[3px] border-edge bg-surface shadow-sticker" />
    </div>
  ),
  breadcrumb: (
    <div className="flex items-center gap-1.5 text-xs text-fg-muted">
      <span>Home</span><span>›</span><span>Packs</span><span>›</span>
      <span className="bg-[linear-gradient(transparent_55%,var(--yay-color-accent)_55%,var(--yay-color-accent)_92%,transparent_92%)] px-0.5 font-display font-bold text-fg">Summer</span>
    </div>
  ),
  pagination: (
    <div className="flex items-center gap-1">
      {["1", "2", "3"].map((n) => (
        <span key={n} className={`grid size-7 place-items-center rounded-[8px] border-2 border-edge font-display text-xs font-bold shadow-sticker ${n === "2" ? "-rotate-3 bg-primary text-on-primary" : "bg-surface"}`}>{n}</span>
      ))}
      <span className="px-0.5 font-bold text-fg-muted">···</span>
      <span className="grid size-7 place-items-center rounded-[8px] border-2 border-edge bg-surface font-display text-xs font-bold shadow-sticker">9</span>
    </div>
  ),
  separator: (
    <div className="w-40"><Separator scissors /></div>
  ),
  kbd: (
    <KbdGroup>
      <Kbd>⌘</Kbd>
      <span>+</span>
      <Kbd>K</Kbd>
    </KbdGroup>
  ),
  tag: (
    <div className="flex flex-wrap justify-center gap-1.5">
      <Tag size="sm" tone="sunny">vinyl</Tag>
      <Tag size="sm">matte</Tag>
    </div>
  ),
  toggle: (
    <div className="flex gap-2">
      <span className="grid size-9 translate-y-px place-items-center rounded-[11px] border-[3px] border-edge bg-accent font-display font-extrabold text-on-accent shadow-[inset_0_2px_4px_rgb(var(--yay-shadow-ink)/0.25)]">B</span>
      <span className="grid size-9 place-items-center rounded-[11px] border-[3px] border-edge bg-surface font-display italic shadow-sticker">I</span>
    </div>
  ),
  "toggle-group": (
    <div className="flex rounded-[11px] shadow-sticker">
      {["L", "C", "R"].map((x, i) => (
        <span key={x} className={`-ms-[3px] grid h-9 w-10 place-items-center border-[3px] border-edge font-display text-sm font-bold first:ms-0 first:rounded-s-[11px] last:rounded-e-[11px] ${i === 1 ? "bg-accent text-on-accent" : "bg-surface"}`}>{x}</span>
      ))}
    </div>
  ),
  "button-group": (
    <div className="flex">
      {["−", "100%", "+"].map((x) => (
        <span key={x} className="-ms-[3px] grid h-9 min-w-10 place-items-center border-[3px] border-edge bg-surface px-2 font-display text-sm font-bold shadow-sticker first:ms-0 first:rounded-s-[11px] last:rounded-e-[11px]">{x}</span>
      ))}
    </div>
  ),
  "close-button": (
    <div className="flex items-center gap-3">
      <span className="grid size-10 rotate-12 place-items-center rounded-full border-[3px] border-edge bg-accent font-bold text-on-accent shadow-sticker">✕</span>
      <span className="grid size-8 place-items-center rounded-full border-2 border-edge bg-surface text-sm font-bold shadow-sticker">✕</span>
    </div>
  ),
  "hover-card": (
    <div className="flex flex-col items-center gap-1.5">
      <span className="font-display text-sm font-bold underline decoration-2 underline-offset-2">@amy</span>
      <MiniSticker className="flex w-32 items-center gap-2 p-2">
        <span className="size-6 shrink-0 rounded-full border-2 border-edge bg-success" />
        <span className="flex flex-col gap-1">{ink("w-12")}{ink("w-16", "bg-fg-muted/50")}</span>
      </MiniSticker>
    </div>
  ),
  "alert-dialog": (
    <div className="relative">
      <span className="absolute -top-2 left-1/2 z-10 h-3.5 w-16 -translate-x-1/2 -rotate-2 rounded-[2px] bg-danger bg-[repeating-linear-gradient(-45deg,var(--yay-color-fg)_0_4px,transparent_4px_8px)]" />
      <MiniSticker className="flex w-36 flex-col gap-2 p-3 pt-4">
        {ink("w-24")}
        <div className="flex justify-end gap-1.5">
          <span className="h-4 w-9 rounded-[6px] border-2 border-edge bg-surface shadow-sticker" />
          <span className="h-4 w-9 rounded-[6px] border-2 border-edge bg-primary shadow-sticker" />
        </div>
      </MiniSticker>
    </div>
  ),
  drawer: (
    <div className="relative h-24 w-40 overflow-hidden rounded-[10px] bg-[rgb(var(--yay-shadow-ink)/0.12)]">
      <div className="absolute inset-y-0 end-0 flex w-20 flex-col gap-1.5 rounded-s-[12px] border-s-[3px] border-edge bg-surface p-2.5 shadow-sticker-lift">
        {ink("w-10")}
        {ink("w-14", "bg-fg-muted/50")}
        {ink("w-12", "bg-fg-muted/50")}
      </div>
    </div>
  ),
  collapsible: (
    <div className="flex w-36 flex-col gap-1.5">
      <span className="flex items-center justify-between rounded-[9px] border-2 border-edge bg-surface px-2 py-1.5 shadow-sticker">{ink("w-14")}<span className="text-[10px]">▲</span></span>
      <span className="flex flex-col gap-1 px-2">{ink("w-24", "bg-fg-muted/50")}{ink("w-16", "bg-fg-muted/50")}</span>
    </div>
  ),
  "number-input": (
    <div className="flex h-10 w-36 items-center justify-between rounded-sticker border-2 border-line bg-surface px-1.5">
      <span className="grid size-7 place-items-center rounded-[8px] border-2 border-edge bg-surface text-sm font-bold shadow-sticker">−</span>
      <span className="font-display font-bold tabular-nums">12</span>
      <span className="grid size-7 place-items-center rounded-[8px] border-2 border-edge bg-surface text-sm font-bold shadow-sticker">+</span>
    </div>
  ),
  "password-input": (
    <div className="flex h-10 w-36 items-center justify-between rounded-sticker border-2 border-line bg-surface ps-3 pe-1.5">
      <span className="tracking-[0.2em]">••••••</span>
      <span className="grid size-7 place-items-center rounded-[8px] bg-accent text-on-accent">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></svg>
      </span>
    </div>
  ),
  fieldset: (
    <div className="relative w-40 rounded-[12px] border-2 border-dashed border-line p-3 pt-4">
      <span className="absolute -top-2.5 start-2 -rotate-2 rounded-[6px] border-2 border-edge bg-accent px-1.5 font-display text-[10px] font-extrabold text-on-accent shadow-sticker">Address</span>
      <div className="flex flex-col gap-1.5">
        <span className="h-5 rounded-[6px] border-2 border-line bg-surface" />
        <span className="h-5 rounded-[6px] border-2 border-line bg-surface" />
      </div>
    </div>
  ),
  "input-group": (
    <div className="flex h-10 w-40 items-center overflow-hidden rounded-sticker border-2 border-line bg-surface">
      <span className="border-e-2 border-dashed border-line px-2 font-display text-[10px] font-bold text-fg-muted">https://</span>
      <span className="flex-1 px-2 text-xs">yaykit</span>
      <span className="me-1 rounded-[6px] border-2 border-edge bg-accent px-1.5 font-display text-[10px] font-bold text-on-accent">Copy</span>
    </div>
  ),
  "pin-input": (
    <div className="flex gap-1.5">
      {["4", "2", "", ""].map((c, i) => (
        <span key={i} className={`grid size-8 place-items-center rounded-[8px] font-display font-extrabold ${c ? `border-[3px] border-edge bg-surface shadow-sticker ${i % 2 ? "rotate-2" : "-rotate-2"}` : "border-2 border-line bg-surface"}`}>{c}</span>
      ))}
    </div>
  ),
  "checkbox-card": (
    <div className="flex w-40 flex-col gap-1.5">
      <span className="relative flex -rotate-1 items-center rounded-[10px] border-[3px] border-edge bg-surface p-2 shadow-sticker-lift">{ink("w-14")}<span className="absolute end-1.5 size-3.5 rounded-[4px] border-2 border-edge bg-success" /></span>
      <span className="relative flex items-center rounded-[10px] border-2 border-line bg-surface p-2">{ink("w-16", "bg-fg-muted/50")}<span className="absolute end-1.5 size-3.5 rounded-[4px] border-2 border-line bg-sunken" /></span>
    </div>
  ),
  "radio-card": (
    <div className="flex gap-1.5">
      <span className="relative flex h-14 w-18 -rotate-1 flex-col justify-end gap-1 rounded-[10px] border-[3px] border-edge bg-surface p-1.5 shadow-sticker-lift"><span className="absolute end-1 top-1 size-3 rounded-full border-2 border-edge bg-success" />{ink("w-10")}</span>
      <span className="relative flex h-14 w-18 flex-col justify-end gap-1 rounded-[10px] border-2 border-line bg-surface p-1.5"><span className="absolute end-1 top-1 size-3 rounded-full border-2 border-line" />{ink("w-8", "bg-fg-muted/50")}</span>
    </div>
  ),
  "segmented-control": (
    <div className="relative grid grid-cols-3 rounded-[12px] bg-sunken p-1">
      <span className="absolute inset-y-1 start-[calc(0.25rem+(100%-0.5rem)/3)] w-[calc((100%-0.5rem)/3)] rounded-[9px] border-2 border-edge bg-surface shadow-sticker" />
      {["List", "Grid", "Map"].map((x, i) => (
        <span key={x} className={`relative px-2.5 py-1 text-center font-display text-xs font-bold ${i === 1 ? "text-fg" : "text-fg-muted"}`}>{x}</span>
      ))}
    </div>
  ),
  "native-select": (
    <div className="flex h-9 w-36 items-center justify-between rounded-sticker border-2 border-line bg-surface ps-3 pe-1">
      <span className="text-sm">Armenia</span>
      <span className="grid size-6 place-items-center rounded-[7px] border-2 border-edge bg-accent text-[10px] text-on-accent shadow-sticker">▼</span>
    </div>
  ),
  stat: (
    <div className="flex flex-col gap-1">
      <span className="font-display text-[9px] font-bold uppercase tracking-widest text-fg-muted">Sold</span>
      <span className="font-display text-3xl font-extrabold leading-none tracking-tight">12.4k</span>
      <span className="w-fit -rotate-2 rounded-pill border-2 border-edge bg-success px-1.5 font-display text-[10px] font-bold text-on-success">▲ 18%</span>
    </div>
  ),
  status: (
    <div className="flex flex-col gap-2 text-xs font-medium">
      {[["bg-success", "Online"], ["bg-accent", "Away"], ["bg-danger", "Busy"]].map(([c, l]) => (
        <span key={l} className="flex items-center gap-2"><span className={`size-3 rounded-full border-2 border-edge ${c}`} />{l}</span>
      ))}
    </div>
  ),
  "data-list": (
    <div className="flex w-40 flex-col">
      {["w-10", "w-14", "w-8"].map((w, i) => (
        <span key={i} className="flex items-center gap-3 border-b-2 border-dashed border-line py-1.5 last:border-0">{ink("w-8", "bg-fg-muted/50")}{ink(w)}</span>
      ))}
    </div>
  ),
  table: (
    <MiniSticker className="w-40 overflow-hidden rounded-[12px] p-0">
      <div className="flex gap-3 bg-sunken px-2.5 py-1.5">{ink("w-8", "bg-fg-muted/60")}{ink("w-6", "bg-fg-muted/60")}</div>
      {[0, 1, 2].map((r) => (
        <div key={r} className={`flex gap-3 border-t-2 border-dashed border-line px-2.5 py-1.5 ${r === 1 ? "bg-accent/30" : ""}`}>{ink("w-12")}{ink("w-5", "bg-fg-muted/50")}</div>
      ))}
    </MiniSticker>
  ),
  "tags-input": (
    <div className="flex w-40 flex-wrap items-center gap-1 rounded-sticker border-2 border-line bg-surface p-1.5">
      <span className="-rotate-1 rounded-pill border-2 border-edge bg-accent px-1.5 text-[10px] font-semibold text-on-accent">cats ×</span>
      <span className="rotate-1 rounded-pill border-2 border-edge bg-accent px-1.5 text-[10px] font-semibold text-on-accent">pizza ×</span>
      <span className="h-3 w-px bg-fg" />
    </div>
  ),
  combobox: (
    <div className="flex w-40 flex-col gap-1">
      <div className="flex h-8 items-center justify-between rounded-sticker border-2 border-fg bg-surface ps-2 pe-1">
        <span className="text-xs">Ar|</span>
        <span className="grid size-5 rotate-180 place-items-center rounded-[6px] border-2 border-edge bg-accent text-[8px] text-on-accent">▼</span>
      </div>
      <MiniSticker className="flex flex-col gap-0.5 p-1">
        <span className="-rotate-1 rounded-[5px] bg-accent px-1.5 py-0.5 text-[10px] font-medium text-on-accent">Armenia</span>
        <span className="px-1.5 py-0.5 text-[10px]">Argentina</span>
      </MiniSticker>
    </div>
  ),
  command: (
    <MiniSticker className="w-40 overflow-hidden rounded-[12px] p-0">
      <div className="flex items-center gap-1.5 border-b-2 border-dashed border-line px-2 py-1.5 text-[10px] text-fg-muted">⌕ Type a command…</div>
      <div className="flex flex-col gap-0.5 p-1">
        <span className="flex justify-between rounded-[5px] bg-accent px-1.5 py-0.5 text-[10px] text-on-accent">New pack <span>⌘N</span></span>
        <span className="px-1.5 py-0.5 text-[10px]">Dark mode</span>
      </div>
    </MiniSticker>
  ),
  "context-menu": (
    <div className="relative h-20 w-40 rounded-[10px] border-2 border-dashed border-line">
      <MiniSticker className="absolute start-10 top-4 flex w-24 flex-col gap-0.5 p-1">
        <span className="-rotate-1 rounded-[5px] bg-accent px-1.5 py-0.5 text-[10px] text-on-accent">Copy</span>
        <span className="px-1.5 py-0.5 text-[10px]">Paste</span>
      </MiniSticker>
      <span className="absolute start-8 top-2 text-sm">↖</span>
    </div>
  ),
  menubar: (
    <div className="flex flex-col gap-1">
      <div className="flex gap-0.5 rounded-[10px] border-2 border-edge bg-surface p-0.5 shadow-sticker">
        <span className="-rotate-2 rounded-[6px] bg-accent px-1.5 text-[10px] font-bold text-on-accent">File</span>
        <span className="px-1.5 text-[10px] font-bold">Edit</span>
        <span className="px-1.5 text-[10px] font-bold">View</span>
      </div>
      <MiniSticker className="flex w-20 flex-col gap-1 p-1.5">{ink("w-10")}{ink("w-12", "bg-fg-muted/50")}</MiniSticker>
    </div>
  ),
  "scroll-area": (
    <div className="flex h-20 w-36 gap-1.5 rounded-[10px] border-2 border-line bg-surface p-2">
      <div className="flex flex-1 flex-col gap-1.5">{ink("w-16")}{ink("w-12", "bg-fg-muted/50")}{ink("w-14", "bg-fg-muted/50")}{ink("w-10", "bg-fg-muted/50")}</div>
      <div className="w-2.5 border-s-2 border-dashed border-line ps-0.5"><span className="block h-7 rounded-pill border-2 border-edge bg-fg-muted/60" /></div>
    </div>
  ),
  "skip-nav": (
    <div className="relative h-16 w-40 rounded-[10px] border-2 border-dashed border-line">
      <span className="absolute -start-1 -top-2 -rotate-3 rounded-[8px] border-2 border-edge bg-accent px-2 py-1 font-display text-[10px] font-bold text-on-accent shadow-sticker-lift">Skip to content</span>
    </div>
  ),
  "visually-hidden": (
    <div className="flex items-center gap-2">
      <span className="grid size-9 place-items-center rounded-[10px] border-2 border-edge bg-surface shadow-sticker">★</span>
      <span className="rounded-[6px] border-2 border-dashed border-fg-muted/40 px-1.5 py-0.5 text-[10px] text-fg-muted">“Add to favourites”</span>
    </div>
  ),
  "code-block": (
    <div className="relative w-40 pt-3">
      <span className="absolute start-3 top-0 -rotate-1 rounded-t-[6px] border-2 border-b-0 border-edge bg-accent px-1.5 font-mono text-[9px] font-bold text-on-accent">app.tsx</span>
      <div className="flex flex-col gap-1 rounded-[10px] border-2 border-edge bg-[#1d1a2b] p-2 shadow-sticker">
        <span className="block h-1.5 w-20 rounded-pill bg-[#ffd866]" />
        <span className="block h-1.5 w-24 rounded-pill bg-[#fff6e9]/60" />
        <span className="block h-1.5 w-14 rounded-pill bg-[#7ad8bf]" />
      </div>
    </div>
  ),
  calendar: (
    <MiniSticker className="grid w-36 grid-cols-7 gap-0.5 p-2">
      {Array.from({ length: 21 }, (_, i) => (
        <span
          key={i}
          className={`grid h-3.5 place-items-center rounded-[3px] text-[7px] font-bold ${
            i === 9 ? "-rotate-6 bg-primary text-on-primary" : i > 9 && i < 13 ? "bg-accent/50" : i === 13 ? "rotate-6 bg-primary text-on-primary" : "text-fg-muted"
          }`}
        >
          {i + 1}
        </span>
      ))}
    </MiniSticker>
  ),
  "date-picker": (
    <div className="flex w-40 flex-col gap-1">
      <div className="flex h-8 items-center justify-between rounded-sticker border-2 border-fg bg-surface ps-2 pe-1">
        <span className="text-[10px]">27 Nov 2026</span>
        <span className="size-5 rounded-[6px] border-2 border-edge bg-accent" />
      </div>
      <MiniSticker className="grid grid-cols-7 gap-0.5 p-1.5">
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} className={`h-2.5 rounded-[2px] ${i === 5 ? "rotate-6 bg-primary" : "bg-sunken"}`} />
        ))}
      </MiniSticker>
    </div>
  ),
  "date-input": (
    <div className="flex h-9 items-center gap-0.5 rounded-sticker border-2 border-line bg-surface px-2 font-display text-sm font-bold">
      <span className="-rotate-2 rounded-[5px] bg-accent px-1 text-on-accent shadow-sticker">27</span>
      <span className="text-fg-muted">/</span>
      <span className="px-1">11</span>
      <span className="text-fg-muted">/</span>
      <span className="px-1 text-fg-muted">yyyy</span>
    </div>
  ),
  "navigation-menu": (
    <div className="flex flex-col items-start gap-1">
      <div className="flex gap-0.5 rounded-[10px] border-2 border-edge bg-surface p-0.5 shadow-sticker">
        <span className="-rotate-2 rounded-[6px] bg-accent px-1.5 text-[10px] font-bold text-on-accent">Shop ▾</span>
        <span className="px-1.5 text-[10px] font-bold">About</span>
      </div>
      <MiniSticker className="grid w-36 grid-cols-2 gap-1.5 p-2">
        {[0, 1, 2, 3].map((i) => <span key={i} className="flex flex-col gap-1">{ink("w-10")}{ink("w-12", "bg-fg-muted/40")}</span>)}
      </MiniSticker>
    </div>
  ),
  sidebar: (
    <div className="flex h-24 w-40 overflow-hidden rounded-[10px] border-2 border-dashed border-line">
      <div className="flex w-16 flex-col gap-1.5 rounded-e-[10px] border-e-2 border-edge bg-surface p-1.5 shadow-sticker">
        <span className="-rotate-1 rounded-[5px] bg-accent px-1 py-0.5">{ink("w-8", "bg-on-accent")}</span>
        <span className="px-1">{ink("w-9", "bg-fg/60")}</span>
        <span className="px-1">{ink("w-7", "bg-fg/60")}</span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-2">{ink("w-14")}{ink("w-10", "bg-fg-muted/40")}</div>
    </div>
  ),
  steps: (
    <div className="flex items-center gap-1">
      <span className="grid size-6 place-items-center rounded-full border-2 border-edge bg-success text-[10px] text-on-success shadow-sticker">✓</span>
      <span className="w-4 border-t-2 border-success" />
      <span className="grid size-6 -rotate-6 place-items-center rounded-full border-2 border-edge bg-primary text-[10px] font-bold text-on-primary shadow-sticker">2</span>
      <span className="w-4 border-t-2 border-dashed border-line" />
      <span className="grid size-6 place-items-center rounded-full border-2 border-dashed border-fg-muted/50 text-[10px] text-fg-muted">3</span>
    </div>
  ),
  timeline: (
    <div className="flex flex-col">
      {["bg-success", "bg-accent", "bg-surface"].map((c, i) => (
        <div key={i} className="relative flex items-center gap-2 pb-2.5 last:pb-0">
          {i < 2 ? <span className="absolute start-[7px] top-4 h-3 border-s-2 border-dashed border-line" /> : null}
          <span className={`size-4 rounded-full border-2 border-edge shadow-sticker ${c}`} />
          {ink(i === 1 ? "w-16" : "w-12")}
        </div>
      ))}
    </div>
  ),
  item: (
    <div className="flex w-40 items-center gap-2 rounded-[12px] border-2 border-edge bg-surface p-2 shadow-sticker">
      <span className="size-7 shrink-0 -rotate-6 rounded-[8px] border-2 border-edge bg-accent" />
      <span className="flex flex-1 flex-col gap-1">{ink("w-14")}{ink("w-16", "bg-fg-muted/40")}</span>
      <span className="text-xs">›</span>
    </div>
  ),
  image: (
    <div className="-rotate-3 rounded-[3px] bg-[#fffdf8] p-1.5 pb-4 shadow-sticker-lift ring-1 ring-cutline">
      <div className="grid size-16 place-items-center rounded-[2px] bg-[linear-gradient(135deg,var(--yay-color-accent),var(--yay-color-primary))] text-xl">☀</div>
    </div>
  ),
  "progress-circle": (
    <div className="flex items-center gap-3">
      <span className="relative grid size-14 place-items-center rounded-full border-[3px] border-edge bg-surface shadow-sticker">
        <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90"><circle cx="20" cy="20" r="14" fill="none" strokeWidth="4" className="stroke-sunken" /><circle cx="20" cy="20" r="14" fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray="88" strokeDashoffset="26" className="stroke-success" /></svg>
        <span className="relative font-display text-[10px] font-extrabold">70%</span>
      </span>
    </div>
  ),
  rating: (
    <div className="flex gap-0.5 text-2xl leading-none">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={i < 4 ? `text-accent [text-shadow:0_0_0_var(--yay-color-edge),0_2px_2px_rgb(var(--yay-shadow-ink)/0.3)] ${i % 2 ? "rotate-6" : "-rotate-6"} inline-block` : "text-fg-muted/30"}>★</span>
      ))}
    </div>
  ),
  "color-swatch": (
    <div className="flex gap-1.5">
      {["#f0492b", "#ffc531", "#3fc1a0", "#5aa9ff", "#e2569c"].map((c, i) => (
        <span key={c} className={`size-7 rounded-full border-[3px] border-edge shadow-sticker ${i % 2 ? "rotate-6" : "-rotate-6"}`} style={{ background: c }} />
      ))}
    </div>
  ),
  "color-picker": (
    <MiniSticker className="flex w-36 flex-col gap-1.5 p-2">
      <div className="relative h-14 rounded-[8px] border-2 border-edge" style={{ background: "linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,#f0492b)" }}>
        <span className="absolute end-5 top-2 size-3.5 rounded-full border-2 border-white bg-[#e04a2e] shadow" />
      </div>
      <div className="h-2.5 rounded-pill border-2 border-edge" style={{ background: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }} />
    </MiniSticker>
  ),
  editable: (
    <div className="flex items-center gap-1.5 rounded-[8px] border-2 border-dashed border-line px-2 py-1">
      <span className="font-display text-sm font-bold underline decoration-dashed decoration-2 decoration-line underline-offset-4">Summer pack</span>
      <span className="text-xs text-fg-muted">✎</span>
    </div>
  ),
  "file-upload": (
    <div className="flex w-40 -rotate-1 flex-col items-center gap-1.5 rounded-[12px] border-2 border-edge bg-accent/25 p-2.5 shadow-sticker-lift">
      <span className="grid size-7 -rotate-6 place-items-center rounded-[8px] border-2 border-edge bg-accent text-xs font-bold text-on-accent">↑</span>
      {ink("w-16")}
    </div>
  ),
  "toggle-tip": (
    <div className="flex flex-col items-center gap-1.5">
      <span className="rounded-[8px] border-2 border-edge bg-fg px-2 py-1 text-[10px] text-canvas">Shiny vinyl</span>
      <span className="grid size-6 rotate-12 place-items-center rounded-full border-2 border-edge bg-sky font-display text-xs font-extrabold text-ink shadow-sticker">i</span>
    </div>
  ),
  clipboard: (
    <div className="flex h-9 w-40 items-center gap-1 rounded-sticker border-2 border-line bg-surface ps-2 pe-1">
      <span className="flex-1 truncate font-mono text-[10px]">yay.dev/p/1</span>
      <span className="rotate-2 rounded-[7px] border-2 border-edge bg-success px-1.5 font-display text-[10px] font-bold text-on-success">✓ Copied!</span>
    </div>
  ),
  "download-trigger": (
    <span className="flex -rotate-1 items-center gap-1.5 rounded-[11px] border-[3px] border-edge bg-surface px-3 py-1.5 font-display text-sm font-bold shadow-sticker">↓ Export CSV</span>
  ),
  marquee: (
    <div className="flex w-40 gap-1.5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
      {["bg-primary", "bg-accent", "bg-success", "bg-sky", "bg-berry"].map((c, i) => (
        <span key={c} className={`size-8 shrink-0 rounded-[9px] border-2 border-edge shadow-sticker ${c} ${i % 2 ? "rotate-6" : "-rotate-6"}`} />
      ))}
    </div>
  ),
  heading: <span className="font-display text-3xl font-extrabold tracking-[-0.04em]">Aa Yay</span>,
  text: (
    <div className="flex w-36 flex-col gap-1.5">{ink("w-32", "bg-fg/70")}{ink("w-28", "bg-fg/70")}{ink("w-20", "bg-fg-muted/50")}</div>
  ),
  link: <span className="rounded-[3px] bg-accent/40 font-semibold underline decoration-primary decoration-2 underline-offset-4">Read the docs ↗</span>,
  blockquote: (
    <div className="relative w-36 ps-8">
      <span className="absolute start-0 top-0 grid size-6 -rotate-6 place-items-center rounded-[7px] border-2 border-edge bg-accent font-display font-extrabold text-on-accent">“</span>
      <div className="flex flex-col gap-1">{ink("w-24")}{ink("w-20")}{ink("w-12", "bg-fg-muted/50")}</div>
    </div>
  ),
  code: <span className="rounded-[7px] border-2 border-line bg-sunken px-2 py-1 font-mono text-sm font-semibold">pnpm dev</span>,
  list: (
    <div className="flex flex-col gap-1.5 text-xs">
      {["★", "★", "★"].map((s, i) => (
        <span key={i} className="flex items-center gap-2"><span className="text-accent">{s}</span>{ink(i === 1 ? "w-16" : "w-20")}</span>
      ))}
    </div>
  ),
  highlight: (
    <span className="text-sm">Smug <mark className="bg-[linear-gradient(transparent_45%,var(--yay-color-accent)_45%,var(--yay-color-accent)_92%,transparent_92%)] bg-transparent px-0.5 text-inherit">cats</mark> only</span>
  ),
  ...layoutThumbs,
  sticker: (
    <span className="-rotate-6 rounded-[18px] border-[5px] border-edge bg-primary px-4 py-2 font-display text-xl font-extrabold text-on-primary shadow-sticker-lift">yay!</span>
  ),
  confetti: (
    <div className="relative h-20 w-32">
      {[["left-2 top-3 bg-primary rotate-12", "size-3 rounded-full"], ["left-10 top-0 bg-accent -rotate-12", "size-3"], ["right-6 top-2 bg-success rotate-45", "h-4 w-2 rounded-[2px]"], ["right-1 top-9 bg-sky", "size-2.5 rounded-full"], ["left-5 bottom-3 bg-berry rotate-6", "size-3"], ["left-16 bottom-1 bg-accent", "h-4 w-1.5 rounded-[2px]"], ["right-10 bottom-4 bg-primary -rotate-6", "size-2.5"]].map(([p, s], i) => (
        <span key={i} className={`absolute border-2 border-white shadow ${p} ${s}`} />
      ))}
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[9px] border-2 border-edge bg-accent px-2 py-1 font-display text-xs font-extrabold text-on-accent shadow-sticker">🎉</span>
    </div>
  ),
  stamp: <span className="-rotate-12 rounded-[8px] border-[3px] border-success px-3 py-1 font-display text-lg font-extrabold uppercase tracking-[0.12em] text-success outline-2 outline-offset-2 outline-success">Approved</span>,
  message: (
    <div className="flex w-40 flex-col gap-1.5">
      <span className="w-fit rounded-[14px] rounded-es-[4px] border-2 border-edge bg-surface px-2.5 py-1 text-[10px] shadow-sticker">Hi! 👋</span>
      <span className="ms-auto w-fit rounded-[14px] rounded-ee-[4px] border-2 border-edge bg-accent px-2.5 py-1 text-[10px] text-on-accent shadow-sticker">Yay, hello!</span>
    </div>
  ),
  "message-scroller": (
    <div className="relative flex h-20 w-36 flex-col justify-end gap-1 overflow-hidden rounded-[10px] border-2 border-line bg-surface p-1.5">
      <span className="w-fit rounded-[8px] bg-sunken px-2 text-[9px]">…</span>
      <span className="ms-auto w-fit rounded-[8px] bg-accent px-2 text-[9px] text-on-accent">ok!</span>
      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 -rotate-2 rounded-pill border-2 border-edge bg-primary px-1.5 text-[8px] font-bold text-on-primary">New ↓</span>
    </div>
  ),
  attachment: (
    <div className="flex w-40 items-center gap-2 rounded-[10px] border-2 border-edge bg-surface p-1.5 shadow-sticker">
      <span className="grid size-8 -rotate-3 place-items-center rounded-[7px] border-2 border-edge bg-accent font-mono text-[8px] font-bold text-on-accent">PNG</span>
      <span className="flex flex-col gap-1">{ink("w-16")}<span className="text-[9px] text-fg-muted">1.2 MB</span></span>
    </div>
  ),
  marker: (
    <div className="flex w-40 items-center gap-1.5">
      <span className="flex-1 border-t-2 border-dashed border-primary" />
      <span className="-rotate-2 rounded-pill border-2 border-edge bg-primary px-2 text-[9px] font-bold uppercase text-on-primary">New</span>
      <span className="flex-1 border-t-2 border-dashed border-primary" />
    </div>
  ),
  questionnaire: (
    <div className="flex w-36 flex-col gap-1.5">
      <span className="h-1.5 overflow-hidden rounded-pill bg-sunken"><span className="block h-full w-2/3 bg-success" /></span>
      {ink("w-24")}
      <span className="-rotate-1 rounded-[7px] border-2 border-edge bg-surface p-1 shadow-sticker">{ink("w-12", "bg-fg/60")}</span>
      <span className="rounded-[7px] border-2 border-line p-1">{ink("w-14", "bg-fg-muted/40")}</span>
    </div>
  ),
  trace: (
    <div className="flex flex-col gap-1.5">
      {[["bg-success", "✓", "w-20"], ["bg-accent", "◌", "w-16"], ["", "", "w-14"]].map(([c, s, w], i) => (
        <span key={i} className="flex items-center gap-2">
          <span className={`grid size-4 place-items-center rounded-full border-2 text-[8px] ${c ? `border-edge ${c}` : "border-dashed border-fg-muted/50"}`}>{s}</span>
          {ink(w!, i === 2 ? "bg-fg-muted/40" : "bg-fg/70")}
        </span>
      ))}
    </div>
  ),
  listbox: (
    <MiniSticker className="flex w-32 flex-col gap-0.5 p-1">
      {["Matte", "Glossy", "Holo"].map((x, i) => (
        <span key={x} className={`flex items-center gap-1.5 rounded-[5px] px-1.5 py-0.5 text-[10px] ${i === 1 ? "-rotate-1 bg-accent text-on-accent" : ""}`}>
          <span className={`size-2.5 rounded-full border ${i === 1 ? "border-edge bg-primary" : "border-line"}`} />{x}
        </span>
      ))}
    </MiniSticker>
  ),
  "tree-view": (
    <div className="flex flex-col gap-0.5 text-[10px] font-medium">
      <span>▾ 📁 Animals</span>
      <span className="ms-2 flex flex-col gap-0.5 border-s-2 border-dashed border-line ps-1.5">
        <span className="-rotate-1 rounded-[4px] bg-accent px-1 font-bold text-on-accent">Cats</span>
        <span>Foxes</span>
      </span>
      <span>▸ 📁 Food</span>
    </div>
  ),
  chart: (
    <div className="flex h-14 items-end gap-1.5 border-b-2 border-fg-muted/50 px-1">
      {([[40, 28], [55, 34], [48, 46], [70, 44]] as const).map(([a, b], i) => (
        <span key={i} className="flex items-end gap-[2px]">
          <span className="w-2 rounded-t-[3px] bg-chart-1" style={{ height: a * 0.7 }} />
          <span className="w-2 rounded-t-[3px] bg-chart-2" style={{ height: b * 0.7 }} />
        </span>
      ))}
    </div>
  ),
  "data-table": (
    <div className="w-40 overflow-hidden rounded-[8px] border-2 border-line bg-surface text-[9px]">
      <div className="flex justify-between bg-sunken px-1.5 py-0.5 font-bold"><span>Name ▴</span><span>Qty</span></div>
      {["Ana 40", "Ben 12", "Cleo 25"].map((r, i) => (
        <div key={r} className={`flex justify-between border-t border-dashed border-line px-1.5 py-0.5 ${i === 1 ? "bg-accent/40" : ""}`}>
          <span>{i === 1 ? "☑" : "☐"} {r.split(" ")[0]}</span><span className="tabular-nums">{r.split(" ")[1]}</span>
        </div>
      ))}
      <div className="flex justify-center gap-1 border-t border-line py-0.5 font-bold"><span>‹</span><span className="rounded-full bg-primary px-1 text-on-primary">1</span><span>2</span><span>›</span></div>
    </div>
  ),
  "qr-code": (
    <div className="rotate-3 rounded-[8px] border-[3px] border-[#ffffff] bg-[#ffffff] p-1 shadow-sticker">
      <svg viewBox="0 0 7 7" width="44" height="44" shapeRendering="crispEdges" aria-hidden="true">
        <path fill="#1d1a2b" d="M0 0h3v3H0zM4 0h3v3H4zM0 4h3v3H0zM1 1h1v1H1zM5 1h1v1H5zM1 5h1v1H1zM4 4h1v1H4zM6 4h1v2H6zM4 6h2v1H4zM5 5h1v1H5z" fillRule="evenodd" />
      </svg>
    </div>
  ),
  carousel: (
    <div className="flex items-center gap-1.5">
      <span className="grid size-5 place-items-center rounded-full border-2 border-edge bg-surface text-[9px] font-bold shadow-sticker">‹</span>
      <div className="flex flex-col items-center gap-1">
        <span className="grid h-10 w-24 place-items-center rounded-[8px] bg-primary font-display text-[10px] font-extrabold text-on-primary">Holo season</span>
        <span className="flex gap-1"><span className="h-1.5 w-3 rounded-full bg-fg" /><span className="size-1.5 rounded-full bg-fg/30" /><span className="size-1.5 rounded-full bg-fg/30" /></span>
      </div>
      <span className="grid size-5 place-items-center rounded-full border-2 border-edge bg-surface text-[9px] font-bold shadow-sticker">›</span>
    </div>
  ),
  "floating-panel": (
    <div className="relative h-16 w-40 rounded-[8px] border-2 border-dashed border-line bg-sunken">
      <div className="absolute left-3 top-2 w-28 -rotate-2 overflow-hidden rounded-[8px] border-[3px] border-edge bg-surface shadow-sticker-lift">
        <div className="flex items-center justify-between border-b border-dashed border-line bg-sunken px-1.5 py-0.5 text-[8px] font-bold"><span>⠿ Notes</span><span>— ✕</span></div>
        <div className="px-1.5 py-1 text-[8px] text-fg-muted">Drag me around</div>
      </div>
    </div>
  ),
  "rich-text-editor": (
    <div className="w-40 overflow-hidden rounded-[8px] border-2 border-line bg-surface">
      <div className="flex gap-1 border-b border-dashed border-line bg-sunken px-1.5 py-0.5 text-[9px]">
        <b className="-rotate-3 rounded-[3px] bg-accent px-1 text-on-accent">B</b><i>I</i><s>S</s><span>H</span><span>•≡</span><span>🔗</span>
      </div>
      <p className="px-1.5 py-1 text-[9px]">Our <b>holo</b> pack is <i>back</i>!</p>
    </div>
  ),
  "speed-dial": (
    <div className="flex flex-col items-center gap-1.5">
      {["bg-sky", "bg-success", "bg-accent"].map((c, i) => (
        <span key={c} className={`size-5 rounded-full border-2 border-edge shadow-sticker ${c} ${i % 2 ? "rotate-6" : "-rotate-6"}`} />
      ))}
      <span className="grid size-9 rotate-45 place-items-center rounded-full border-[3px] border-edge bg-primary font-bold text-on-primary shadow-sticker-lift">+</span>
    </div>
  ),
  "transfer-list": (
    <div className="flex items-center gap-1.5 text-[8px]">
      <div className="flex w-14 flex-col gap-0.5 rounded-[6px] border-2 border-line bg-surface p-1"><span>☐ Cats</span><span className="rounded-[3px] bg-accent/40">☑ Suns</span><span>☐ Ferns</span></div>
      <div className="flex flex-col gap-0.5"><span className="grid size-4 place-items-center rounded-[4px] border-2 border-edge bg-surface shadow-sticker">›</span><span className="grid size-4 place-items-center rounded-[4px] border-2 border-edge bg-surface shadow-sticker">‹</span></div>
      <div className="flex w-14 flex-col gap-0.5 rounded-[6px] border-2 border-line bg-surface p-1"><span>☐ Stars</span><span>☐ Foxes</span></div>
    </div>
  ),
  "bottom-navigation": (
    <div className="flex h-16 w-24 flex-col justify-end overflow-hidden rounded-[12px] border-[3px] border-edge bg-canvas">
      <div className="grid grid-cols-3 border-t-2 border-edge bg-surface px-1 pb-1 pt-1.5 text-[7px] font-bold">
        <span className="flex flex-col items-center"><span className="h-2.5 w-5 -translate-y-0.5 -rotate-3 rounded-full border border-edge bg-accent" />Home</span>
        <span className="flex flex-col items-center text-fg-muted"><span className="h-2.5 w-5" />Find</span>
        <span className="flex flex-col items-center text-fg-muted"><span className="h-2.5 w-5" />Me</span>
      </div>
    </div>
  ),
  masonry: (
    <div className="grid w-28 grid-cols-3 gap-1">
      <div className="flex flex-col gap-1"><span className="h-8 -rotate-2 rounded-[4px] border-2 border-edge bg-primary" /><span className="h-5 rounded-[4px] border-2 border-edge bg-sky" /></div>
      <div className="flex flex-col gap-1"><span className="h-5 rounded-[4px] border-2 border-edge bg-accent" /><span className="h-8 rotate-2 rounded-[4px] border-2 border-edge bg-success" /></div>
      <div className="flex flex-col gap-1"><span className="h-10 rounded-[4px] border-2 border-edge bg-berry" /><span className="h-3 rounded-[4px] border-2 border-edge bg-fg" /></div>
    </div>
  ),
  "time-picker": (
    <div className="flex items-center gap-0.5 rounded-[10px] border-2 border-line bg-surface px-2 py-1 font-display text-sm font-bold tabular-nums">
      <span className="-rotate-2 rounded-[4px] bg-accent px-1 text-on-accent">09</span>:<span className="px-0.5">30</span>
      <span className="ms-1 text-[9px]">AM</span>
    </div>
  ),
  "date-range-picker": (
    <div className="flex gap-1">
      <div className="flex flex-col gap-0.5 rounded-[6px] border-2 border-edge bg-surface p-1 text-[7px] font-semibold"><span className="-rotate-1 rounded-[3px] bg-accent px-0.5">Last 7 days</span><span>Last 30</span><span>This month</span></div>
      <div className="grid grid-cols-4 gap-[2px] rounded-[6px] border-2 border-edge bg-surface p-1">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className={`size-2.5 rounded-[2px] ${i >= 3 && i <= 8 ? (i === 3 || i === 8 ? "bg-primary" : "bg-primary/30") : "bg-fg/10"}`} />
        ))}
      </div>
    </div>
  ),
  "sortable-list": (
    <div className="flex w-32 flex-col gap-1 text-[9px] font-semibold">
      <span className="flex items-center gap-1 rounded-[6px] border-2 border-line bg-surface px-1 py-0.5"><span className="text-fg-muted">⠿</span>Design</span>
      <span className="flex -rotate-2 items-center gap-1 rounded-[6px] border-2 border-edge bg-surface px-1 py-0.5 shadow-sticker-lift"><span className="rounded-[2px] bg-accent px-0.5">⠿</span>Print</span>
      <span className="flex items-center gap-1 rounded-[6px] border-2 border-line bg-surface px-1 py-0.5"><span className="text-fg-muted">⠿</span>Ship</span>
    </div>
  ),
  "phone-input": (
    <div className="flex w-36 items-center overflow-hidden rounded-[8px] border-2 border-line bg-surface text-[10px]">
      <span className="flex items-center gap-0.5 border-e-2 border-dashed border-line bg-sunken px-1 py-1 font-bold">🇦🇲 +374</span>
      <span className="px-1.5 tabular-nums">91 234 567</span>
    </div>
  ),
  countdown: (
    <div className="flex gap-1">
      {[["02", "bg-primary text-on-primary"], ["05", "bg-accent text-on-accent"], ["42", "bg-success text-on-success"]].map(([n, c], i) => (
        <span key={i} className={`grid h-8 w-7 place-items-center rounded-[6px] border-2 border-edge font-display text-sm font-extrabold shadow-sticker ${c} ${i % 2 ? "rotate-2" : "-rotate-2"}`}>{n}</span>
      ))}
    </div>
  ),
  banner: (
    <div className="w-36 overflow-hidden rounded-[8px] border-2 border-line bg-sunken">
      <div className="flex items-center gap-1 border-b-2 border-edge bg-accent px-1.5 py-1 text-[8px] font-bold text-on-accent"><span>✦</span><span className="flex-1">Holo packs are back!</span><span>✕</span></div>
      <div className="h-8" />
    </div>
  ),
  reveal: (
    <div className="flex items-end gap-1.5">
      <span className="size-8 rounded-[8px] border-[3px] border-[#fff] bg-primary shadow-sticker" />
      <span className="size-8 -rotate-12 scale-110 rounded-[8px] border-[3px] border-[#fff] bg-accent opacity-80 shadow-sticker-lift" />
      <span className="size-8 rotate-[-24deg] scale-125 rounded-[8px] border-2 border-dashed border-fg/30" />
    </div>
  ),
  parallax: (
    <div className="relative h-16 w-28">
      <span className="absolute left-1 top-6 h-8 w-10 rounded-[6px] border-2 border-[#fff] bg-sky shadow-sticker" />
      <span className="absolute left-9 top-2 h-8 w-10 -rotate-6 rounded-[6px] border-2 border-[#fff] bg-accent shadow-sticker" />
      <span className="absolute left-16 top-0 h-8 w-10 rotate-6 rounded-[6px] border-2 border-[#fff] bg-primary shadow-sticker-lift" />
    </div>
  ),
  "scroll-progress": (
    <div className="relative h-5 w-32">
      <div className="absolute inset-x-0 top-2 border-t-2 border-dashed border-fg/25" />
      <div className="absolute start-0 top-[7px] h-1 w-[60%] rounded-full bg-primary" />
      <span className="absolute start-[60%] top-0 grid size-5 -translate-x-1/2 rotate-45 place-items-center rounded-full border-2 border-edge bg-accent text-[9px]">★</span>
    </div>
  ),
  "scroll-story": (
    <div className="flex items-center gap-2 text-[8px] font-bold">
      <div className="flex flex-col gap-1"><span className="opacity-40">1 Upload</span><span>2 Pick</span><span className="opacity-40">3 Stick</span></div>
      <div className="relative h-12 w-16 rounded-[6px] border-[3px] border-edge bg-ink"><span className="absolute left-2 top-2 size-4 rounded-full border border-[#fff] bg-sky" /><span className="absolute left-7 top-4 size-4 rounded-full border border-[#fff] bg-accent" /></div>
    </div>
  ),
  "page-transition": (
    <div className="relative h-14 w-24">
      <span className="absolute inset-0 rounded-[8px] border-2 border-dashed border-fg/25" />
      <span className="absolute inset-1 -rotate-6 scale-105 rounded-[8px] border-[3px] border-[#fff] bg-primary shadow-sticker-lift" />
    </div>
  ),
  "sticker-bomb": (
    <div className="relative grid h-16 w-28 place-items-center">
      <span className="font-display text-[11px] font-extrabold">yay.</span>
      {["bg-primary -left-1 top-0 -rotate-12", "bg-accent right-0 top-1 rotate-12", "bg-success left-3 bottom-0 rotate-6", "bg-sky right-4 bottom-0 -rotate-6"].map((c) => (
        <span key={c} className={`absolute size-6 rounded-full border-2 border-[#fff] shadow-sticker ${c}`} />
      ))}
    </div>
  ),
  "holo-card": (
    <div className="relative h-20 w-16 overflow-hidden rounded-[8px] border-[3px] border-[#fff] bg-primary shadow-sticker-lift [transform:perspective(200px)_rotateY(-14deg)_rotateX(6deg)]">
      <span className="yay-holo-sheen absolute inset-0 opacity-70" />
    </div>
  ),
  "flip-card": (
    <div className="flex items-center gap-1">
      <span className="h-16 w-12 rounded-[6px] border-[3px] border-[#fff] bg-accent shadow-sticker" />
      <span className="text-sm">↻</span>
      <span className="h-16 w-3 rounded-[3px] border-2 border-[#fff] bg-sunken shadow-sticker" />
    </div>
  ),
  "card-stack": (
    <div className="relative h-20 w-20">
      <span className="absolute inset-0 translate-x-3 translate-y-3 rotate-6 rounded-[8px] border-[3px] border-[#fff] bg-success shadow-sticker" />
      <span className="absolute inset-0 translate-x-1.5 translate-y-1.5 -rotate-3 rounded-[8px] border-[3px] border-[#fff] bg-accent shadow-sticker" />
      <span className="absolute inset-0 -translate-x-2 -rotate-12 rounded-[8px] border-[3px] border-[#fff] bg-primary shadow-sticker-lift" />
    </div>
  ),
  "peel-button": (
    <span className="relative grid h-9 w-24 place-items-center overflow-hidden rounded-[10px] bg-accent font-display text-[10px] font-extrabold shadow-sticker">
      <span className="absolute inset-0 grid place-items-center rounded-[10px] border-2 border-[#fff] bg-primary text-on-primary [clip-path:polygon(0_0,100%_0,100%_35%,55%_100%,0_100%)]">Peel me</span>
      <span className="absolute bottom-0 right-0 size-6 rounded-tl-[8px] bg-[linear-gradient(135deg,#fff_45%,#e8dccb)]" />
    </span>
  ),
  magnetic: (
    <div className="relative flex items-center gap-2">
      <span className="h-8 w-16 translate-x-2 -translate-y-1 rotate-6 rounded-[10px] border-2 border-[#fff] bg-primary shadow-sticker-lift" />
      <span className="text-lg">⇠</span>
    </div>
  ),
  "slap-text": (
    <span className="font-display text-2xl font-extrabold tracking-tight">
      {[..."Yay!"].map((c, i) => <span key={i} className="inline-block" style={{ rotate: `${(i % 2 ? 1 : -1) * 8}deg`, scale: i === 3 ? "1.3" : "1", opacity: i === 3 ? 0.6 : 1 }}>{c}</span>)}
    </span>
  ),
  "word-swap": (
    <span className="relative font-display text-sm font-extrabold">
      make you <span className="inline-block -rotate-6 text-primary">ship</span>
      <span className="absolute -top-3 right-0 rotate-12 text-[10px] opacity-40">smile</span>
    </span>
  ),
  "rolling-number": (
    <span className="flex font-display text-2xl font-extrabold tabular-nums">
      $1<span className="relative overflow-hidden"><span className="block -translate-y-1/3 opacity-70">2</span></span>,480
    </span>
  ),
  "label-text": (
    <span className="rounded-[3px] bg-ink px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#fff] shadow-sticker">Fragile<span className="ms-0.5 inline-block h-2.5 w-1.5 bg-[#fff]/80 align-middle" /></span>
  ),
  "sticker-loader": (
    <div className="flex items-end gap-1.5">
      {["bg-primary", "bg-accent -translate-y-2", "bg-success"].map((c) => <span key={c} className={`size-4 rounded-full border-2 border-edge ${c}`} />)}
    </div>
  ),
  "holo-foil": (
    <div className="relative h-14 w-28 overflow-hidden rounded-[8px] border-2 border-[#fff] bg-[#fff6ff] shadow-sticker">
      <span className="yay-holo-sheen absolute inset-0 opacity-80 mix-blend-normal" />
    </div>
  ),
  halftone: (
    <div className="h-14 w-28 rounded-[8px] border-2 border-line text-primary/60 [background-image:radial-gradient(currentColor_2px,transparent_2.5px)] [background-size:10px_10px] [mask-image:radial-gradient(ellipse_at_30%_30%,#000_20%,transparent_75%)]" />
  ),
  "sticker-field": (
    <div className="relative h-14 w-28">
      {["left-1 top-1 bg-primary", "left-10 top-6 bg-accent", "left-20 top-0 bg-success", "left-16 top-9 bg-sky", "left-4 top-9 bg-berry"].map((c, i) => (
        <span key={c} className={`absolute size-4 rounded-full border-2 border-[#fff] shadow-sticker ${c}`} style={{ rotate: `${i * 17}deg` }} />
      ))}
    </div>
  ),
  "count-up": (<span className="flex items-end gap-1 font-display font-extrabold leading-none"><span className="text-sm text-fg-muted/50">0</span><span className="text-xl text-fg-muted">640</span><span className="text-4xl">1,280</span></span>),
  "number-wheel": (<span className="flex w-20 flex-col items-center rounded-[12px] border-[3px] border-edge bg-surface py-1 font-display font-extrabold leading-tight shadow-sticker"><span className="text-sm text-fg-muted/50">63</span><span className="w-14 rounded-[7px] bg-accent text-center text-2xl text-on-accent">64</span><span className="text-sm text-fg-muted/50">65</span></span>),
  "swap-text": (<span className="flex items-center font-display text-2xl font-extrabold">Pack<span className="flex flex-col text-lg leading-none"><span className="text-primary">ed</span><span className="text-fg-muted/40">ing</span></span></span>),
  "split-text": (<span className="flex items-end font-display text-3xl font-extrabold">{["S", "t", "i", "c", "k"].map((c, i) => <span key={i} style={{ translate: `0 ${i * 5 - 8}px`, opacity: 1 - i * 0.2 }}>{c}</span>)}</span>),
  "slide-tabs": (<span className="flex w-28 flex-col gap-2"><span className="flex items-center gap-1 rounded-[10px] border-2 border-line p-1">{["bg-fg-muted/40", "bg-fg", "bg-fg-muted/40"].map((c, i) => <span key={i} className={`grid h-5 flex-1 place-items-center rounded-[6px] ${i === 1 ? "bg-line" : ""}`}><span className={`h-1 w-4 rounded-full ${c}`} /></span>)}</span><span className="flex gap-2 overflow-hidden"><span className="-ms-8 h-9 w-12 shrink-0 rounded-[8px] bg-line" /><span className="h-9 w-20 shrink-0 rounded-[8px] bg-primary" /><span className="h-9 w-12 shrink-0 rounded-[8px] bg-line" /></span></span>),
  "tooltip-group": (<span className="flex flex-col items-center gap-1.5"><span className="rounded-[7px] bg-fg px-2 py-0.5 font-display text-xs font-bold text-canvas">Mia</span><span className="flex -space-x-2">{["bg-accent", "bg-primary -translate-y-1", "bg-sky"].map((c) => <span key={c} className={`size-9 rounded-full border-[3px] border-edge ${c}`} />)}</span></span>),
  "link-preview": (<span className="flex flex-col items-center gap-1.5"><span className="flex w-24 flex-col gap-1.5 rounded-[10px] border-[3px] border-edge bg-surface p-1.5 shadow-sticker"><span className="h-7 rounded-[5px] bg-accent" />{ink("w-12")}</span><span className="font-display text-sm font-bold underline decoration-dashed decoration-2 underline-offset-2">a link</span></span>),
  "tilt-card": (<span className="[perspective:260px]"><span className="grid h-20 w-16 place-items-center rounded-[12px] border-[3px] border-edge bg-surface shadow-sticker-lift [transform:rotateX(14deg)_rotateY(-24deg)]"><span className="size-8 rounded-full bg-primary" /></span></span>),
  "typing-text": (<span className="font-display text-xl font-extrabold">Print it<span className="ms-0.5 inline-block h-5 w-[3px] translate-y-0.5 rounded-full bg-primary" /></span>),
  "shimmer-text": (<span className="bg-[linear-gradient(100deg,rgb(128_128_128/0.55)_35%,var(--yay-color-fg)_50%,rgb(128_128_128/0.55)_65%)] bg-clip-text font-display text-xl font-extrabold text-transparent">Thinking…</span>),
  "gradient-text": (<span className="bg-[linear-gradient(90deg,var(--yay-color-primary),var(--yay-color-accent),var(--yay-color-success))] bg-clip-text font-display text-2xl font-extrabold text-transparent">Gradient</span>),
  "highlighter-text": (<span className="font-display text-lg font-extrabold">the <mark className="rounded-[5px] bg-accent px-1.5 text-on-accent">good</mark> bit</span>),
  "morph-text": (<span className="flex font-display text-2xl font-extrabold text-primary">{["s", "t", "i", "t", "c", "h"].map((c, i) => <span key={i} className={i % 2 ? "-translate-y-1 opacity-60" : "translate-y-0.5"}>{c}</span>)}</span>),
  "ripple-button": (<span className="relative overflow-hidden rounded-[12px] border-[3px] border-edge bg-primary px-5 py-2 font-display text-sm font-bold text-on-primary shadow-sticker"><span className="absolute -top-5 start-8 size-16 rounded-full bg-[#fff]/25" /><span className="absolute top-0 start-13 size-6 rounded-full bg-[#fff]/30" />Press</span>),
  "fill-button": (<span className="relative isolate overflow-hidden rounded-[12px] border-[3px] border-edge bg-surface px-6 py-2 font-display text-sm font-bold shadow-sticker"><span className="absolute -start-2 top-5 -z-10 h-16 w-32 rotate-6 rounded-[40%] bg-accent" />Fill</span>),
  "flip-button": (<span className="flex flex-col items-center"><span className="h-4 w-20 rounded-t-[8px] border-[3px] border-b-0 border-edge bg-accent [transform:perspective(80px)_rotateX(40deg)]" /><span className="rounded-[10px] border-[3px] border-edge bg-primary px-6 py-1.5 font-display text-sm font-bold text-on-primary shadow-sticker">Flip</span></span>),
  "repo-stars": (<span className="flex items-center gap-2 rounded-[12px] border-[3px] border-edge bg-surface px-3.5 py-1.5 font-display text-sm font-bold shadow-sticker"><span className="text-accent">★</span>Star<span className="border-s-2 border-line ps-2">1.2K</span></span>),
  "theme-wipe": (<span className="relative block h-14 w-28 overflow-hidden rounded-[10px] border-[3px] border-edge bg-[#fff] shadow-sticker"><span className="absolute -end-6 -top-8 size-24 rounded-full bg-[#1d1a2b]" /><span className="absolute end-3 top-2 size-4 rounded-full bg-accent" /></span>),
  "glide-highlight": (<span className="flex items-center gap-1 rounded-[12px] border-2 border-line bg-surface p-1 text-xs font-bold"><span className="px-2 py-1.5">One</span><span className="rounded-[8px] bg-accent px-2.5 py-1.5 text-on-accent">Two</span><span className="px-2 py-1.5">Three</span></span>),
  "auto-height": (<span className="flex h-16 w-24 flex-col gap-1.5 rounded-[10px] border-2 border-line bg-surface p-2.5">{ink("w-16")}{ink("w-12", "bg-fg-muted/50")}{ink("w-14", "bg-fg-muted/30")}<span className="mx-auto mt-auto text-[10px] font-bold leading-none text-primary">↕</span></span>),
  "shine": (<span className="relative block h-14 w-24 overflow-hidden rounded-[10px] border-[3px] border-edge bg-primary shadow-sticker"><span className="absolute -inset-y-3 start-8 w-6 rotate-12 bg-[#fff]/50 blur-[3px]" /></span>),
  "scroll-fade": (<span className="flex w-24 flex-col gap-1.5 [mask-image:linear-gradient(transparent,#000_35%,#000_65%,transparent)]">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="h-2.5 rounded-[4px] bg-fg/60" />)}</span>),
  "hover-zoom": (<span className="relative block h-16 w-24 overflow-hidden rounded-[10px] border-[3px] border-edge bg-sky shadow-sticker"><span className="absolute -bottom-3 start-1 size-12 rotate-45 bg-success" /><span className="absolute end-2 top-1.5 grid size-9 place-items-center rounded-full border-[3px] border-[#fff] bg-accent font-bold text-on-accent">+</span></span>),
  "particle-burst": (
    <span className="relative grid size-20 place-items-center">
      {Array.from({ length: 8 }, (_, i) => <span key={i} className={`absolute size-2 rounded-full ${["bg-primary", "bg-accent", "bg-success"][i % 3]}`} style={{ transform: `rotate(${i * 45}deg) translateX(${i % 2 ? 32 : 38}px)` }} />)}
      <span className="grid size-10 place-items-center rounded-full border-2 border-edge bg-surface text-xl leading-none text-primary shadow-sticker">♥</span>
    </span>
  ),
  "click-spark": (<span className="relative block size-16">{Array.from({ length: 8 }, (_, i) => <span key={i} className={`absolute left-1/2 top-1/2 h-1 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full ${["bg-primary", "bg-accent", "bg-success"][i % 3]}`} style={{ transform: `rotate(${i * 45}deg) translateX(20px)` }} />)}</span>),
  "cursor-label": (<span className="flex items-start"><svg viewBox="0 0 24 24" className="size-7 fill-primary stroke-[#fff]" strokeWidth="2" strokeLinejoin="round"><path d="M4 3l16 7-7 2.6L10 20z" /></svg><span className="mt-4 rounded-pill border-2 border-edge bg-primary px-2.5 py-0.5 text-xs font-bold text-on-primary shadow-sticker">Gor</span></span>),
  "dot-matrix": (<span className="grid grid-cols-5 gap-1.5 text-primary">{Array.from({ length: 25 }, (_, i) => <span key={i} className={`size-2 rounded-full bg-current ${[1, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 22].includes(i) ? "" : "opacity-15"}`} />)}</span>),
  "pinned-list": (<span className="flex w-28 flex-col gap-1">{[1, 0, 0].map((p, i) => <span key={i} className={`flex items-center justify-between rounded-[6px] border-2 bg-surface px-2 py-1 ${p ? "mb-1.5 border-primary" : "border-line"}`}>{ink(p ? "w-12" : "w-10", "bg-fg/50")}<span className={`size-2 rounded-full ${p ? "bg-primary" : "bg-fg-muted/40"}`} /></span>)}</span>),
  "spring-toy": (<svg viewBox="0 0 112 56" className="h-14 w-28 text-fg-muted" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"><circle cx="10" cy="40" r="3" fill="currentColor" /><path d="M10 40l9-10 3 12 8-14 3 12 8-14 3 12 8-14 3 12 9-12" /><circle cx="86" cy="22" r="15" className="fill-accent stroke-[#fff]" strokeWidth="3" /></svg>),
  "animated-icon": (<span className="flex gap-3"><AnimatedIcon name="bell" className="size-8 -rotate-12 text-primary" /><AnimatedIcon name="heart" className="size-8" /><AnimatedIcon name="send" className="size-8 -translate-y-1 text-success" /></span>),
  "crumpled-foil": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><path d="M0 0L40 0L28 26L0 18z" className="fill-accent" opacity="1" /><path d="M40 0L76 0L62 22L28 26z" className="fill-primary" opacity="0.85" /><path d="M76 0L112 0L112 24L62 22z" className="fill-(--color-sky)" opacity="1" /><path d="M0 18L28 26L22 56L0 56z" className="fill-success" opacity="1" /><path d="M28 26L62 22L58 56L22 56z" className="fill-accent" opacity="0.6" /><path d="M62 22L112 24L92 56L58 56z" className="fill-primary" opacity="1" /><path d="M112 24L112 56L92 56z" className="fill-accent" opacity="1" /><path d="M40 0L28 26L62 22L76 0M28 26L22 56M62 22L58 56M62 22L112 24L92 56" fill="none" stroke="#fff" strokeWidth="1.2" opacity=".7" /></svg>),
  "marbling": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect x="0" y="0" width="112" height="56" className="fill-accent" /><path d="M0 12Q20 -4 44 14T112 8V30Q80 44 56 28T0 34z" className="fill-primary" /><path d="M0 34Q30 22 56 36T112 30V44Q84 58 52 46T0 50z" className="fill-(--color-sky)" /><path d="M0 12Q20 -4 44 14T112 8M0 34Q30 22 56 36T112 30M0 50Q20 38 52 46T112 44" fill="none" className="stroke-surface" strokeWidth="2.4" /></svg>),
  "misprint": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect x="0" y="0" width="112" height="56" className="fill-surface" /><g className="fill-primary" opacity=".85"><circle cx="4" cy="4" r="2.6" /><circle cx="4" cy="13" r="1.9" /><circle cx="4" cy="22" r="1.1" /><circle cx="4" cy="31" r="3.4" /><circle cx="4" cy="40" r="2.6" /><circle cx="4" cy="49" r="1.9" /><circle cx="13" cy="4" r="3.9" /><circle cx="13" cy="13" r="3.2" /><circle cx="13" cy="22" r="2.5" /><circle cx="13" cy="31" r="1.7" /><circle cx="13" cy="40" r="3.9" /><circle cx="13" cy="49" r="3.2" /><circle cx="22" cy="4" r="2.3" /><circle cx="22" cy="13" r="1.5" /><circle cx="22" cy="22" r="3.8" /><circle cx="22" cy="31" r="3.0" /><circle cx="22" cy="40" r="2.3" /><circle cx="22" cy="49" r="1.5" /><circle cx="31" cy="4" r="3.6" /><circle cx="31" cy="13" r="2.9" /><circle cx="31" cy="22" r="2.2" /><circle cx="31" cy="31" r="1.4" /><circle cx="31" cy="40" r="3.6" /><circle cx="31" cy="49" r="2.9" /><circle cx="40" cy="4" r="2.0" /><circle cx="40" cy="13" r="1.2" /><circle cx="40" cy="22" r="3.5" /><circle cx="40" cy="31" r="2.8" /><circle cx="40" cy="40" r="2.0" /><circle cx="40" cy="49" r="1.2" /><circle cx="49" cy="4" r="3.4" /><circle cx="49" cy="13" r="2.6" /><circle cx="49" cy="22" r="1.9" /><circle cx="49" cy="31" r="1.1" /><circle cx="49" cy="40" r="3.4" /><circle cx="49" cy="49" r="2.6" /><circle cx="58" cy="4" r="1.7" /><circle cx="58" cy="13" r="3.9" /><circle cx="58" cy="22" r="3.2" /><circle cx="58" cy="31" r="2.5" /><circle cx="58" cy="40" r="1.7" /><circle cx="58" cy="49" r="3.9" /><circle cx="67" cy="4" r="3.0" /><circle cx="67" cy="13" r="2.3" /><circle cx="67" cy="22" r="1.5" /><circle cx="67" cy="31" r="3.8" /><circle cx="67" cy="40" r="3.0" /><circle cx="67" cy="49" r="2.3" /><circle cx="76" cy="4" r="1.4" /><circle cx="76" cy="13" r="3.6" /><circle cx="76" cy="22" r="2.9" /><circle cx="76" cy="31" r="2.2" /><circle cx="76" cy="40" r="1.4" /><circle cx="76" cy="49" r="3.6" /><circle cx="85" cy="4" r="2.8" /><circle cx="85" cy="13" r="2.0" /><circle cx="85" cy="22" r="1.2" /><circle cx="85" cy="31" r="3.5" /><circle cx="85" cy="40" r="2.8" /><circle cx="85" cy="49" r="2.0" /><circle cx="94" cy="4" r="1.1" /><circle cx="94" cy="13" r="3.4" /><circle cx="94" cy="22" r="2.6" /><circle cx="94" cy="31" r="1.9" /><circle cx="94" cy="40" r="1.1" /><circle cx="94" cy="49" r="3.4" /><circle cx="103" cy="4" r="2.5" /><circle cx="103" cy="13" r="1.7" /><circle cx="103" cy="22" r="3.9" /><circle cx="103" cy="31" r="3.2" /><circle cx="103" cy="40" r="2.5" /><circle cx="103" cy="49" r="1.7" /></g><g className="fill-accent" opacity=".85"><circle cx="7" cy="6" r="2.6" /><circle cx="7" cy="15" r="1.9" /><circle cx="7" cy="24" r="1.1" /><circle cx="7" cy="33" r="3.4" /><circle cx="7" cy="42" r="2.6" /><circle cx="7" cy="51" r="1.9" /><circle cx="16" cy="6" r="3.9" /><circle cx="16" cy="15" r="3.2" /><circle cx="16" cy="24" r="2.5" /><circle cx="16" cy="33" r="1.7" /><circle cx="16" cy="42" r="3.9" /><circle cx="16" cy="51" r="3.2" /><circle cx="25" cy="6" r="2.3" /><circle cx="25" cy="15" r="1.5" /><circle cx="25" cy="24" r="3.8" /><circle cx="25" cy="33" r="3.0" /><circle cx="25" cy="42" r="2.3" /><circle cx="25" cy="51" r="1.5" /><circle cx="34" cy="6" r="3.6" /><circle cx="34" cy="15" r="2.9" /><circle cx="34" cy="24" r="2.2" /><circle cx="34" cy="33" r="1.4" /><circle cx="34" cy="42" r="3.6" /><circle cx="34" cy="51" r="2.9" /><circle cx="43" cy="6" r="2.0" /><circle cx="43" cy="15" r="1.2" /><circle cx="43" cy="24" r="3.5" /><circle cx="43" cy="33" r="2.8" /><circle cx="43" cy="42" r="2.0" /><circle cx="43" cy="51" r="1.2" /><circle cx="52" cy="6" r="3.4" /><circle cx="52" cy="15" r="2.6" /><circle cx="52" cy="24" r="1.9" /><circle cx="52" cy="33" r="1.1" /><circle cx="52" cy="42" r="3.4" /><circle cx="52" cy="51" r="2.6" /><circle cx="61" cy="6" r="1.7" /><circle cx="61" cy="15" r="3.9" /><circle cx="61" cy="24" r="3.2" /><circle cx="61" cy="33" r="2.5" /><circle cx="61" cy="42" r="1.7" /><circle cx="61" cy="51" r="3.9" /><circle cx="70" cy="6" r="3.0" /><circle cx="70" cy="15" r="2.3" /><circle cx="70" cy="24" r="1.5" /><circle cx="70" cy="33" r="3.8" /><circle cx="70" cy="42" r="3.0" /><circle cx="70" cy="51" r="2.3" /><circle cx="79" cy="6" r="1.4" /><circle cx="79" cy="15" r="3.6" /><circle cx="79" cy="24" r="2.9" /><circle cx="79" cy="33" r="2.2" /><circle cx="79" cy="42" r="1.4" /><circle cx="79" cy="51" r="3.6" /><circle cx="88" cy="6" r="2.8" /><circle cx="88" cy="15" r="2.0" /><circle cx="88" cy="24" r="1.2" /><circle cx="88" cy="33" r="3.5" /><circle cx="88" cy="42" r="2.8" /><circle cx="88" cy="51" r="2.0" /><circle cx="97" cy="6" r="1.1" /><circle cx="97" cy="15" r="3.4" /><circle cx="97" cy="24" r="2.6" /><circle cx="97" cy="33" r="1.9" /><circle cx="97" cy="42" r="1.1" /><circle cx="97" cy="51" r="3.4" /><circle cx="106" cy="6" r="2.5" /><circle cx="106" cy="15" r="1.7" /><circle cx="106" cy="24" r="3.9" /><circle cx="106" cy="33" r="3.2" /><circle cx="106" cy="42" r="2.5" /><circle cx="106" cy="51" r="1.7" /></g><g className="fill-(--color-sky)" opacity=".85"><circle cx="1" cy="8" r="2.6" /><circle cx="1" cy="17" r="1.9" /><circle cx="1" cy="26" r="1.1" /><circle cx="1" cy="35" r="3.4" /><circle cx="1" cy="44" r="2.6" /><circle cx="1" cy="53" r="1.9" /><circle cx="10" cy="8" r="3.9" /><circle cx="10" cy="17" r="3.2" /><circle cx="10" cy="26" r="2.5" /><circle cx="10" cy="35" r="1.7" /><circle cx="10" cy="44" r="3.9" /><circle cx="10" cy="53" r="3.2" /><circle cx="19" cy="8" r="2.3" /><circle cx="19" cy="17" r="1.5" /><circle cx="19" cy="26" r="3.8" /><circle cx="19" cy="35" r="3.0" /><circle cx="19" cy="44" r="2.3" /><circle cx="19" cy="53" r="1.5" /><circle cx="28" cy="8" r="3.6" /><circle cx="28" cy="17" r="2.9" /><circle cx="28" cy="26" r="2.2" /><circle cx="28" cy="35" r="1.4" /><circle cx="28" cy="44" r="3.6" /><circle cx="28" cy="53" r="2.9" /><circle cx="37" cy="8" r="2.0" /><circle cx="37" cy="17" r="1.2" /><circle cx="37" cy="26" r="3.5" /><circle cx="37" cy="35" r="2.8" /><circle cx="37" cy="44" r="2.0" /><circle cx="37" cy="53" r="1.2" /><circle cx="46" cy="8" r="3.4" /><circle cx="46" cy="17" r="2.6" /><circle cx="46" cy="26" r="1.9" /><circle cx="46" cy="35" r="1.1" /><circle cx="46" cy="44" r="3.4" /><circle cx="46" cy="53" r="2.6" /><circle cx="55" cy="8" r="1.7" /><circle cx="55" cy="17" r="3.9" /><circle cx="55" cy="26" r="3.2" /><circle cx="55" cy="35" r="2.5" /><circle cx="55" cy="44" r="1.7" /><circle cx="55" cy="53" r="3.9" /><circle cx="64" cy="8" r="3.0" /><circle cx="64" cy="17" r="2.3" /><circle cx="64" cy="26" r="1.5" /><circle cx="64" cy="35" r="3.8" /><circle cx="64" cy="44" r="3.0" /><circle cx="64" cy="53" r="2.3" /><circle cx="73" cy="8" r="1.4" /><circle cx="73" cy="17" r="3.6" /><circle cx="73" cy="26" r="2.9" /><circle cx="73" cy="35" r="2.2" /><circle cx="73" cy="44" r="1.4" /><circle cx="73" cy="53" r="3.6" /><circle cx="82" cy="8" r="2.8" /><circle cx="82" cy="17" r="2.0" /><circle cx="82" cy="26" r="1.2" /><circle cx="82" cy="35" r="3.5" /><circle cx="82" cy="44" r="2.8" /><circle cx="82" cy="53" r="2.0" /><circle cx="91" cy="8" r="1.1" /><circle cx="91" cy="17" r="3.4" /><circle cx="91" cy="26" r="2.6" /><circle cx="91" cy="35" r="1.9" /><circle cx="91" cy="44" r="1.1" /><circle cx="91" cy="53" r="3.4" /><circle cx="100" cy="8" r="2.5" /><circle cx="100" cy="17" r="1.7" /><circle cx="100" cy="26" r="3.9" /><circle cx="100" cy="35" r="3.2" /><circle cx="100" cy="44" r="2.5" /><circle cx="100" cy="53" r="1.7" /></g></svg>),
  "satin-stitch": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect x="0" y="0" width="112" height="56" className="fill-primary" /><path d="M0 0L52 0L38 56L0 56z" className="fill-accent" opacity="1" /><path d="M78 0L112 0L112 40L66 30z" className="fill-success" opacity="1" /><g stroke="#fff" strokeWidth="1.2" opacity=".45" strokeDasharray="14 2" transform="rotate(-24 56 28) scale(1.5) translate(-18 -10)"><path d="M0 2H112" /><path d="M0 6H112" /><path d="M0 10H112" /><path d="M0 14H112" /><path d="M0 18H112" /><path d="M0 22H112" /><path d="M0 26H112" /><path d="M0 30H112" /><path d="M0 34H112" /><path d="M0 38H112" /><path d="M0 42H112" /><path d="M0 46H112" /><path d="M0 50H112" /><path d="M0 54H112" /></g></svg>),
  "glitter": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect x="0" y="0" width="112" height="56" className="fill-primary" /><rect x="0" y="0" width="6" height="6" transform="rotate(-5 3 3)" className="fill-accent" opacity="0.4" /><rect x="0" y="7" width="6" height="6" transform="rotate(5 3 10)" className="fill-success" opacity="0.4" /><rect x="0" y="14" width="6" height="6" transform="rotate(-15 3 17)" className="fill-primary" opacity="0.4" /><rect x="0" y="21" width="6" height="6" transform="rotate(5 3 24)" className="fill-(--color-sky)" opacity="0.7" /><rect x="0" y="28" width="6" height="6" transform="rotate(-17 3 31)" className="fill-accent" opacity="1" /><rect x="0" y="35" width="6" height="6" transform="rotate(14 3 38)" className="fill-accent" opacity="0.7" /><rect x="0" y="42" width="6" height="6" transform="rotate(-9 3 45)" className="fill-primary" opacity="0.7" /><rect x="0" y="49" width="6" height="6" transform="rotate(-7 3 52)" className="fill-primary" opacity="1" /><rect x="7" y="0" width="6" height="6" transform="rotate(-4 10 3)" className="fill-accent" opacity="0.4" /><rect x="7" y="7" width="6" height="6" transform="rotate(-10 10 10)" className="fill-accent" opacity="0.7" /><rect x="7" y="14" width="6" height="6" transform="rotate(20 10 17)" className="fill-[#fff]" opacity="0.7" /><rect x="7" y="21" width="6" height="6" transform="rotate(-15 10 24)" className="fill-(--color-sky)" opacity="0.7" /><rect x="7" y="28" width="6" height="6" transform="rotate(4 10 31)" className="fill-(--color-sky)" opacity="0.4" /><rect x="7" y="35" width="6" height="6" transform="rotate(-9 10 38)" className="fill-accent" opacity="0.7" /><rect x="7" y="42" width="6" height="6" transform="rotate(-3 10 45)" className="fill-primary" opacity="1" /><rect x="7" y="49" width="6" height="6" transform="rotate(-1 10 52)" className="fill-primary" opacity="0.7" /><rect x="14" y="0" width="6" height="6" transform="rotate(16 17 3)" className="fill-[#fff]" opacity="0.7" /><rect x="14" y="7" width="6" height="6" transform="rotate(12 17 10)" className="fill-accent" opacity="0.7" /><rect x="14" y="14" width="6" height="6" transform="rotate(7 17 17)" className="fill-(--color-sky)" opacity="0.7" /><rect x="14" y="21" width="6" height="6" transform="rotate(7 17 24)" className="fill-success" opacity="0.4" /><rect x="14" y="28" width="6" height="6" transform="rotate(-6 17 31)" className="fill-accent" opacity="0.7" /><rect x="14" y="35" width="6" height="6" transform="rotate(-18 17 38)" className="fill-primary" opacity="0.4" /><rect x="14" y="42" width="6" height="6" transform="rotate(9 17 45)" className="fill-[#fff]" opacity="0.7" /><rect x="14" y="49" width="6" height="6" transform="rotate(13 17 52)" className="fill-(--color-sky)" opacity="1" /><rect x="21" y="0" width="6" height="6" transform="rotate(10 24 3)" className="fill-[#fff]" opacity="0.7" /><rect x="21" y="7" width="6" height="6" transform="rotate(-11 24 10)" className="fill-[#fff]" opacity="0.4" /><rect x="21" y="14" width="6" height="6" transform="rotate(-16 24 17)" className="fill-success" opacity="0.4" /><rect x="21" y="21" width="6" height="6" transform="rotate(20 24 24)" className="fill-[#fff]" opacity="0.7" /><rect x="21" y="28" width="6" height="6" transform="rotate(-3 24 31)" className="fill-accent" opacity="0.7" /><rect x="21" y="35" width="6" height="6" transform="rotate(7 24 38)" className="fill-[#fff]" opacity="1" /><rect x="21" y="42" width="6" height="6" transform="rotate(0 24 45)" className="fill-[#fff]" opacity="1" /><rect x="21" y="49" width="6" height="6" transform="rotate(-8 24 52)" className="fill-accent" opacity="0.4" /><rect x="28" y="0" width="6" height="6" transform="rotate(-17 31 3)" className="fill-[#fff]" opacity="0.4" /><rect x="28" y="7" width="6" height="6" transform="rotate(-3 31 10)" className="fill-(--color-sky)" opacity="1" /><rect x="28" y="14" width="6" height="6" transform="rotate(-5 31 17)" className="fill-primary" opacity="0.7" /><rect x="28" y="21" width="6" height="6" transform="rotate(-9 31 24)" className="fill-accent" opacity="0.7" /><rect x="28" y="28" width="6" height="6" transform="rotate(-19 31 31)" className="fill-primary" opacity="0.7" /><rect x="28" y="35" width="6" height="6" transform="rotate(-15 31 38)" className="fill-accent" opacity="1" /><rect x="28" y="42" width="6" height="6" transform="rotate(0 31 45)" className="fill-primary" opacity="0.7" /><rect x="28" y="49" width="6" height="6" transform="rotate(-2 31 52)" className="fill-accent" opacity="0.4" /><rect x="35" y="0" width="6" height="6" transform="rotate(6 38 3)" className="fill-(--color-sky)" opacity="1" /><rect x="35" y="7" width="6" height="6" transform="rotate(-16 38 10)" className="fill-accent" opacity="1" /><rect x="35" y="14" width="6" height="6" transform="rotate(-8 38 17)" className="fill-success" opacity="0.7" /><rect x="35" y="21" width="6" height="6" transform="rotate(-12 38 24)" className="fill-accent" opacity="0.7" /><rect x="35" y="28" width="6" height="6" transform="rotate(18 38 31)" className="fill-accent" opacity="0.7" /><rect x="35" y="35" width="6" height="6" transform="rotate(16 38 38)" className="fill-primary" opacity="0.7" /><rect x="35" y="42" width="6" height="6" transform="rotate(-18 38 45)" className="fill-success" opacity="0.4" /><rect x="35" y="49" width="6" height="6" transform="rotate(3 38 52)" className="fill-accent" opacity="0.7" /><rect x="42" y="0" width="6" height="6" transform="rotate(16 45 3)" className="fill-primary" opacity="0.7" /><rect x="42" y="7" width="6" height="6" transform="rotate(-7 45 10)" className="fill-success" opacity="0.4" /><rect x="42" y="14" width="6" height="6" transform="rotate(-13 45 17)" className="fill-primary" opacity="0.4" /><rect x="42" y="21" width="6" height="6" transform="rotate(-17 45 24)" className="fill-[#fff]" opacity="0.4" /><rect x="42" y="28" width="6" height="6" transform="rotate(18 45 31)" className="fill-[#fff]" opacity="0.4" /><rect x="42" y="35" width="6" height="6" transform="rotate(18 45 38)" className="fill-primary" opacity="1" /><rect x="42" y="42" width="6" height="6" transform="rotate(11 45 45)" className="fill-(--color-sky)" opacity="0.4" /><rect x="42" y="49" width="6" height="6" transform="rotate(0 45 52)" className="fill-primary" opacity="0.4" /><rect x="49" y="0" width="6" height="6" transform="rotate(13 52 3)" className="fill-accent" opacity="0.7" /><rect x="49" y="7" width="6" height="6" transform="rotate(-8 52 10)" className="fill-success" opacity="0.4" /><rect x="49" y="14" width="6" height="6" transform="rotate(-5 52 17)" className="fill-success" opacity="0.7" /><rect x="49" y="21" width="6" height="6" transform="rotate(11 52 24)" className="fill-primary" opacity="0.4" /><rect x="49" y="28" width="6" height="6" transform="rotate(6 52 31)" className="fill-success" opacity="0.4" /><rect x="49" y="35" width="6" height="6" transform="rotate(7 52 38)" className="fill-accent" opacity="0.7" /><rect x="49" y="42" width="6" height="6" transform="rotate(-8 52 45)" className="fill-primary" opacity="0.4" /><rect x="49" y="49" width="6" height="6" transform="rotate(-4 52 52)" className="fill-accent" opacity="0.4" /><rect x="56" y="0" width="6" height="6" transform="rotate(13 59 3)" className="fill-accent" opacity="0.4" /><rect x="56" y="7" width="6" height="6" transform="rotate(6 59 10)" className="fill-accent" opacity="0.4" /><rect x="56" y="14" width="6" height="6" transform="rotate(0 59 17)" className="fill-primary" opacity="0.7" /><rect x="56" y="21" width="6" height="6" transform="rotate(16 59 24)" className="fill-primary" opacity="1" /><rect x="56" y="28" width="6" height="6" transform="rotate(5 59 31)" className="fill-[#fff]" opacity="1" /><rect x="56" y="35" width="6" height="6" transform="rotate(-18 59 38)" className="fill-success" opacity="0.7" /><rect x="56" y="42" width="6" height="6" transform="rotate(-15 59 45)" className="fill-success" opacity="0.4" /><rect x="56" y="49" width="6" height="6" transform="rotate(16 59 52)" className="fill-accent" opacity="0.7" /><rect x="63" y="0" width="6" height="6" transform="rotate(-2 66 3)" className="fill-[#fff]" opacity="0.7" /><rect x="63" y="7" width="6" height="6" transform="rotate(0 66 10)" className="fill-success" opacity="1" /><rect x="63" y="14" width="6" height="6" transform="rotate(-7 66 17)" className="fill-[#fff]" opacity="1" /><rect x="63" y="21" width="6" height="6" transform="rotate(-3 66 24)" className="fill-accent" opacity="0.7" /><rect x="63" y="28" width="6" height="6" transform="rotate(11 66 31)" className="fill-primary" opacity="0.7" /><rect x="63" y="35" width="6" height="6" transform="rotate(20 66 38)" className="fill-[#fff]" opacity="0.4" /><rect x="63" y="42" width="6" height="6" transform="rotate(-18 66 45)" className="fill-success" opacity="1" /><rect x="63" y="49" width="6" height="6" transform="rotate(-12 66 52)" className="fill-accent" opacity="1" /><rect x="70" y="0" width="6" height="6" transform="rotate(-17 73 3)" className="fill-accent" opacity="1" /><rect x="70" y="7" width="6" height="6" transform="rotate(20 73 10)" className="fill-success" opacity="1" /><rect x="70" y="14" width="6" height="6" transform="rotate(10 73 17)" className="fill-[#fff]" opacity="0.7" /><rect x="70" y="21" width="6" height="6" transform="rotate(4 73 24)" className="fill-accent" opacity="0.4" /><rect x="70" y="28" width="6" height="6" transform="rotate(-7 73 31)" className="fill-accent" opacity="0.4" /><rect x="70" y="35" width="6" height="6" transform="rotate(19 73 38)" className="fill-accent" opacity="0.4" /><rect x="70" y="42" width="6" height="6" transform="rotate(5 73 45)" className="fill-success" opacity="0.4" /><rect x="70" y="49" width="6" height="6" transform="rotate(15 73 52)" className="fill-primary" opacity="0.4" /><rect x="77" y="0" width="6" height="6" transform="rotate(-10 80 3)" className="fill-[#fff]" opacity="1" /><rect x="77" y="7" width="6" height="6" transform="rotate(1 80 10)" className="fill-(--color-sky)" opacity="0.7" /><rect x="77" y="14" width="6" height="6" transform="rotate(13 80 17)" className="fill-success" opacity="0.4" /><rect x="77" y="21" width="6" height="6" transform="rotate(-15 80 24)" className="fill-primary" opacity="1" /><rect x="77" y="28" width="6" height="6" transform="rotate(18 80 31)" className="fill-primary" opacity="0.7" /><rect x="77" y="35" width="6" height="6" transform="rotate(15 80 38)" className="fill-accent" opacity="1" /><rect x="77" y="42" width="6" height="6" transform="rotate(-12 80 45)" className="fill-primary" opacity="0.7" /><rect x="77" y="49" width="6" height="6" transform="rotate(-15 80 52)" className="fill-(--color-sky)" opacity="0.4" /><rect x="84" y="0" width="6" height="6" transform="rotate(-1 87 3)" className="fill-accent" opacity="0.4" /><rect x="84" y="7" width="6" height="6" transform="rotate(-15 87 10)" className="fill-(--color-sky)" opacity="0.7" /><rect x="84" y="14" width="6" height="6" transform="rotate(4 87 17)" className="fill-accent" opacity="0.7" /><rect x="84" y="21" width="6" height="6" transform="rotate(4 87 24)" className="fill-accent" opacity="0.7" /><rect x="84" y="28" width="6" height="6" transform="rotate(5 87 31)" className="fill-primary" opacity="0.4" /><rect x="84" y="35" width="6" height="6" transform="rotate(-13 87 38)" className="fill-(--color-sky)" opacity="0.7" /><rect x="84" y="42" width="6" height="6" transform="rotate(12 87 45)" className="fill-success" opacity="0.7" /><rect x="84" y="49" width="6" height="6" transform="rotate(8 87 52)" className="fill-primary" opacity="1" /><rect x="91" y="0" width="6" height="6" transform="rotate(-8 94 3)" className="fill-[#fff]" opacity="0.7" /><rect x="91" y="7" width="6" height="6" transform="rotate(10 94 10)" className="fill-success" opacity="0.4" /><rect x="91" y="14" width="6" height="6" transform="rotate(15 94 17)" className="fill-accent" opacity="0.7" /><rect x="91" y="21" width="6" height="6" transform="rotate(-10 94 24)" className="fill-accent" opacity="1" /><rect x="91" y="28" width="6" height="6" transform="rotate(-11 94 31)" className="fill-accent" opacity="0.7" /><rect x="91" y="35" width="6" height="6" transform="rotate(1 94 38)" className="fill-accent" opacity="1" /><rect x="91" y="42" width="6" height="6" transform="rotate(-20 94 45)" className="fill-[#fff]" opacity="0.4" /><rect x="91" y="49" width="6" height="6" transform="rotate(-20 94 52)" className="fill-[#fff]" opacity="0.7" /><rect x="98" y="0" width="6" height="6" transform="rotate(-13 101 3)" className="fill-(--color-sky)" opacity="0.4" /><rect x="98" y="7" width="6" height="6" transform="rotate(11 101 10)" className="fill-[#fff]" opacity="1" /><rect x="98" y="14" width="6" height="6" transform="rotate(10 101 17)" className="fill-(--color-sky)" opacity="0.4" /><rect x="98" y="21" width="6" height="6" transform="rotate(13 101 24)" className="fill-accent" opacity="0.7" /><rect x="98" y="28" width="6" height="6" transform="rotate(-2 101 31)" className="fill-accent" opacity="0.4" /><rect x="98" y="35" width="6" height="6" transform="rotate(-9 101 38)" className="fill-[#fff]" opacity="0.4" /><rect x="98" y="42" width="6" height="6" transform="rotate(-17 101 45)" className="fill-(--color-sky)" opacity="0.7" /><rect x="98" y="49" width="6" height="6" transform="rotate(14 101 52)" className="fill-success" opacity="1" /><rect x="105" y="0" width="6" height="6" transform="rotate(-1 108 3)" className="fill-(--color-sky)" opacity="0.7" /><rect x="105" y="7" width="6" height="6" transform="rotate(19 108 10)" className="fill-(--color-sky)" opacity="0.7" /><rect x="105" y="14" width="6" height="6" transform="rotate(5 108 17)" className="fill-accent" opacity="0.7" /><rect x="105" y="21" width="6" height="6" transform="rotate(18 108 24)" className="fill-accent" opacity="1" /><rect x="105" y="28" width="6" height="6" transform="rotate(1 108 31)" className="fill-accent" opacity="0.7" /><rect x="105" y="35" width="6" height="6" transform="rotate(-15 108 38)" className="fill-(--color-sky)" opacity="0.4" /><rect x="105" y="42" width="6" height="6" transform="rotate(19 108 45)" className="fill-accent" opacity="0.7" /><rect x="105" y="49" width="6" height="6" transform="rotate(3 108 52)" className="fill-accent" opacity="1" /></svg>),
  "lenticular": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect x="0" y="0" width="112" height="56" className="fill-accent" /><circle cx="56" cy="28" r="17" className="fill-primary" /><rect x="60" y="0" width="4" height="56" className="fill-success" opacity=".8" /><rect x="68" y="0" width="4" height="56" className="fill-success" opacity=".8" /><rect x="76" y="0" width="4" height="56" className="fill-success" opacity=".8" /><rect x="84" y="0" width="4" height="56" className="fill-success" opacity=".8" /><rect x="92" y="0" width="4" height="56" className="fill-success" opacity=".8" /><rect x="100" y="0" width="4" height="56" className="fill-success" opacity=".8" /><rect x="108" y="0" width="4" height="56" className="fill-success" opacity=".8" /><rect x="4" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="12" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="20" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="28" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="36" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="44" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="52" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="60" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="68" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="76" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="84" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="92" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="100" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /><rect x="108" y="0" width="1.2" height="56" className="fill-[#fff]" opacity=".5" /></svg>),
  "terrazzo": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect x="0" y="0" width="112" height="56" className="fill-surface" /><path d="M8 6L24 3L28 16L14 20z" className="fill-primary" opacity="1" /><path d="M38 8L50 12L46 26L34 22z" className="fill-accent" opacity="1" /><path d="M62 2L78 6L74 18L60 14z" className="fill-success" opacity="1" /><path d="M90 8L106 12L100 26L86 20z" className="fill-(--color-sky)" opacity="1" /><path d="M4 32L18 28L24 42L10 50z" className="fill-(--color-sky)" opacity="1" /><path d="M34 36L50 32L54 48L38 52z" className="fill-success" opacity="1" /><path d="M64 26L78 24L82 38L68 42z" className="fill-primary" opacity="1" /><path d="M90 34L106 32L108 48L92 50z" className="fill-accent" opacity="1" /></svg>),
  "ink-pull": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect x="0" y="0" width="112" height="56" className="fill-surface" /><rect x="0" y="3" width="96" height="14" className="fill-primary" /><rect x="0" y="21" width="58" height="14" className="fill-accent" /><rect x="0" y="39" width="80" height="14" className="fill-(--color-sky)" /><g className="fill-surface" opacity=".8"><rect x="60" y="6" width="36" height="1.4" /><rect x="70" y="11" width="26" height="1.4" /><rect x="36" y="25" width="22" height="1.4" /><rect x="30" y="30" width="28" height="1.4" /><rect x="50" y="42" width="30" height="1.4" /><rect x="44" y="48" width="36" height="1.4" /></g></svg>),
  "shader": (<span className="rounded-[10px] border-2 border-line bg-surface px-3 py-2 font-mono text-[11px] font-bold leading-[1.5]"><span className="text-primary">vec3</span> paint(px) {"{"}<br />&nbsp;&nbsp;yay();<br />{"}"}</span>),
  "gradient-wash": (<span className="block h-14 w-28 rounded-[10px] border-2 border-line bg-[linear-gradient(110deg_in_oklab,var(--yay-color-primary),var(--yay-color-accent),var(--yay-color-success),var(--color-sky))]" />),
  "paint-blobs": (<span className="relative block h-14 w-28 overflow-hidden rounded-[10px] border-2 border-line bg-surface"><span className="absolute inset-0 blur-[10px]"><span className="absolute -start-2 -top-2 size-12 rounded-full bg-primary" /><span className="absolute start-10 top-4 size-12 rounded-full bg-accent" /><span className="absolute -end-1 -top-3 size-11 rounded-full bg-success" /></span></span>),
  "starfield": (<svg viewBox="0 0 112 56" className="h-14 w-28 text-fg/80" fill="none" stroke="currentColor" strokeWidth="1.4"><g fill="currentColor" stroke="none"><circle cx="2" cy="2" r="1.0" /><circle cx="39" cy="25" r="1.6" /><circle cx="76" cy="48" r="2.2" /><circle cx="5" cy="19" r="1.0" /><circle cx="42" cy="42" r="1.6" /><circle cx="79" cy="13" r="2.2" /><circle cx="8" cy="36" r="1.0" /><circle cx="45" cy="7" r="1.6" /><circle cx="82" cy="30" r="2.2" /><circle cx="11" cy="53" r="1.0" /><circle cx="48" cy="24" r="1.6" /><circle cx="85" cy="47" r="2.2" /><circle cx="14" cy="18" r="1.0" /><circle cx="51" cy="41" r="1.6" /><circle cx="88" cy="12" r="2.2" /><circle cx="17" cy="35" r="1.0" /><circle cx="54" cy="6" r="1.6" /><circle cx="91" cy="29" r="2.2" /><circle cx="20" cy="52" r="1.0" /><circle cx="57" cy="23" r="1.6" /><circle cx="94" cy="46" r="2.2" /><circle cx="23" cy="17" r="1.0" /><circle cx="60" cy="40" r="1.6" /><circle cx="97" cy="11" r="2.2" /><circle cx="26" cy="34" r="1.0" /><circle cx="63" cy="5" r="1.6" /></g></svg>),
  "topography": (<svg viewBox="0 0 112 56" className="h-14 w-28 text-fg/50" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M4 40Q20 4 52 10T108 30" /><path d="M10 48Q26 14 54 18T106 42" /><path d="M24 50Q34 22 56 26T96 50" /><path d="M38 50Q46 32 60 34T82 50" className="stroke-primary" strokeWidth="2" /><path d="M0 26Q14 -2 50 2T112 16" /></svg>),
  "glyph-field": (<span className="grid grid-cols-9 gap-x-1.5 font-mono text-[11px] font-bold leading-[1.15]">{[..."YA★0✦Y4+A9●YA1×7★Y✦2A0+Y5★3"].map((c, i) => <span key={i} style={{ opacity: Math.max(0.08, 1 - Math.hypot((i % 9) - 5, (Math.floor(i / 9) - 1) * 1.6) / 4.2) }}>{c}</span>)}</span>),
  "hex-grid": (<svg viewBox="0 0 112 56" className="h-14 w-28 text-fg/30" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M12.7 16.0L4.0 21.0L-4.7 16.0L-4.7 6.0L4.0 1.0L12.7 6.0z" /><path d="M31.7 16.0L23.0 21.0L14.3 16.0L14.3 6.0L23.0 1.0L31.7 6.0z" /><path d="M50.7 16.0L42.0 21.0L33.3 16.0L33.3 6.0L42.0 1.0L50.7 6.0z" /><path d="M69.7 16.0L61.0 21.0L52.3 16.0L52.3 6.0L61.0 1.0L69.7 6.0z" className="fill-success" /><path d="M88.7 16.0L80.0 21.0L71.3 16.0L71.3 6.0L80.0 1.0L88.7 6.0z" /><path d="M107.7 16.0L99.0 21.0L90.3 16.0L90.3 6.0L99.0 1.0L107.7 6.0z" /><path d="M22.2 32.5L13.5 37.5L4.8 32.5L4.8 22.5L13.5 17.5L22.2 22.5z" /><path d="M41.2 32.5L32.5 37.5L23.8 32.5L23.8 22.5L32.5 17.5L41.2 22.5z" /><path d="M60.2 32.5L51.5 37.5L42.8 32.5L42.8 22.5L51.5 17.5L60.2 22.5z" className="fill-primary" /><path d="M79.2 32.5L70.5 37.5L61.8 32.5L61.8 22.5L70.5 17.5L79.2 22.5z" className="fill-accent" /><path d="M98.2 32.5L89.5 37.5L80.8 32.5L80.8 22.5L89.5 17.5L98.2 22.5z" /><path d="M117.2 32.5L108.5 37.5L99.8 32.5L99.8 22.5L108.5 17.5L117.2 22.5z" /><path d="M12.7 49.0L4.0 54.0L-4.7 49.0L-4.7 39.0L4.0 34.0L12.7 39.0z" /><path d="M31.7 49.0L23.0 54.0L14.3 49.0L14.3 39.0L23.0 34.0L31.7 39.0z" /><path d="M50.7 49.0L42.0 54.0L33.3 49.0L33.3 39.0L42.0 34.0L50.7 39.0z" /><path d="M69.7 49.0L61.0 54.0L52.3 49.0L52.3 39.0L61.0 34.0L69.7 39.0z" /><path d="M88.7 49.0L80.0 54.0L71.3 49.0L71.3 39.0L80.0 34.0L88.7 39.0z" /><path d="M107.7 49.0L99.0 54.0L90.3 49.0L90.3 39.0L99.0 34.0L107.7 39.0z" /></svg>),
  "fireworks": (<svg viewBox="0 0 112 56" className="h-14 w-28 [stroke-linecap:round] [stroke-width:2.4]" fill="none" stroke="currentColor" strokeWidth="1.4"><g className="stroke-primary"><path d="M38.1 26.0L48.0 26.0" /><path d="M36.6 30.8L44.6 36.6" /><path d="M32.5 33.7L35.6 43.1" /><path d="M27.5 33.7L24.4 43.1" /><path d="M23.4 30.8L15.4 36.6" /><path d="M21.9 26.0L12.0 26.0" /><path d="M23.4 21.2L15.4 15.4" /><path d="M27.5 18.3L24.4 8.9" /><path d="M32.5 18.3L35.6 8.9" /><path d="M36.6 21.2L44.6 15.4" /></g><g className="stroke-accent"><path d="M78.3 18.0L86.0 18.0" /><path d="M77.1 21.7L83.3 26.2" /><path d="M73.9 24.0L76.3 31.3" /><path d="M70.1 24.0L67.7 31.3" /><path d="M66.9 21.7L60.7 26.2" /><path d="M65.7 18.0L58.0 18.0" /><path d="M66.9 14.3L60.7 9.8" /><path d="M70.1 12.0L67.7 4.7" /><path d="M73.9 12.0L76.3 4.7" /><path d="M77.1 14.3L83.3 9.8" /></g><g className="stroke-success"><path d="M97.0 40.0L103.0 40.0" /><path d="M96.0 42.9L100.9 46.5" /><path d="M93.5 44.7L95.4 50.5" /><path d="M90.5 44.7L88.6 50.5" /><path d="M88.0 42.9L83.1 46.5" /><path d="M87.0 40.0L81.0 40.0" /><path d="M88.0 37.1L83.1 33.5" /><path d="M90.5 35.3L88.6 29.5" /><path d="M93.5 35.3L95.4 29.5" /><path d="M96.0 37.1L100.9 33.5" /></g></svg>),
  "rainfall": (<svg viewBox="0 0 112 56" className="h-14 w-28 text-fg/45" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M0 0l-2 8" /><path d="M74 2l-2 8" /><path d="M111 25l-2 8" /><path d="M36 4l-2 8" /><path d="M110 6l-2 8" /><path d="M72 8l-2 8" /><path d="M109 31l-2 8" /><path d="M34 10l-2 8" /><path d="M108 12l-2 8" /><path d="M33 35l-2 8" /><path d="M70 14l-2 8" /><path d="M107 37l-2 8" /><ellipse cx="18" cy="51" rx="9" ry="3" /><ellipse cx="96" cy="50" rx="7" ry="2.4" /><path d="M36 32A20 20 0 0 1 76 32Q71 27 66 32Q61 27 56 32Q51 27 46 32Q41 27 36 32z" className="fill-primary" stroke="none" /><path d="M46 32Q47 16 56 12Q65 16 66 32Q61 27 56 32Q51 27 46 32z" className="fill-accent" stroke="none" /></svg>),
  "meadow": (<svg viewBox="0 0 112 56" className="h-14 w-28 text-fg/40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M-2 58Q-1 40 5 27" /><path d="M3 58Q4 33 11 26" /><path d="M8 58Q9 40 13 25" /><path d="M13 58Q14 33 19 24" /><path d="M18 58Q19 40 25 23" /><path d="M23 58Q24 33 31 22" /><path d="M28 58Q29 40 33 21" /><path d="M33 58Q34 33 39 20" /><path d="M38 58Q39 40 45 19" /><path d="M43 58Q44 33 51 18" /><path d="M48 58Q49 40 53 17" /><path d="M53 58Q54 33 59 16" /><path d="M58 58Q59 40 65 15" /><path d="M63 58Q64 33 71 14" /><path d="M68 58Q69 40 73 30" /><path d="M73 58Q74 33 79 29" /><path d="M78 58Q79 40 85 28" /><path d="M83 58Q84 33 91 27" /><path d="M88 58Q89 40 93 26" /><path d="M93 58Q94 33 99 25" /><path d="M98 58Q99 40 105 24" /><path d="M103 58Q104 33 111 23" /><path d="M108 58Q109 40 113 22" /><g className="stroke-primary" strokeWidth="2"><path d="M24 58Q25 34 30 18" /><path d="M58 58Q58 36 64 14" /><path d="M88 58Q88 38 93 22" /></g><g className="fill-accent" stroke="none"><circle cx="30" cy="12" r="3" /><circle cx="35" cy="16" r="3" /><circle cx="33" cy="21" r="3" /><circle cx="27" cy="21" r="3" /><circle cx="25" cy="16" r="3" /><path d="M88 15L90.500 18L93 14L95.500 18L98 15Q98 25 93 25Q88 25 88 15z" /></g><circle cx="30" cy="17" r="2.6" className="fill-primary" stroke="none" /><circle cx="64" cy="12" r="5" className="fill-success" stroke="none" /></svg>),
  "paper-planes": (<svg viewBox="0 0 112 56" className="h-14 w-28 text-fg/40" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 46Q18 54 30 38T44 20" strokeDasharray="4 4" /><path d="M110 8Q96 2 92 18T84 38" strokeDasharray="4 4" /><g transform="translate(50 14) rotate(-32)"><path d="M13 0L-9 -9L-5 0L-9 9z" className="fill-primary" stroke="none" /><path d="M13 0L-9 4L-5 0z" fill="#000" opacity=".28" stroke="none" /></g><g transform="translate(80 44) rotate(130)"><path d="M13 0L-9 -9L-5 0L-9 9z" className="fill-accent" stroke="none" /><path d="M13 0L-9 4L-5 0z" fill="#000" opacity=".28" stroke="none" /></g></svg>),
  "koi-pond": (<svg viewBox="0 0 112 56" className="h-14 w-28 text-fg/35" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="58" cy="27" r="6" /><circle cx="58" cy="27" r="13" opacity=".5" /><g stroke="none"><g transform="translate(28 18) rotate(20)"><path d="M-9 0L-19 -6Q-16 0 -19 6z" className="fill-primary" opacity=".55" /><path d="M2 -4L-3 -11L-6 -3zM2 4L-3 11L-6 3z" className="fill-primary" opacity=".55" /><path d="M13 0Q9 -6 0 -5Q-8 -4 -12 0Q-8 4 0 5Q9 6 13 0z" className="fill-primary" /><ellipse cx="2" cy="0" rx="4" ry="2.6" className="fill-accent" /></g><g transform="translate(88 38) rotate(200)"><path d="M-9 0L-19 -6Q-16 0 -19 6z" className="fill-accent" opacity=".55" /><path d="M2 -4L-3 -11L-6 -3zM2 4L-3 11L-6 3z" className="fill-accent" opacity=".55" /><path d="M13 0Q9 -6 0 -5Q-8 -4 -12 0Q-8 4 0 5Q9 6 13 0z" className="fill-accent" /><ellipse cx="2" cy="0" rx="4" ry="2.6" className="fill-success" /></g><g transform="translate(40 46) rotate(-14)"><path d="M-9 0L-19 -6Q-16 0 -19 6z" className="fill-success" opacity=".55" /><path d="M2 -4L-3 -11L-6 -3zM2 4L-3 11L-6 3z" className="fill-success" opacity=".55" /><path d="M13 0Q9 -6 0 -5Q-8 -4 -12 0Q-8 4 0 5Q9 6 13 0z" className="fill-success" /><ellipse cx="2" cy="0" rx="4" ry="2.6" className="fill-primary" /></g></g></svg>),
  "stained-glass": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><g stroke="#19191d" strokeWidth="2.4" strokeLinejoin="round"><path d="M-2 -2H30L38 20L16 30L-2 22z" className="fill-primary" /><path d="M30 -2H70L62 22L38 20z" className="fill-accent" /><path d="M70 -2H114V16L90 26L62 22z" className="fill-success" /><path d="M-2 22L16 30L22 58H-2z" className="fill-(--color-sky)" /><path d="M16 30L38 20L62 22L56 44L22 58z" className="fill-success" /><path d="M62 22L90 26L84 58H22L56 44z" className="fill-primary" /><path d="M90 26L114 16V58H84z" className="fill-accent" /></g><circle cx="58" cy="26" r="17" fill="#fff" opacity=".28" /></svg>),
  "sequins": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect width="112" height="56" className="fill-fg" /><circle cx="-7" cy="56" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="7" cy="56" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="21" cy="56" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="35" cy="56" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="49" cy="56" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="63" cy="56" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="77" cy="56" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="91" cy="56" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="105" cy="56" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="119" cy="56" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="-14" cy="46" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="0" cy="46" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="14" cy="46" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="28" cy="46" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="42" cy="46" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="56" cy="46" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="70" cy="46" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="84" cy="46" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="98" cy="46" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="112" cy="46" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="-7" cy="36" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="7" cy="36" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="21" cy="36" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="35" cy="36" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="49" cy="36" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="63" cy="36" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="77" cy="36" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="91" cy="36" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="105" cy="36" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="119" cy="36" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="-14" cy="26" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="0" cy="26" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="14" cy="26" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="28" cy="26" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="42" cy="26" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="56" cy="26" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="70" cy="26" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="84" cy="26" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="98" cy="26" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="112" cy="26" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="-7" cy="16" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="7" cy="16" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="21" cy="16" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="35" cy="16" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="49" cy="16" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="63" cy="16" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="77" cy="16" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="91" cy="16" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="105" cy="16" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="119" cy="16" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="-14" cy="6" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="0" cy="6" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="14" cy="6" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="28" cy="6" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="42" cy="6" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="56" cy="6" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="70" cy="6" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="84" cy="6" r="8" className="fill-accent" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="98" cy="6" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /><circle cx="112" cy="6" r="8" className="fill-primary" stroke="var(--yay-color-surface)" strokeWidth="1" /></svg>),
  "linocut": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect width="112" height="56" className="fill-surface" /><g fill="none" className="stroke-primary"><path d="M-4 4Q20 -10 48 1T116 -4" strokeWidth="2.2" /><path d="M-4 10Q20 -4 48 7T116 2" strokeWidth="3.1" /><path d="M-4 16Q20 2 48 13T116 8" strokeWidth="3.6" /><path d="M-4 22Q20 8 48 19T116 14" strokeWidth="3.4" /><path d="M-4 28Q20 14 48 25T116 20" strokeWidth="2.7" /><path d="M-4 34Q20 20 48 31T116 26" strokeWidth="1.6" /><path d="M-4 40Q20 26 48 37T116 32" strokeWidth="2.4" /><path d="M-4 46Q20 32 48 43T116 38" strokeWidth="3.2" /><path d="M-4 52Q20 38 48 49T116 44" strokeWidth="3.6" /><path d="M-4 58Q20 44 48 55T116 50" strokeWidth="3.3" /><path d="M-4 64Q20 50 48 61T116 56" strokeWidth="2.5" /><path d="M-4 70Q20 56 48 67T116 62" strokeWidth="1.4" /></g><circle cx="86" cy="14" r="9" className="fill-accent" /></svg>),
  "watercolor": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect width="112" height="56" className="fill-surface" /><g strokeWidth="1.6" fillOpacity=".45"><path d="M10 14Q22 2 40 9T60 28Q54 46 32 44T6 32Q4 22 10 14z" className="fill-primary stroke-primary" strokeOpacity=".7" /><path d="M46 20Q60 6 78 14T92 38Q80 54 60 49T42 36Q40 28 46 20z" className="fill-accent stroke-accent" strokeOpacity=".7" /><path d="M80 6Q98 0 106 14T98 32Q86 34 80 24T80 6z" className="fill-success stroke-success" strokeOpacity=".7" /></g></svg>),
  "harp-strings": (<svg viewBox="0 0 112 56" className="h-14 w-28 text-fg/40" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M0 8C30 2 50 34.0 74 24.0S100 4 112 10" /><path d="M0 12C30 7 50 35.6 74 26.4S100 9 112 14" /><path d="M0 16C30 12 50 37.2 74 28.8S100 14 112 18" className="stroke-primary" strokeWidth="2" /><path d="M0 20C30 17 50 38.8 74 31.2S100 19 112 22" /><path d="M0 24C30 22 50 40.4 74 33.6S100 24 112 26" /><path d="M0 28C30 27 50 42.0 74 36.0S100 29 112 30" /><path d="M0 32C30 32 50 43.6 74 38.4S100 34 112 34" className="stroke-primary" strokeWidth="2" /><path d="M0 36C30 37 50 45.2 74 40.8S100 39 112 38" /><path d="M0 40C30 42 50 46.8 74 43.2S100 44 112 42" /><path d="M0 44C30 47 50 48.4 74 45.6S100 49 112 46" /><path d="M0 48C30 52 50 50.0 74 48.0S100 54 112 50" className="stroke-primary" strokeWidth="2" /></svg>),
  "skyline": (<svg viewBox="0 0 112 56" className="h-14 w-28" aria-hidden="true"><rect x="2" y="42" width="5" height="14" className="fill-fg/20" /><rect x="2" y="38" width="5" height="2" className="fill-accent" /><rect x="10" y="36" width="5" height="20" className="fill-fg/20" /><rect x="10" y="32" width="5" height="2" className="fill-accent" /><rect x="18" y="39" width="5" height="17" className="fill-fg/20" /><rect x="18" y="35" width="5" height="2" className="fill-accent" /><rect x="26" y="30" width="5" height="26" className="fill-fg/20" /><rect x="26" y="26" width="5" height="2" className="fill-accent" /><rect x="34" y="34" width="5" height="22" className="fill-fg/20" /><rect x="34" y="30" width="5" height="2" className="fill-accent" /><rect x="42" y="26" width="5" height="30" className="fill-fg/20" /><rect x="42" y="22" width="5" height="2" className="fill-accent" /><rect x="50" y="16" width="5" height="40" className="fill-primary" /><rect x="50" y="12" width="5" height="2" className="fill-accent" /><rect x="58" y="10" width="5" height="46" className="fill-primary" /><rect x="58" y="6" width="5" height="2" className="fill-accent" /><rect x="66" y="18" width="5" height="38" className="fill-primary" /><rect x="66" y="14" width="5" height="2" className="fill-accent" /><rect x="74" y="28" width="5" height="28" className="fill-fg/20" /><rect x="74" y="24" width="5" height="2" className="fill-accent" /><rect x="82" y="25" width="5" height="31" className="fill-fg/20" /><rect x="82" y="21" width="5" height="2" className="fill-accent" /><rect x="90" y="32" width="5" height="24" className="fill-fg/20" /><rect x="90" y="28" width="5" height="2" className="fill-accent" /><rect x="98" y="38" width="5" height="18" className="fill-fg/20" /><rect x="98" y="34" width="5" height="2" className="fill-accent" /><rect x="106" y="34" width="5" height="22" className="fill-fg/20" /><rect x="106" y="30" width="5" height="2" className="fill-accent" /></svg>),
  "circuit": (<svg viewBox="0 0 112 56" className="h-14 w-28 text-fg/40" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M6 12H34L44 22H70" /><circle cx="4" cy="12" r="2.500" /><circle cx="72.500" cy="22" r="2.500" /><path d="M14 46H40L52 34H84L94 24V8" /><circle cx="11.500" cy="46" r="2.500" /><circle cx="94" cy="5.500" r="2.500" /><path d="M60 48H106" /><circle cx="57.500" cy="48" r="2.500" /><circle cx="108" cy="48" r="2.500" /><path d="M56 6H80" /><g strokeWidth="2.800" strokeLinecap="round"><path d="M20 12H34L38 16" className="stroke-primary" /><path d="M66 34H82" className="stroke-accent" /><path d="M74 48H88" className="stroke-success" /></g></svg>),
  "blueprint": (<svg viewBox="0 0 112 56" className="h-14 w-28 text-fg/40" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M-2 24H26M42 24H62M62 -2V10M62 26V58M62 36H84M100 36H114" strokeWidth="4" /><rect x="65" y="0" width="47" height="33" className="fill-primary" stroke="none" opacity=".2" /><g className="stroke-primary"><path d="M26 24V40A16 16 0 0 0 42 24M84 36V52A16 16 0 0 0 100 36" /></g><g className="stroke-accent"><path d="M68 8H109M66 10L70 6M107 10L111 6" /></g></svg>),
  "silk": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect width="112" height="56" fill="var(--yay-color-primary)" /><path d="M14 -4C30 16 0 38 22 60" stroke="#fff" strokeOpacity=".35" strokeWidth="5" fill="none" /><path d="M48 -4C64 16 34 38 56 60" stroke="#fff" strokeOpacity=".35" strokeWidth="5" fill="none" /><path d="M82 -4C98 16 68 38 90 60" stroke="#fff" strokeOpacity=".35" strokeWidth="5" fill="none" /><path d="M30 -4C46 16 16 38 38 60M64 -4C80 16 50 38 72 60M98 -4C114 16 84 38 106 60" stroke="#000" strokeOpacity=".25" strokeWidth="7" fill="none" /></svg>),
  "brushed-metal": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><defs><linearGradient id="thumb-metal" x2="1" y2="0"><stop offset="0" stopColor="#aeb2b8" /><stop offset="0.35" stopColor="#e9ebee" /><stop offset="0.5" stopColor="var(--yay-color-primary)" /><stop offset="0.62" stopColor="#dfe2e6" /><stop offset="1" stopColor="#999ea6" /></linearGradient></defs><rect width="112" height="56" fill="url(#thumb-metal)" /><path d="M0 1H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 4H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 7H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 10H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 13H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 16H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 19H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 22H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 25H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 28H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 31H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 34H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 37H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 40H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 43H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 46H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 49H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 52H112" stroke="#000" strokeOpacity="0.1" /><path d="M0 55H112" stroke="#000" strokeOpacity="0.1" /></svg>),
  "letterpress": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect width="112" height="56" className="fill-surface" /><g fill="none"><path d="M0 18a9 9 0 0 0 9 -9M18 9" className="stroke-line" strokeWidth="2.6" /><circle cx="9" cy="9" r="5" className="stroke-line" strokeWidth="2.2" /><path d="M0 18a9 9 0 0 1 9 9M18 27" className="stroke-line" strokeWidth="2.6" /><circle cx="9" cy="27" r="5" className="stroke-line" strokeWidth="2.2" /><path d="M0 54a9 9 0 0 0 9 -9M18 45" className="stroke-line" strokeWidth="2.6" /><circle cx="9" cy="45" r="5" className="stroke-line" strokeWidth="2.2" /><path d="M18 0a9 9 0 0 1 9 9M36 9" className="stroke-line" strokeWidth="2.6" /><circle cx="27" cy="9" r="5" className="stroke-line" strokeWidth="2.2" /><path d="M18 36a9 9 0 0 0 9 -9M36 27" className="stroke-line" strokeWidth="2.6" /><circle cx="27" cy="27" r="5" className="stroke-line" strokeWidth="2.2" /><path d="M18 36a9 9 0 0 1 9 9M36 45" className="stroke-line" strokeWidth="2.6" /><circle cx="27" cy="45" r="5" className="stroke-line" strokeWidth="2.2" /><path d="M36 18a9 9 0 0 0 9 -9M54 9" className="stroke-line" strokeWidth="2.6" /><circle cx="45" cy="9" r="5" className="stroke-line" strokeWidth="2.2" /><path d="M36 18a9 9 0 0 1 9 9M54 27" className="stroke-line" strokeWidth="2.6" /><circle cx="45" cy="27" r="5" className="stroke-line" strokeWidth="2.2" /><path d="M36 54a9 9 0 0 0 9 -9M54 45" className="stroke-line" strokeWidth="2.6" /><circle cx="45" cy="45" r="5" className="stroke-line" strokeWidth="2.2" /><path d="M54 0a9 9 0 0 1 9 9M72 9" className="stroke-primary" strokeWidth="2.6" /><circle cx="63" cy="9" r="5" className="stroke-primary" strokeWidth="2.2" /><path d="M54 36a9 9 0 0 0 9 -9M72 27" className="stroke-primary" strokeWidth="2.6" /><circle cx="63" cy="27" r="5" className="stroke-primary" strokeWidth="2.2" /><path d="M54 36a9 9 0 0 1 9 9M72 45" className="stroke-primary" strokeWidth="2.6" /><circle cx="63" cy="45" r="5" className="stroke-primary" strokeWidth="2.2" /><path d="M72 18a9 9 0 0 0 9 -9M90 9" className="stroke-primary" strokeWidth="2.6" /><circle cx="81" cy="9" r="5" className="stroke-primary" strokeWidth="2.2" /><path d="M72 18a9 9 0 0 1 9 9M90 27" className="stroke-primary" strokeWidth="2.6" /><circle cx="81" cy="27" r="5" className="stroke-primary" strokeWidth="2.2" /><path d="M72 54a9 9 0 0 0 9 -9M90 45" className="stroke-primary" strokeWidth="2.6" /><circle cx="81" cy="45" r="5" className="stroke-primary" strokeWidth="2.2" /><path d="M90 0a9 9 0 0 1 9 9M108 9" className="stroke-primary" strokeWidth="2.6" /><circle cx="99" cy="9" r="5" className="stroke-primary" strokeWidth="2.2" /><path d="M90 36a9 9 0 0 0 9 -9M108 27" className="stroke-primary" strokeWidth="2.6" /><circle cx="99" cy="27" r="5" className="stroke-primary" strokeWidth="2.2" /><path d="M90 36a9 9 0 0 1 9 9M108 45" className="stroke-primary" strokeWidth="2.6" /><circle cx="99" cy="45" r="5" className="stroke-primary" strokeWidth="2.2" /><path d="M108 18a9 9 0 0 0 9 -9M126 9" className="stroke-primary" strokeWidth="2.6" /><circle cx="117" cy="9" r="5" className="stroke-primary" strokeWidth="2.2" /><path d="M108 18a9 9 0 0 1 9 9M126 27" className="stroke-primary" strokeWidth="2.6" /><circle cx="117" cy="27" r="5" className="stroke-primary" strokeWidth="2.2" /><path d="M108 54a9 9 0 0 0 9 -9M126 45" className="stroke-primary" strokeWidth="2.6" /><circle cx="117" cy="45" r="5" className="stroke-primary" strokeWidth="2.2" /></g></svg>),
  "carbon-weave": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect width="112" height="56" fill="#17181b" /><rect x="0" y="0" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="0" y="10" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="0" y="20" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="0" y="30" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="0" y="40" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="0" y="50" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="10" y="0" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="10" y="10" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="10" y="20" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="10" y="30" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="10" y="40" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="10" y="50" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="20" y="0" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="20" y="10" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="20" y="20" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="20" y="30" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="20" y="40" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="20" y="50" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="30" y="0" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="30" y="10" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="30" y="20" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="30" y="30" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="30" y="40" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="30" y="50" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="40" y="0" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="40" y="10" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="40" y="20" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="40" y="30" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="40" y="40" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="40" y="50" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="50" y="0" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="50" y="10" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="50" y="20" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="50" y="30" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="50" y="40" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="50" y="50" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="60" y="0" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="60" y="10" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="60" y="20" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="60" y="30" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="60" y="40" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="60" y="50" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="70" y="0" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="70" y="10" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="70" y="20" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="70" y="30" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="70" y="40" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="70" y="50" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="80" y="0" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="80" y="10" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="80" y="20" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="80" y="30" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="80" y="40" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="80" y="50" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="90" y="0" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="90" y="10" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="90" y="20" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="90" y="30" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="90" y="40" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="90" y="50" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="100" y="0" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="100" y="10" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="100" y="20" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="100" y="30" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="100" y="40" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="100" y="50" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="110" y="0" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="110" y="10" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="110" y="20" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /><rect x="110" y="30" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="110" y="40" width="9" height="9" rx="2" className="fill-accent" opacity="0.35" /><rect x="110" y="50" width="9" height="9" rx="2" className="fill-primary" opacity="0.75" /></svg>),
  "crackle-glaze": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect width="112" height="56" className="fill-success" opacity=".45" /><g fill="none" className="stroke-fg/60" strokeWidth="1.1"><path d="M0 16L22 22L36 8L40 0M22 22L30 42L18 56M30 42L58 36L66 14L60 0M66 14L92 20L112 10M58 36L70 56M92 20L88 42L70 48M88 42L112 46M36 8L66 14" /></g><ellipse cx="78" cy="14" rx="15" ry="6" fill="#fff" opacity=".45" /></svg>),
  "airbrush": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><defs><linearGradient id="thumb-spray-a" x2="1" y2="1"><stop offset="0" stopColor="var(--yay-color-primary)" /><stop offset="0.8" stopColor="transparent" /></linearGradient></defs><defs><linearGradient id="thumb-spray-b" x1="1" x2="0" y2="1"><stop offset="0" stopColor="var(--yay-color-accent)" /><stop offset="0.85" stopColor="transparent" /></linearGradient></defs><rect width="112" height="56" className="fill-surface" /><circle cx="42" cy="34" r="30" fill="url(#thumb-spray-a)" /><circle cx="76" cy="26" r="24" fill="url(#thumb-spray-b)" /></svg>),
  "guilloche": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect width="112" height="56" className="fill-surface" /><g fill="none"><ellipse cx="56" cy="28" rx="25" ry="9" transform="rotate(0 56 28)" className="stroke-accent" strokeWidth="1" /><ellipse cx="56" cy="28" rx="25" ry="9" transform="rotate(15 56 28)" className="stroke-primary" strokeWidth="1" /><ellipse cx="56" cy="28" rx="25" ry="9" transform="rotate(30 56 28)" className="stroke-accent" strokeWidth="1" /><ellipse cx="56" cy="28" rx="25" ry="9" transform="rotate(45 56 28)" className="stroke-primary" strokeWidth="1" /><ellipse cx="56" cy="28" rx="25" ry="9" transform="rotate(60 56 28)" className="stroke-accent" strokeWidth="1" /><ellipse cx="56" cy="28" rx="25" ry="9" transform="rotate(75 56 28)" className="stroke-primary" strokeWidth="1" /><ellipse cx="56" cy="28" rx="25" ry="9" transform="rotate(90 56 28)" className="stroke-accent" strokeWidth="1" /><ellipse cx="56" cy="28" rx="25" ry="9" transform="rotate(105 56 28)" className="stroke-primary" strokeWidth="1" /><ellipse cx="56" cy="28" rx="25" ry="9" transform="rotate(120 56 28)" className="stroke-accent" strokeWidth="1" /><ellipse cx="56" cy="28" rx="25" ry="9" transform="rotate(135 56 28)" className="stroke-primary" strokeWidth="1" /><ellipse cx="56" cy="28" rx="25" ry="9" transform="rotate(150 56 28)" className="stroke-accent" strokeWidth="1" /><ellipse cx="56" cy="28" rx="25" ry="9" transform="rotate(165 56 28)" className="stroke-primary" strokeWidth="1" /></g></svg>),
  "pool-light": (<svg viewBox="0 0 112 56" className="h-14 w-28 rounded-[10px]" aria-hidden="true"><rect width="112" height="56" fill="var(--color-sky)" /><g stroke="#fff" strokeOpacity=".35"><path d="M14 0V56" /><path d="M28 0V56" /><path d="M42 0V56" /><path d="M56 0V56" /><path d="M70 0V56" /><path d="M84 0V56" /><path d="M98 0V56" /><path d="M0 14H112" /><path d="M0 28H112" /><path d="M0 42H112" /></g><g fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" strokeOpacity=".9"><path d="M-2 18Q10 10 24 20T48 12T76 20T114 10M24 20Q20 34 32 44T62 40T90 46T114 36M48 12Q58 26 62 40M76 20Q92 30 90 46M32 44L24 58" /></g></svg>),
  "condition-builder": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g><rect x="8" y="5" width="28" height="19" rx="6" className="fill-surface stroke-line" /><rect x="42" y="5" width="28" height="19" rx="6" className="fill-surface stroke-line" /><rect x="76" y="5" width="28" height="19" rx="6" className="fill-surface stroke-line" /><rect x="8" y="32" width="28" height="19" rx="6" className="fill-surface stroke-line" /><rect x="42" y="32" width="28" height="19" rx="6" className="fill-surface stroke-line" /><rect x="76" y="32" width="28" height="19" rx="6" className="fill-surface stroke-line" /><path d="M15 14.500h13M15 41.500h9" className="stroke-fg-muted" /><path d="m52 10 7 4.500-7 4.500M59 37l-7 4.500 7 4.500" className="stroke-accent" /><path d="M84 14.500h8M84 41.500h12" className="stroke-primary" /></g></svg>),
  "column-mapper": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 10h28M12 28h28M12 46h28M72 10h28M72 28h28M72 46h28" className="stroke-line" strokeWidth="9" /><path d="M46 10C58 10 54 28 66 28M46 28C58 28 54 10 66 10" className="stroke-primary" /><path d="M46 46h20" className="stroke-accent" strokeDasharray="1 5" /></svg>),
  "opening-hours": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 8h6M8 21h6M8 34h6M8 47h6" className="stroke-fg-muted" /><path d="M26 8h30M66 8h22M26 21h62M26 34h76" className="stroke-primary" strokeWidth="6" /><path d="M26 47h.1" className="stroke-line" strokeWidth="6" /><path d="M36 47h52" className="stroke-line" strokeDasharray="1 7" /></svg>),
  "duration-input": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="10" y="12" width="92" height="32" rx="9" className="fill-surface stroke-line" /><text x="22" y="34" className="fill-fg font-display text-[17px] font-bold" stroke="none">1h 30m</text><path d="m86 24 4-4 4 4M86 32l4 4 4-4" className="stroke-primary" /></svg>),
  "shortcut-recorder": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="10" width="28" height="32" rx="7" className="fill-surface stroke-line" /><rect x="42" y="10" width="28" height="32" rx="7" className="fill-surface stroke-line" /><rect x="76" y="13" width="28" height="32" rx="7" className="fill-primary stroke-none" /><g className="font-display text-[15px] font-bold" stroke="none" textAnchor="middle"><text x="22" y="31" className="fill-fg">⌘</text><text x="56" y="31" className="fill-fg">⇧</text><text x="90" y="34" className="fill-on-primary">K</text></g></svg>),
  "unsaved-bar": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 8h68M22 18h44" className="stroke-line" /><rect x="8" y="28" width="96" height="22" rx="8" className="fill-surface stroke-line" /><circle cx="20" cy="39" r="3" className="fill-accent stroke-none" /><path d="M29 39h20" className="stroke-fg-muted" /><rect x="74" y="32.500" width="25" height="13" rx="5" className="fill-primary stroke-none" /></svg>),
  "session-timeout": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="56" cy="29" r="21" className="stroke-line" strokeWidth="6" /><path d="M56 8a21 21 0 1 1-19.700 28.200" className="stroke-accent" strokeWidth="6" /><path d="M56 18v11l7 5" className="stroke-fg" /></svg>),
  "signed-in-devices": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="10" y="10" width="46" height="30" rx="5" className="fill-surface stroke-fg-muted" /><path d="M4 46h58" className="stroke-fg-muted" /><rect x="70" y="8" width="20" height="38" rx="5" className="fill-surface stroke-line" /><path d="M79 40h2" className="stroke-line" /><circle cx="33" cy="25" r="7" className="fill-primary stroke-none" /><path d="m30 25 2.200 2.300 4-4.300" className="stroke-on-primary" strokeWidth="2" /></svg>),
  "knob": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="56" cy="28" r="17" className="fill-surface stroke-line" /><path d="M39.500 44.500A23.500 23.500 0 1 1 74 12.500" className="stroke-primary" strokeWidth="3.500" /><path d="M74 12.500a23.500 23.500 0 0 1-1.500 32" className="stroke-line" strokeWidth="3.500" /><path d="m62 21 5-6" className="stroke-primary" strokeWidth="4.500" /></svg>),
  "split-flap": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none"><rect x="8" y="11" width="22" height="34" rx="4" className="fill-fg" /><rect x="33" y="11" width="22" height="34" rx="4" className="fill-fg" /><rect x="58" y="11" width="22" height="34" rx="4" className="fill-fg" /><rect x="83" y="11" width="22" height="34" rx="4" className="fill-fg" /><g className="fill-canvas font-display text-[21px] font-extrabold" textAnchor="middle"><text x="19" y="35.500">Y</text><text x="44" y="35.500">A</text><text x="69" y="35.500">Y</text><text x="94" y="35.500">!</text></g></g><path d="M8 28h97" className="stroke-canvas" strokeWidth="1.300" /></svg>),
  "pull-cord": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M56 3v28" className="stroke-fg-muted" strokeDasharray="3 4" /><path d="M46 3h20" className="stroke-fg" strokeWidth="4" /><rect x="49" y="31" width="14" height="21" rx="6" className="fill-primary stroke-fg" /><path d="m76 22 7-4M78 34h8M34 18l-5-4M33 34h-8" className="stroke-accent" /></svg>),
  "prize-wheel": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none"><path d="M56 30V7a23 23 0 0 1 20 11.500z" className="fill-primary" /><path d="m56 30 20-11.500a23 23 0 0 1 0 23z" className="fill-accent" /><path d="m56 30 20 11.500A23 23 0 0 1 56 53z" className="fill-success" /><path d="M56 30v23a23 23 0 0 1-20-11.500z" className="fill-primary" /><path d="M56 30 36 41.500a23 23 0 0 1 0-23z" className="fill-accent" /><path d="M56 30 36 18.500A23 23 0 0 1 56 7z" className="fill-success" /></g><circle cx="56" cy="30" r="5" className="fill-surface stroke-fg" /><path d="m51 2 5 9 5-9z" className="fill-fg stroke-fg" /></svg>),
  "punch-card": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="10" y="6" width="92" height="44" rx="8" className="fill-primary stroke-none" /><g className="fill-sunken stroke-none"><circle cx="25" cy="19" r="6" /><circle cx="45" cy="19" r="6" /><circle cx="66" cy="19" r="6" /><circle cx="87" cy="19" r="6" /><circle cx="25" cy="37" r="6" /></g><g className="stroke-on-primary" strokeWidth="1.700" strokeDasharray="2.500 2.500"><circle cx="45" cy="37" r="5.500" /><circle cx="66" cy="37" r="5.500" /><circle cx="87" cy="37" r="5.500" /></g></svg>),
  "polaroid": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g transform="rotate(-6 56 28)"><rect x="35" y="2" width="42" height="51" rx="2" fill="#fbfaf6" className="stroke-line" /><rect x="39.500" y="6.500" width="33" height="32" className="fill-accent" stroke="none" opacity=".45" /><circle cx="63" cy="16" r="4.500" fill="#fff1c2" stroke="none" /><path d="m39.500 38.500 11-15 8 9 5-5 9 11z" className="fill-success" stroke="none" /></g></svg>),
  "dice": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g transform="rotate(-9 34 28)"><rect x="17" y="11" width="33" height="33" rx="8" className="fill-surface stroke-line" /><g className="fill-fg stroke-none"><circle cx="26" cy="20" r="3" /><circle cx="41" cy="20" r="3" /><circle cx="33.500" cy="27.500" r="3" /><circle cx="26" cy="35" r="3" /><circle cx="41" cy="35" r="3" /></g></g><g transform="rotate(12 78 28)"><rect x="62" y="12" width="33" height="33" rx="8" className="fill-surface stroke-line" /><circle cx="78.500" cy="28.500" r="5" className="fill-accent stroke-none" /></g></svg>),
  "magnet-words": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none"><rect x="8" y="8" width="38" height="17" rx="2" className="fill-surface" transform="rotate(-4 27 16)" /><rect x="51" y="11" width="50" height="17" rx="2" className="fill-surface" transform="rotate(3 76 19)" /><rect x="28" y="33" width="54" height="17" rx="2" className="fill-primary" transform="rotate(-2 55 41)" /><g className="fill-fg font-body text-[11px] font-semibold" textAnchor="middle"><text x="27" y="20" transform="rotate(-4 27 16)">slow</text><text x="76" y="23" transform="rotate(3 76 19)">kettle</text><text x="55" y="45" transform="rotate(-2 55 41)" className="fill-on-primary">sings</text></g></g></svg>),
  "variant-picker": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="10" y="6" width="20" height="18" rx="5" className="fill-surface stroke-line" /><rect x="36" y="6" width="20" height="18" rx="5" className="fill-fg stroke-none" /><rect x="62" y="6" width="20" height="18" rx="5" className="fill-surface stroke-line" /><path d="m63 23 18-16" className="stroke-fg-muted" /><g stroke="none"><circle cx="20" cy="41" r="9" className="fill-primary" /><circle cx="46" cy="41" r="9" className="fill-accent" /><circle cx="72" cy="41" r="9" className="fill-success" /></g><circle cx="46" cy="41" r="12.500" className="stroke-fg" /></svg>),
  "price-range": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none"><rect x="12" y="30" width="7" height="8" rx="1.500" className="fill-line" /><rect x="21" y="22" width="7" height="16" rx="1.500" className="fill-line" /><rect x="30" y="12" width="7" height="26" rx="1.500" className="fill-primary" /><rect x="39" y="6" width="7" height="32" rx="1.500" className="fill-primary" /><rect x="48" y="14" width="7" height="24" rx="1.500" className="fill-primary" /><rect x="57" y="8" width="7" height="30" rx="1.500" className="fill-primary" /><rect x="66" y="20" width="7" height="18" rx="1.500" className="fill-primary" /><rect x="75" y="26" width="7" height="12" rx="1.500" className="fill-line" /><rect x="84" y="24" width="7" height="14" rx="1.500" className="fill-line" /><rect x="93" y="30" width="7" height="8" rx="1.500" className="fill-line" /></g><path d="M12 45h88" className="stroke-line" strokeWidth="4" /><path d="M32 45h42" className="stroke-primary" strokeWidth="4" /><circle cx="32" cy="45" r="5.500" className="fill-surface stroke-primary" /><circle cx="74" cy="45" r="5.500" className="fill-surface stroke-primary" /></svg>),
  "tip-picker": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="14" width="30" height="28" rx="7" className="fill-surface stroke-line" /><rect x="41" y="14" width="30" height="28" rx="7" className="fill-primary stroke-none" /><rect x="76" y="14" width="30" height="28" rx="7" className="fill-surface stroke-line" /><g className="font-display text-[12px] font-bold" stroke="none" textAnchor="middle"><text x="21" y="32" className="fill-fg">0</text><text x="56" y="32" className="fill-on-primary">15%</text><text x="91" y="32" className="fill-fg">20%</text></g></svg>),
  "return-picker": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M34 20 56 11l22 9v22l-22 9-22-9z" className="fill-surface stroke-fg-muted" /><path d="m34 20 22 9 22-9M56 29v22" className="stroke-fg-muted" /><path d="M24 34H8m6-6-6 6 6 6" className="stroke-accent" strokeWidth="3.500" /></svg>),
  "delivery-cutoff": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 14h44v28H12z" className="fill-primary stroke-none" /><path d="M56 23h15l11 11v8H56z" className="fill-surface stroke-fg-muted" /><circle cx="28" cy="43" r="6" className="fill-surface stroke-fg" /><circle cx="68" cy="43" r="6" className="fill-surface stroke-fg" /><circle cx="93" cy="15" r="9" className="fill-surface stroke-accent" /><path d="M93 10v5l3 2" className="stroke-accent" /></svg>),
  "meeting-planner": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g strokeWidth="10" strokeLinecap="butt"><path d="M10 13h92M10 29h92M10 45h92" className="stroke-line" /><path d="M36 13h34M26 29h34M54 45h34" className="stroke-success" /></g><path d="M58 4v48" className="stroke-fg" strokeWidth="4" /></svg>),
  "egg-timer": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="56" cy="29" r="24" className="fill-accent stroke-none" /><circle cx="56" cy="29" r="17" className="fill-surface stroke-none" /><path d="M56 16v4M69 29h-4M56 42v-4M43 29h4" className="stroke-fg-muted" /><path d="m56 29 6-7" className="stroke-fg" strokeWidth="3.500" /></svg>),
  "budget-split": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none"><path d="M8 7h40v12H12a4 4 0 0 1-4-4z" className="fill-primary" /><path d="M50 7h28v12H50z" className="fill-accent" /><path d="M80 7h24v8a4 4 0 0 1-4 4H80z" className="fill-success" /></g><path d="M10 32h92M10 46h92" className="stroke-line" strokeWidth="4" /><circle cx="48" cy="32" r="5.500" className="fill-surface stroke-primary" /><circle cx="34" cy="46" r="5.500" className="fill-surface stroke-accent" /></svg>),
  "unit-input": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="14" width="56" height="28" rx="7" className="fill-surface stroke-line" /><rect x="68" y="14" width="36" height="28" rx="7" className="fill-primary stroke-none" /><g className="font-display text-[15px] font-bold" stroke="none"><text x="18" y="33.500" className="fill-fg">4.41</text><text x="86" y="33.500" textAnchor="middle" className="fill-on-primary">lb</text></g></svg>),
  "find-replace": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 12h30M66 12h30M10 28h18M54 28h46M10 44h44M80 44h20" className="stroke-line" strokeWidth="4" /><g stroke="none"><rect x="45" y="6" width="16" height="12" rx="3" className="fill-primary" /><rect x="33" y="22" width="16" height="12" rx="3" className="fill-accent" /><rect x="59" y="38" width="16" height="12" rx="3" className="fill-primary" /></g></svg>),
  "photo-pins": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="16" y="5" width="80" height="46" rx="6" className="fill-surface stroke-line" /><path d="m17 46 24-22 16 14 12-9 26 19" className="fill-line stroke-none" /><g stroke="none"><circle cx="40" cy="19" r="8" className="fill-primary" /><circle cx="76" cy="27" r="8" className="fill-accent" /><g className="font-display text-[10px] font-extrabold" textAnchor="middle"><text x="40" y="22.500" className="fill-on-primary">1</text><text x="76" y="30.500" className="fill-on-accent">2</text></g></g></svg>),
  "pixel-pad": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none"><rect x="39" y="3" width="7" height="7" className="fill-primary" /><rect x="46" y="3" width="7" height="7" className="fill-primary" /><rect x="60" y="3" width="7" height="7" className="fill-primary" /><rect x="67" y="3" width="7" height="7" className="fill-primary" /><rect x="32" y="10" width="7" height="7" className="fill-primary" /><rect x="39" y="10" width="7" height="7" className="fill-primary" /><rect x="46" y="10" width="7" height="7" className="fill-primary" /><rect x="53" y="10" width="7" height="7" className="fill-primary" /><rect x="60" y="10" width="7" height="7" className="fill-primary" /><rect x="67" y="10" width="7" height="7" className="fill-primary" /><rect x="74" y="10" width="7" height="7" className="fill-primary" /><rect x="32" y="17" width="7" height="7" className="fill-primary" /><rect x="39" y="17" width="7" height="7" className="fill-primary" /><rect x="46" y="17" width="7" height="7" className="fill-primary" /><rect x="53" y="17" width="7" height="7" className="fill-primary" /><rect x="60" y="17" width="7" height="7" className="fill-primary" /><rect x="67" y="17" width="7" height="7" className="fill-primary" /><rect x="74" y="17" width="7" height="7" className="fill-primary" /><rect x="32" y="24" width="7" height="7" className="fill-primary" /><rect x="39" y="24" width="7" height="7" className="fill-primary" /><rect x="46" y="24" width="7" height="7" className="fill-primary" /><rect x="53" y="24" width="7" height="7" className="fill-primary" /><rect x="60" y="24" width="7" height="7" className="fill-primary" /><rect x="67" y="24" width="7" height="7" className="fill-primary" /><rect x="74" y="24" width="7" height="7" className="fill-primary" /><rect x="39" y="31" width="7" height="7" className="fill-primary" /><rect x="46" y="31" width="7" height="7" className="fill-primary" /><rect x="53" y="31" width="7" height="7" className="fill-primary" /><rect x="60" y="31" width="7" height="7" className="fill-primary" /><rect x="67" y="31" width="7" height="7" className="fill-primary" /><rect x="46" y="38" width="7" height="7" className="fill-primary" /><rect x="53" y="38" width="7" height="7" className="fill-primary" /><rect x="60" y="38" width="7" height="7" className="fill-primary" /><rect x="53" y="45" width="7" height="7" className="fill-primary" /><rect x="39" y="10" width="7" height="7" className="fill-surface" /></g></svg>),
  "beat-maker": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none"><rect x="9" y="4" width="10" height="10" rx="2.500" className="fill-primary" /><rect x="21" y="4" width="10" height="10" rx="2.500" className="fill-line" /><rect x="33" y="4" width="10" height="10" rx="2.500" className="fill-line" /><rect x="45" y="4" width="10" height="10" rx="2.500" className="fill-line" /><rect x="57" y="4" width="10" height="10" rx="2.500" className="fill-primary" /><rect x="69" y="4" width="10" height="10" rx="2.500" className="fill-line" /><rect x="81" y="4" width="10" height="10" rx="2.500" className="fill-line" /><rect x="93" y="4" width="10" height="10" rx="2.500" className="fill-line" /><rect x="9" y="17" width="10" height="10" rx="2.500" className="fill-line" /><rect x="21" y="17" width="10" height="10" rx="2.500" className="fill-line" /><rect x="33" y="17" width="10" height="10" rx="2.500" className="fill-accent" /><rect x="45" y="17" width="10" height="10" rx="2.500" className="fill-line" /><rect x="57" y="17" width="10" height="10" rx="2.500" className="fill-line" /><rect x="69" y="17" width="10" height="10" rx="2.500" className="fill-line" /><rect x="81" y="17" width="10" height="10" rx="2.500" className="fill-accent" /><rect x="93" y="17" width="10" height="10" rx="2.500" className="fill-line" /><rect x="9" y="30" width="10" height="10" rx="2.500" className="fill-success" /><rect x="21" y="30" width="10" height="10" rx="2.500" className="fill-line" /><rect x="33" y="30" width="10" height="10" rx="2.500" className="fill-success" /><rect x="45" y="30" width="10" height="10" rx="2.500" className="fill-line" /><rect x="57" y="30" width="10" height="10" rx="2.500" className="fill-success" /><rect x="69" y="30" width="10" height="10" rx="2.500" className="fill-line" /><rect x="81" y="30" width="10" height="10" rx="2.500" className="fill-success" /><rect x="93" y="30" width="10" height="10" rx="2.500" className="fill-success" /><rect x="9" y="43" width="10" height="10" rx="2.500" className="fill-line" /><rect x="21" y="43" width="10" height="10" rx="2.500" className="fill-fg" /><rect x="33" y="43" width="10" height="10" rx="2.500" className="fill-line" /><rect x="45" y="43" width="10" height="10" rx="2.500" className="fill-line" /><rect x="57" y="43" width="10" height="10" rx="2.500" className="fill-line" /><rect x="69" y="43" width="10" height="10" rx="2.500" className="fill-fg" /><rect x="81" y="43" width="10" height="10" rx="2.500" className="fill-line" /><rect x="93" y="43" width="10" height="10" rx="2.500" className="fill-line" /></g></svg>),
  "combo-lock": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M44 24v-7a12 12 0 0 1 24 0v7" className="stroke-fg-muted" strokeWidth="5" /><rect x="32" y="23" width="48" height="29" rx="8" className="fill-primary stroke-none" /><g stroke="none" className="fill-fg"><rect x="38" y="29" width="10" height="17" rx="2.500" /><rect x="51" y="29" width="10" height="17" rx="2.500" /><rect x="64" y="29" width="10" height="17" rx="2.500" /></g><g stroke="none" textAnchor="middle" className="fill-canvas font-display text-[11px] font-bold"><text x="43" y="41.500">3</text><text x="56" y="41.500">6</text><text x="69" y="41.500">5</text></g></svg>),
  "bubble-wrap": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="16" y="3" width="80" height="50" rx="7" className="fill-primary stroke-none" opacity=".22" /><g className="fill-surface stroke-primary" strokeWidth="1.800"><circle cx="28" cy="14" r="6" /><circle cx="42" cy="14" r="6" className="fill-primary stroke-none" /><circle cx="56" cy="14" r="6" /><circle cx="70" cy="14" r="6" /><circle cx="84" cy="14" r="6" /><circle cx="28" cy="28" r="6" /><circle cx="42" cy="28" r="6" /><circle cx="56" cy="28" r="6" /><circle cx="70" cy="28" r="6" className="fill-primary stroke-none" /><circle cx="84" cy="28" r="6" /><circle cx="28" cy="42" r="6" className="fill-primary stroke-none" /><circle cx="42" cy="42" r="6" /><circle cx="56" cy="42" r="6" /><circle cx="70" cy="42" r="6" /><circle cx="84" cy="42" r="6" /></g></svg>),
  "magic-ball": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="56" cy="28" r="25" className="fill-fg stroke-none" /><circle cx="56" cy="29" r="14" className="fill-surface stroke-none" /><path d="M46.500 23h19L56 39z" className="fill-primary stroke-primary" /><path d="M39 17c2-4 5-6 8-7" className="stroke-canvas" /></svg>),
  "dominoes": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 50h96" className="stroke-line" /><g stroke="none" className="fill-fg"><rect x="10" y="16" width="6" height="33" rx="1.500" transform="rotate(62 16 49)" /><rect x="21" y="16" width="6" height="33" rx="1.500" transform="rotate(58 27 49)" /><rect x="32" y="16" width="6" height="33" rx="1.500" transform="rotate(48 38 49)" className="fill-primary" /><rect x="43" y="16" width="6" height="33" rx="1.500" transform="rotate(30 49 49)" /><rect x="54" y="16" width="6" height="33" rx="1.500" transform="rotate(12 60 49)" /><rect x="65" y="16" width="6" height="33" rx="1.500" transform="rotate(0 71 49)" /><rect x="76" y="16" width="6" height="33" rx="1.500" transform="rotate(0 82 49)" className="fill-primary" /><rect x="87" y="16" width="6" height="33" rx="1.500" transform="rotate(0 93 49)" /><rect x="98" y="16" width="6" height="33" rx="1.500" transform="rotate(0 104 49)" /></g></svg>),
  "pin-art": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none"><circle cx="14" cy="8" r="2.0" className="fill-line" /><circle cx="26" cy="8" r="2.0" className="fill-line" /><circle cx="38" cy="7.8" r="2.3" className="fill-line" /><circle cx="50" cy="7.2" r="3.0" className="fill-primary" /><circle cx="62" cy="7.0" r="3.2" className="fill-primary" /><circle cx="74" cy="7.4" r="2.8" className="fill-primary" /><circle cx="86" cy="8" r="2.0" className="fill-line" /><circle cx="98" cy="8" r="2.0" className="fill-line" /><circle cx="14" cy="21" r="2.0" className="fill-line" /><circle cx="26" cy="21" r="2.0" className="fill-line" /><circle cx="38" cy="20.1" r="3.1" className="fill-primary" /><circle cx="50" cy="19.1" r="4.2" className="fill-primary" /><circle cx="62" cy="18.7" r="4.7" className="fill-primary" /><circle cx="74" cy="19.4" r="3.9" className="fill-primary" /><circle cx="86" cy="20.4" r="2.7" className="fill-primary" /><circle cx="98" cy="21" r="2.0" className="fill-line" /><circle cx="14" cy="34" r="2.0" className="fill-line" /><circle cx="26" cy="34" r="2.0" className="fill-line" /><circle cx="38" cy="33.0" r="3.2" className="fill-primary" /><circle cx="50" cy="32.1" r="4.3" className="fill-primary" /><circle cx="62" cy="31.6" r="4.8" className="fill-primary" /><circle cx="74" cy="32.4" r="4.0" className="fill-primary" /><circle cx="86" cy="33.4" r="2.8" className="fill-primary" /><circle cx="98" cy="34" r="2.0" className="fill-line" /><circle cx="14" cy="47" r="2.0" className="fill-line" /><circle cx="26" cy="47" r="2.0" className="fill-line" /><circle cx="38" cy="46.7" r="2.3" className="fill-line" /><circle cx="50" cy="46.1" r="3.1" className="fill-primary" /><circle cx="62" cy="45.9" r="3.3" className="fill-primary" /><circle cx="74" cy="46.3" r="2.9" className="fill-primary" /><circle cx="86" cy="47.0" r="2.0" className="fill-line" /><circle cx="98" cy="47" r="2.0" className="fill-line" /></g></svg>),
  "pinwheels": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M24 20v34M56 28v26M88 18v36" className="stroke-fg-muted" /><g transform="translate(24 20) rotate(10)" className="fill-primary" stroke="none"><path d="M0 0V-13L9-9z" transform="rotate(0)" /><path d="M0 0V-13L9-9z" transform="rotate(90)" /><path d="M0 0V-13L9-9z" transform="rotate(180)" /><path d="M0 0V-13L9-9z" transform="rotate(270)" /></g><g transform="translate(56 28) rotate(40)" className="fill-accent" stroke="none"><path d="M0 0V-13L9-9z" transform="rotate(0)" /><path d="M0 0V-13L9-9z" transform="rotate(90)" /><path d="M0 0V-13L9-9z" transform="rotate(180)" /><path d="M0 0V-13L9-9z" transform="rotate(270)" /></g><g transform="translate(88 18) rotate(70)" className="fill-success" stroke="none"><path d="M0 0V-13L9-9z" transform="rotate(0)" /><path d="M0 0V-13L9-9z" transform="rotate(90)" /><path d="M0 0V-13L9-9z" transform="rotate(180)" /><path d="M0 0V-13L9-9z" transform="rotate(270)" /></g></svg>),
  "iron-filings": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3.6 4.1L8.4 7.9M13.0 3.8L17.2 8.2M22.7 3.4L25.7 8.6M32.7 3.1L33.9 8.9M43.4 3.2L41.4 8.8M54.2 4.7L48.8 7.3M63.3 7.4L57.9 4.6M70.7 8.8L68.7 3.2M78.2 8.9L79.4 3.1M86.4 8.6L89.4 3.4M94.9 8.2L99.1 3.8M103.7 7.9L108.5 4.1M3.2 16.0L8.8 18.0M12.4 15.7L17.8 18.3M21.7 15.3L26.7 18.7M31.4 14.7L35.2 19.3M42.4 14.0L42.4 20.0M54.1 15.4L48.9 18.6M63.1 18.6L58.1 15.4M69.7 20.0L69.7 14.0M76.9 19.3L80.7 14.7M85.4 18.7L90.4 15.3M94.3 18.3L99.7 15.7M103.3 18.0L108.9 16.0M3.0 28.0L9.0 28.0M12.1 28.0L18.1 28.0M21.2 28.0L27.2 28.0M30.3 28.0L36.3 28.0M75.8 28.0L81.8 28.0M84.9 28.0L90.9 28.0M94.0 28.0L100.0 28.0M103.1 28.0L109.1 28.0M3.2 40.0L8.8 38.0M12.4 40.3L17.8 37.7M21.7 40.7L26.7 37.3M31.4 41.3L35.2 36.7M42.4 42.0L42.4 36.0M54.1 40.6L48.9 37.4M63.1 37.4L58.1 40.6M69.7 36.0L69.7 42.0M76.9 36.7L80.7 41.3M85.4 37.3L90.4 40.7M94.3 37.7L99.7 40.3M103.3 38.0L108.9 40.0M3.6 51.9L8.4 48.1M13.0 52.2L17.2 47.8M22.7 52.6L25.7 47.4M32.7 52.9L33.9 47.1M43.4 52.8L41.4 47.2M54.2 51.3L48.8 48.7M63.3 48.6L57.9 51.4M70.7 47.2L68.7 52.8M78.2 47.1L79.4 52.9M86.4 47.4L89.4 52.6M94.9 47.8L99.1 52.2M103.7 48.1L108.5 51.9" className="stroke-fg-muted" strokeWidth="1.600" /><path d="M56 22h15v12H56z" className="fill-accent stroke-none" /><path d="M41 22h15v12H41z" className="fill-primary stroke-none" /></svg>),
  "marbles": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none"><circle cx="28" cy="33" r="15" className="fill-primary" /><circle cx="60" cy="22" r="11" className="fill-accent" /><circle cx="84" cy="37" r="13" className="fill-success" /></g><g className="stroke-surface"><path d="M18 36q10-12 20-3M53 25q7-9 14-2M76 41q8-11 16-3" /></g><g className="fill-surface" stroke="none"><circle cx="23" cy="26" r="2.500" /><circle cx="56" cy="17" r="2" /><circle cx="79" cy="30" r="2.200" /></g></svg>),
  "away-status": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="10" y="16" width="92" height="24" rx="12" className="fill-surface stroke-line" /><circle cx="25" cy="28" r="5" className="fill-accent stroke-none" /><path d="M38 28h24" className="stroke-fg" strokeWidth="4" /><path d="M70 28h20" className="stroke-line" strokeWidth="4" /></svg>),
  "contrast-check": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 6h40v44H22a6 6 0 0 1-6-6z" className="fill-fg stroke-none" /><path d="M56 6h34a6 6 0 0 1 6 6v32a6 6 0 0 1-6 6H56z" className="fill-surface stroke-line" /><path d="m28 34 7-18 7 18M31 28h8" className="stroke-surface" strokeWidth="3.5" /><path d="m69 34 7-18 7 18M72 28h8" className="stroke-fg" strokeWidth="3.5" /></svg>),
  "reading-settings": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m12 44 11-30 11 30M16 34h14" className="stroke-fg" strokeWidth="4" /><path d="m42 44 7-19 7 19M45 38h8" className="stroke-fg-muted" strokeWidth="3" /><path d="M68 16h34M68 28h34M68 40h22" className="stroke-line" strokeWidth="4" /></svg>),
  "zoom-control": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="14" width="96" height="28" rx="9" className="fill-surface stroke-line" /><path d="M20 28h9M83 28h9M87.500 23.500v9" className="stroke-fg" strokeWidth="3.5" /><path d="M44 28h24" className="stroke-primary" strokeWidth="5" /></svg>),
  "page-range": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g><rect x="10" y="10" width="26" height="36" rx="4" className="fill-surface stroke-primary" /><rect x="43" y="10" width="26" height="36" rx="4" className="fill-surface stroke-primary" /><rect x="76" y="10" width="26" height="36" rx="4" className="fill-surface stroke-line" strokeDasharray="4 5" /></g><path d="M16 19h14M16 26h10M49 19h14M49 26h10" className="stroke-fg-muted" /></svg>),
  "sort-builder": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 14h44M12 28h32M12 42h20" className="stroke-fg" strokeWidth="5" /><path d="M78 10v34M69 36l9 9 9-9" className="stroke-primary" strokeWidth="4" /></svg>),
  "slug-input": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="14" width="100" height="28" rx="8" className="fill-surface stroke-line" /><path d="M16 28h18" className="stroke-line" strokeWidth="4" /><path d="m39 35 5-14" className="stroke-fg-muted" strokeWidth="3" /><path d="M51 28h22" className="stroke-fg" strokeWidth="4" /><circle cx="92" cy="28" r="8" className="fill-success stroke-none" /><path d="m88.500 28 2.500 2.500 4.500-5" className="stroke-surface" /></svg>),
  "coupon-input": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 16h92v8a5 5 0 0 0 0 10v8H10v-8a5 5 0 0 0 0-10z" className="fill-success stroke-none" /><path d="M76 18v22" className="stroke-surface" strokeDasharray="3 5" /><path d="M24 29h36" className="stroke-surface" strokeWidth="5" /><path d="m85 25 8 8M93 25l-8 8" className="stroke-surface" /></svg>),
  "history-steps": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12v32" className="stroke-line" /><g stroke="none"><circle cx="20" cy="11" r="5" className="fill-line" /><circle cx="20" cy="28" r="7" className="fill-primary" /><circle cx="20" cy="45" r="5" className="fill-fg" /></g><path d="M36 11h34" className="stroke-line" strokeWidth="4" /><path d="M36 28h48" className="stroke-fg" strokeWidth="5" /><path d="M36 45h28" className="stroke-fg-muted" strokeWidth="4" /></svg>),
  "rsvp": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="10" width="30" height="36" rx="8" className="fill-primary stroke-none" /><rect x="41" y="10" width="30" height="36" rx="8" className="fill-surface stroke-line" /><rect x="76" y="10" width="30" height="36" rx="8" className="fill-surface stroke-line" /><path d="m14 28 5 5 9-10" className="stroke-surface" strokeWidth="3.5" /><path d="M49 28q4-5 7 0t7 0" className="stroke-fg-muted" strokeWidth="3" /><path d="m86 23 10 10M96 23 86 33" className="stroke-fg-muted" strokeWidth="3" /></svg>),
  "zip-reveal": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6h96v44H8z" className="fill-accent stroke-none" /><path d="M8 6h96v22H66C44 28 30 16 8 14zM8 50h96V28H66C44 28 30 40 8 42z" className="fill-fg stroke-none" /><path d="M8 14c22 2 36 14 58 14h38M8 42c22-2 36-14 58-14" className="stroke-surface" strokeDasharray="1 5" /><rect x="61" y="22" width="14" height="12" rx="3" className="fill-primary stroke-none" /></svg>),
  "matchbox": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="28" y="24" width="56" height="28" rx="3" className="fill-surface stroke-line" /><rect x="22" y="4" width="68" height="30" rx="4" className="fill-accent stroke-none" /><path d="M22 28h68v6H22z" className="fill-fg stroke-none" /><path d="M42 16h28" className="stroke-fg" strokeWidth="5" /><path d="M40 43h32" className="stroke-line" /></svg>),
  "picture-reel": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 16q0-8 8-8h52q8 0 8 8v18q0 16-24 16H44q-24 0-24-16z" className="fill-primary stroke-none" /><rect x="34" y="17" width="40" height="22" rx="4" className="fill-surface stroke-none" /><path d="m37 37 10-11 9 7 7-6 9 10z" className="fill-fg-muted stroke-none" /><path d="M95 14v16" className="stroke-fg" strokeWidth="6" /></svg>),
  "rotary-dial": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="56" cy="28" r="24" className="fill-fg stroke-none" /><circle cx="56" cy="28" r="9" className="fill-primary stroke-none" /><g className="fill-surface stroke-none"><circle cx="69" cy="14" r="3.5" /><circle cx="60" cy="10" r="3.5" /><circle cx="50" cy="10" r="3.5" /><circle cx="42" cy="15" r="3.5" /><circle cx="38" cy="24" r="3.5" /><circle cx="38" cy="33" r="3.5" /><circle cx="43" cy="41" r="3.5" /><circle cx="52" cy="46" r="3.5" /></g></svg>),
  "abacus": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="10" y="5" width="92" height="46" rx="5" className="stroke-fg" strokeWidth="4" /><path d="M12 17h88M12 28h88M12 39h88" className="stroke-line" /><g stroke="none"><rect x="17" y="12" width="7" height="10" rx="3" className="fill-primary" /><rect x="26" y="12" width="7" height="10" rx="3" className="fill-primary" /><rect x="86" y="12" width="7" height="10" rx="3" className="fill-primary" /><rect x="17" y="23" width="7" height="10" rx="3" className="fill-accent" /><rect x="77" y="23" width="7" height="10" rx="3" className="fill-accent" /><rect x="86" y="23" width="7" height="10" rx="3" className="fill-accent" /><rect x="17" y="34" width="7" height="10" rx="3" className="fill-success" /><rect x="26" y="34" width="7" height="10" rx="3" className="fill-success" /><rect x="35" y="34" width="7" height="10" rx="3" className="fill-success" /></g></svg>),
  "typewriter": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M34 3h44v22H34z" className="fill-surface stroke-line" /><path d="M41 10h26M41 16h16" className="stroke-fg-muted" /><path d="M20 23h72" className="stroke-fg" strokeWidth="6" /><path d="M24 27h64l8 25H16z" className="fill-primary stroke-none" /><g className="fill-surface stroke-none"><circle cx="38" cy="35" r="3" /><circle cx="50" cy="35" r="3" /><circle cx="62" cy="35" r="3" /><circle cx="74" cy="35" r="3" /><circle cx="44" cy="44" r="3" /><circle cx="56" cy="44" r="3" /><circle cx="68" cy="44" r="3" /></g></svg>),
  "tear-pad": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M34 10h44v40H34z" className="fill-line stroke-none" /><path d="M34 10h44l6 38-42 5z" className="fill-accent stroke-none" transform="rotate(5 34 10)" /><path d="M42 24h26M43 32h18" className="stroke-fg" transform="rotate(5 34 10)" /><rect x="32" y="4" width="48" height="8" rx="2" className="fill-primary stroke-none" /></svg>),
  "wax-seal": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M56 4c7-1 10 4 15 5s10 6 9 13 5 9 3 15-7 8-9 13-10 6-16 7-10 3-15-1-10-3-13-9-4-9-2-16 4-11 9-16 11-10 19-11z" className="fill-primary stroke-none" /><circle cx="56" cy="30" r="15" className="stroke-surface" strokeOpacity=".6" /><path d="m50 23 6 8 6-8M56 31v7" className="stroke-surface" strokeWidth="3" /></svg>),
  "hourglass": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M38 7h36M38 49h36" className="stroke-fg" strokeWidth="5" /><path d="M42 9c0 12 12 13 12 19S42 35 42 47h28c0-12-12-13-12-19S70 21 70 9z" className="fill-surface stroke-line" /><path d="M46 16h20c-2 6-9 8-10 12-1-4-8-6-10-12zM45 46c1-6 7-8 11-8s10 2 11 8z" className="fill-accent stroke-none" /></svg>),
  "sliding-puzzle": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none"><rect x="33" y="5" width="14" height="14" rx="2" className="fill-primary" /><rect x="49" y="5" width="14" height="14" rx="2" className="fill-primary" /><rect x="65" y="5" width="14" height="14" rx="2" className="fill-accent" /><rect x="33" y="21" width="14" height="14" rx="2" className="fill-primary" /><rect x="65" y="21" width="14" height="14" rx="2" className="fill-accent" /><rect x="33" y="37" width="14" height="14" rx="2" className="fill-success" /><rect x="49" y="37" width="14" height="14" rx="2" className="fill-success" /><rect x="65" y="37" width="14" height="14" rx="2" className="fill-success" /></g></svg>),
  "tippy-text": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g className="stroke-fg" strokeWidth="4.5"><path d="M16 44V14h14M16 28h10" /><path d="M46 44V16M37 16h18" transform="rotate(16 46 44)" /><path d="M72 44V16h12M72 30h9" transform="rotate(34 72 44)" /></g><path d="M8 48h96" className="stroke-line" /></svg>),
  "roller-text": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 14h70v28H8z" className="fill-primary stroke-none" /><path d="M20 34V22h8M20 28h6M36 34V22M44 34V22l8 12V22" className="stroke-surface" strokeWidth="3.500" /><rect x="76" y="9" width="11" height="38" rx="4" className="fill-fg stroke-none" /><path d="M87 28h11v18" className="stroke-fg-muted" strokeWidth="3" /></svg>),
  "loupe": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="16" y="8" width="62" height="40" rx="4" className="fill-line stroke-none" /><path d="M18 46l18-18 14 12 10-8 16 14" className="stroke-success" /><circle cx="72" cy="26" r="17" className="fill-surface stroke-fg" strokeWidth="4" /><path d="M62 32l8-9 5 5 4-4 5 6" className="stroke-primary" strokeWidth="4" /></svg>),
  "contact-sheet": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="14" y="4" width="84" height="48" rx="5" className="fill-fg stroke-none" /><g className="fill-surface stroke-none"><rect x="21" y="10" width="20" height="15" rx="2" /><rect x="46" y="10" width="20" height="15" rx="2" /><rect x="71" y="10" width="20" height="15" rx="2" /><rect x="21" y="31" width="20" height="15" rx="2" /><rect x="46" y="31" width="20" height="15" rx="2" /><rect x="71" y="31" width="20" height="15" rx="2" /></g><ellipse cx="56" cy="17" rx="14" ry="11" className="stroke-accent" /><ellipse cx="81" cy="39" rx="14" ry="10" className="stroke-accent" /></svg>),
  "bank-card": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="26" y="8" width="60" height="40" rx="6" className="fill-primary stroke-none" /><rect x="33" y="22" width="11" height="9" rx="2" className="fill-accent stroke-none" /><path d="M33 40h22M71 40h8M66 16h13" className="stroke-on-primary" /></svg>),
  "live-card-form": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="34" y="3" width="44" height="26" rx="4" className="fill-primary stroke-none" /><path d="M40 20h22" className="stroke-on-primary" /><rect x="20" y="36" width="42" height="15" rx="4" className="fill-surface stroke-fg" /><rect x="68" y="36" width="24" height="15" rx="4" className="fill-surface stroke-line" /><path d="M28 40v7" className="stroke-primary" /></svg>),
  "card-wallet": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g className="stroke-none"><rect x="30" y="5" width="52" height="30" rx="5" className="fill-success" /><rect x="30" y="14" width="52" height="30" rx="5" className="fill-accent" /><rect x="30" y="23" width="52" height="30" rx="5" className="fill-primary" /></g><path d="M37 45h18M68 31h7" className="stroke-on-primary" /></svg>),
  "pay-sheet": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="32" y="4" width="48" height="48" rx="7" className="fill-surface stroke-line" /><path d="M40 14h14M40 22h20M66 22h6" className="stroke-line" /><path d="M40 30h12M62 30h10" className="stroke-fg" /><rect x="39" y="37" width="34" height="9" rx="4.5" className="fill-primary stroke-none" /></svg>),
  "express-checkout": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="18" y="7" width="36" height="14" rx="4" className="fill-fg stroke-none" /><rect x="58" y="7" width="36" height="14" rx="4" className="fill-primary stroke-none" /><path d="M18 30h26M68 30h26M54 30h4" className="stroke-line" /><rect x="18" y="38" width="76" height="12" rx="4" className="fill-surface stroke-line" /></svg>),
  "tap-to-pay": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="22" y="6" width="28" height="44" rx="6" className="fill-surface stroke-fg" /><circle cx="36" cy="26" r="7" className="fill-primary stroke-none" /><path d="M60 21q4 7 0 14M69 16q7 12 0 24M78 11q10 17 0 34" className="stroke-primary" /></svg>),
  "voice-orb": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g className="stroke-none"><path d="M56 3c7 0 8 5 14 7s11 5 11 12-1 8-2 13-5 12-12 13-7 5-13 4-8-5-14-7-10-7-9-14-2-8 1-14 6-6 11-8 6-6 13-6z" className="fill-accent" /><circle cx="56" cy="28" r="17" className="fill-success" /><circle cx="56" cy="28" r="10" className="fill-primary" /></g></svg>),
  "dictation-bar": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="26" cy="28" r="12" className="fill-primary stroke-none" /><path d="M26 23v6M22 28q4 7 8 0" className="stroke-on-primary" strokeWidth="2" /><path d="M46 25v6M53 20v16M60 13v30M67 22v12M74 16v24M81 24v8M88 21v14M95 26v4" className="stroke-primary" strokeWidth="3" /></svg>),
  "agent-plan": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M32 14v28" className="stroke-line" /><g className="stroke-none"><circle cx="32" cy="11" r="6" className="fill-success" /><circle cx="32" cy="28" r="6" className="fill-primary" /></g><circle cx="32" cy="45" r="5" className="fill-surface stroke-line" /><path d="M46 11h36M46 28h26" className="stroke-fg" /><path d="M46 45h32" className="stroke-line" /></svg>),
  "agent-crew": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="16" y="5" width="37" height="21" rx="5" className="fill-surface stroke-primary" /><rect x="59" y="5" width="37" height="21" rx="5" className="fill-surface stroke-line" /><rect x="16" y="31" width="37" height="21" rx="5" className="fill-surface stroke-line" /><rect x="59" y="31" width="37" height="21" rx="5" className="fill-surface stroke-line" /><g className="stroke-none"><rect x="21" y="10" width="10" height="10" rx="3" className="fill-primary" /><rect x="64" y="10" width="10" height="10" rx="3" className="fill-accent" /><rect x="21" y="36" width="10" height="10" rx="3" className="fill-accent" /><rect x="64" y="36" width="10" height="10" rx="3" className="fill-success" /></g></svg>),
  "picture-maker": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="32" y="4" width="48" height="48" rx="5" className="fill-line stroke-none" /><path d="M32 42q24-18 48 0v5a5 5 0 0 1-5 5H37a5 5 0 0 1-5-5z" className="fill-success stroke-none" /><circle cx="66" cy="17" r="6" className="fill-accent stroke-none" /><g className="fill-primary stroke-none"><path d="M32 4h8v8h-8zM48 4h8v8h-8zM40 12h8v8h-8zM32 20h8v8h-8zM72 28h8v8h-8zM48 28h8v8h-8zM64 44h8v8h-8z" /></g></svg>),
  "source-list": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M54 14h34M54 28h26M54 42h30" className="stroke-line" /><g className="stroke-none"><circle cx="34" cy="14" r="7" className="fill-primary" /><circle cx="34" cy="28" r="7" className="fill-accent" /><circle cx="34" cy="42" r="7" className="fill-success" /></g></svg>),
  "answer-actions": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10h68M22 20h50" className="stroke-line" /><rect x="22" y="33" width="11" height="13" rx="2" className="stroke-fg" /><path d="M50 40v7h-4v-7zM50 40l3-7c3 0 2 4 2 5h5l-2 9h-8" className="stroke-primary" /><path d="M88 36v5h-5M87 40a7 7 0 1 0 0 5" className="stroke-fg" /></svg>),
  "prompt-blanks": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 16h20M74 16h20M18 38h10M66 38h28" className="stroke-line" /><rect x="44" y="8" width="25" height="15" rx="3" className="fill-line stroke-none" /><path d="M44 23h25" className="stroke-primary" /><rect x="34" y="30" width="27" height="15" rx="3" className="fill-line stroke-none" /><path d="M34 45h27" className="stroke-primary" /></svg>),
  "assistant-dock": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="18" y="5" width="76" height="46" rx="6" className="fill-surface stroke-line" /><rect x="50" y="10" width="38" height="22" rx="5" className="fill-line stroke-none" /><path d="M56 17h20M56 24h13" className="stroke-fg" strokeWidth="2" /><circle cx="82" cy="42" r="7" className="fill-primary stroke-none" /></svg>),
  "sure-text": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 14h30M66 14h26M18 34h14" className="stroke-fg" /><path d="M54 14h6M40 34h40" className="stroke-fg" /><path d="M40 44q3.3-4 6.6 0t6.7 0 6.7 0 6.7 0 6.7 0 6.6 0" className="stroke-danger" /><path d="M54 23h.1M60 23h.1" className="stroke-primary" strokeWidth="3.5" /></svg>),
  "memory-list": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 13h42M22 28h34M22 43h46" className="stroke-fg" /><path d="M84 9l6 6-7 1zM80 25h10M85 22v0M82 25l1 7h4l1-7M84 39l6 6-7 1z" className="stroke-primary" strokeWidth="2" /></svg>),
  "tone-pad": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="33" y="5" width="46" height="46" rx="6" className="fill-surface stroke-line" /><path d="M33 34h46M50 5v46" className="stroke-primary" strokeWidth="1.5" /><circle cx="50" cy="34" r="6.5" className="fill-primary stroke-none" /></svg>),
  "light-table": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="12" y="4" width="88" height="48" rx="6" className="fill-surface stroke-fg" /><g className="stroke-none"><g transform="rotate(-9 34 26)"><rect x="22" y="16" width="24" height="19" rx="2" className="fill-line" /><rect x="26" y="20" width="16" height="11" className="fill-success" /></g><g transform="rotate(7 60 32)"><rect x="48" y="22" width="24" height="19" rx="2" className="fill-line" /><rect x="52" y="26" width="16" height="11" className="fill-primary" /></g><g transform="rotate(-4 82 22)"><rect x="71" y="11" width="22" height="19" rx="2" className="fill-line" /><rect x="75" y="15" width="14" height="11" className="fill-accent" /></g></g></svg>),
  "photo-mobile": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M56 2v7M24 13L56 8l32 5" className="stroke-fg" strokeWidth="2" /><ellipse cx="56" cy="13" rx="32" ry="4" className="stroke-fg" /><path d="M28 16v8M56 17v11M86 16v7" className="stroke-line" /><g className="stroke-none"><rect x="20" y="23" width="16" height="16" rx="2" className="fill-success" /><rect x="45" y="28" width="22" height="22" rx="2" className="fill-primary" /><rect x="78" y="22" width="16" height="16" rx="2" className="fill-accent" /></g></svg>),
  "photo-cube": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g strokeWidth="2" className="stroke-fg"><path d="M32 18l24-11 25 11-25 10z" className="fill-surface" /><path d="M32 18l24 10v24L32 40z" className="fill-primary" /><path d="M81 18L56 28v24l25-12z" className="fill-success" /></g></svg>),
  "broken-pane": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="22" y="5" width="68" height="46" rx="4" className="fill-line stroke-fg" /><path d="M58 26L34 7M58 26L52 6M58 26l22-20M58 26l31 6M58 26l14 24M58 26L46 50M58 26L23 34M50 19l5-5 9 4 3 10-6 7-9-2-4-7z" className="stroke-fg" strokeWidth="1.500" /></svg>),
  "candle": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g className="stroke-none"><ellipse cx="56" cy="49" rx="22" ry="5" className="fill-fg" /><rect x="47" y="22" width="18" height="27" rx="3" className="fill-line" /><path d="M56 3c2 6 6 8 6 12a6 6 0 0 1-12 0c0-4 4-6 6-12z" className="fill-accent" /></g><path d="M56 22v-4" className="stroke-fg" /></svg>),
  "snake-game": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="16" y="5" width="80" height="46" rx="6" className="fill-line stroke-fg" /><path d="M28 40h16V24h20v-8" className="stroke-success" strokeWidth="7" strokeLinecap="square" strokeLinejoin="miter" /><circle cx="82" cy="17" r="4" className="fill-accent stroke-none" /></svg>),
  "jelly-text": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g className="stroke-primary" strokeWidth="5"><path d="M26 42V20h12M26 31h9" /><path d="M46 42c-3-9 3-13 0-22 14 0 14 12 1 12M52 32c5 3 6 6 10 10" /><path d="M74 42V20M70 20c5-2 12 1 18-1" /></g></svg>),
  "sundial-text": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="20" cy="13" r="7" className="fill-accent stroke-none" /><path d="M48 16l22 22v14L48 30zM66 16l22 22v14L66 30z" className="fill-line stroke-none" /><path d="M48 30V14l8 9 8-9v16M76 30V14h9M76 22h7" className="stroke-fg" strokeWidth="5" /></svg>),
  "kaleidoscope": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none"><g transform="rotate(0 56 28)"><path d="M56 26l-7-12 7-10 7 10z" className="fill-accent" /><circle cx="68" cy="11" r="3.5" className="fill-success" /></g><g transform="rotate(60 56 28)"><path d="M56 26l-7-12 7-10 7 10z" className="fill-primary" /><circle cx="68" cy="11" r="3.5" className="fill-success" /></g><g transform="rotate(120 56 28)"><path d="M56 26l-7-12 7-10 7 10z" className="fill-accent" /><circle cx="68" cy="11" r="3.5" className="fill-success" /></g><g transform="rotate(180 56 28)"><path d="M56 26l-7-12 7-10 7 10z" className="fill-primary" /><circle cx="68" cy="11" r="3.5" className="fill-success" /></g><g transform="rotate(240 56 28)"><path d="M56 26l-7-12 7-10 7 10z" className="fill-accent" /><circle cx="68" cy="11" r="3.5" className="fill-success" /></g><g transform="rotate(300 56 28)"><path d="M56 26l-7-12 7-10 7 10z" className="fill-primary" /><circle cx="68" cy="11" r="3.5" className="fill-success" /></g></g></svg>),
  "spirograph": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g className="stroke-primary" strokeWidth="1.8"><ellipse cx="56" cy="28" rx="24" ry="9" transform="rotate(0 56 28)" /><ellipse cx="56" cy="28" rx="24" ry="9" transform="rotate(30 56 28)" /><ellipse cx="56" cy="28" rx="24" ry="9" transform="rotate(60 56 28)" /><ellipse cx="56" cy="28" rx="24" ry="9" transform="rotate(90 56 28)" /><ellipse cx="56" cy="28" rx="24" ry="9" transform="rotate(120 56 28)" /><ellipse cx="56" cy="28" rx="24" ry="9" transform="rotate(150 56 28)" /></g><circle cx="56" cy="28" r="25.500" className="stroke-line" /></svg>),
  "jellyfish": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M36 26c0-26 36-26 36 0-6 5-8 5-12 0-4 5-8 5-12 0-4 5-7 5-12 0z" className="fill-primary stroke-none" /><path d="M42 32c-4 8 4 12 0 21M54 32c4 8-4 12 0 21M66 32c-4 8 4 12 0 21" className="stroke-primary" /><path d="M88 16c0-10 14-10 14 0-4 3-10 3-14 0z" className="fill-accent stroke-none" /><path d="M92 20v12M98 20v12" className="stroke-accent" strokeWidth="1.800" /></svg>),
  "washing-line": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 10q54 10 108 0" className="stroke-fg-muted" /><path d="M20 13h7q4 4 8 0h7l8 7-5 6-3-2v20H20V24l-3 2-5-6z" className="fill-primary stroke-none" /><path d="M62 14h24v30H62z" className="fill-accent stroke-none" /><path d="M92 13h9v16h8v7H92z" className="fill-success stroke-none" /></svg>),
  "dandelions": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M38 54q-3-14 0-26" className="stroke-success" /><g className="stroke-fg-muted" strokeWidth="1.800"><path d="M38 26V8M34.500 11 38 8l3.500 3" transform="rotate(-150 38 26)" /><path d="M38 26V8M34.500 11 38 8l3.500 3" transform="rotate(-120 38 26)" /><path d="M38 26V8M34.500 11 38 8l3.500 3" transform="rotate(-90 38 26)" /><path d="M38 26V8M34.500 11 38 8l3.500 3" transform="rotate(-60 38 26)" /><path d="M38 26V8M34.500 11 38 8l3.500 3" transform="rotate(-30 38 26)" /><path d="M38 26V8M34.500 11 38 8l3.500 3" transform="rotate(0 38 26)" /><path d="M38 26V8M34.500 11 38 8l3.500 3" transform="rotate(30 38 26)" /><path d="M38 26V8M34.500 11 38 8l3.500 3" transform="rotate(60 38 26)" /><path d="M38 26V8M34.500 11 38 8l3.500 3" transform="rotate(90 38 26)" /><path d="M38 26V8M34.500 11 38 8l3.500 3" transform="rotate(120 38 26)" /><path d="M38 26V8M34.500 11 38 8l3.500 3" transform="rotate(150 38 26)" /></g><circle cx="38" cy="26" r="3" className="fill-accent stroke-none" /><g className="stroke-fg-muted" strokeWidth="1.800"><path d="M76 24V12M72 15l4-3 4 3M96 14V4M92.500 7 96 4l3.500 3" /></g></svg>),
  "hot-air-balloons": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M50 38C46 30 32 27 32 16a18 14 0 0 1 36 0c0 11-14 14-18 22z" className="fill-primary stroke-none" /><path d="M50 3c-9 0-9 24 0 34 9-10 9-34 0-34z" className="fill-accent stroke-none" /><rect x="45" y="43" width="10" height="8" rx="2" className="fill-fg stroke-none" /><path d="M46 38v5M54 38v5" className="stroke-fg-muted" strokeWidth="1.500" /><path d="M90 40c-2-5-9-6-9-12a9 7 0 0 1 18 0c0 6-7 7-9 12z" className="fill-success stroke-none" /><rect x="87.500" y="42" width="5" height="4" rx="1" className="fill-fg stroke-none" /></svg>),
  "toy-train": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 44h104" className="stroke-fg-muted" /><path d="M10 50h92" className="stroke-line" strokeDasharray="3 7" strokeWidth="4" /><g stroke="none"><rect x="10" y="26" width="24" height="13" rx="3" className="fill-accent" /><rect x="40" y="26" width="24" height="13" rx="3" className="fill-success" /><path d="M70 14h14v10h16q4 0 4 5v10H70z" className="fill-primary" /><rect x="91" y="15" width="6" height="9" className="fill-fg" /><rect x="74" y="18" width="7" height="7" rx="1" className="fill-surface" /></g><g className="fill-fg stroke-none"><circle cx="17" cy="41" r="3.500" /><circle cx="28" cy="41" r="3.500" /><circle cx="47" cy="41" r="3.500" /><circle cx="58" cy="41" r="3.500" /><circle cx="77" cy="41" r="3.500" /><circle cx="96" cy="41" r="3.500" /></g><circle cx="98" cy="7" r="3.500" className="fill-line stroke-none" /></svg>),
  "paper-sea": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M42 16 56 4l14 12z" className="fill-surface stroke-line" /><path d="M34 18l22 4 22-4-9 14H43z" className="fill-surface stroke-line" /><path d="M2 32q12-8 24 0t24 0 24 0 24 0 12 0v22H2z" className="fill-primary stroke-none" /><path d="M2 43q12-8 24 0t24 0 24 0 24 0 12 0" className="stroke-surface" /></svg>),
  "sand-garden": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g className="stroke-fg-muted" strokeWidth="1.800"><path d="M6 8q30 14 56 0t44 4M6 16q30 14 56 0t44 4M6 48h28M78 48h28" /><circle cx="56" cy="38" r="11" className="fill-surface" /><circle cx="56" cy="38" r="16" /></g><circle cx="56" cy="38" r="7" className="fill-fg stroke-none" /></svg>),
  "fireflies": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none" className="fill-primary"><circle cx="24" cy="18" r="9" opacity=".2" /><circle cx="24" cy="18" r="2.800" /><circle cx="48" cy="36" r="7" opacity=".2" /><circle cx="48" cy="36" r="2.800" /><circle cx="66" cy="14" r="10" opacity=".2" /><circle cx="66" cy="14" r="2.800" /><circle cx="90" cy="34" r="9" opacity=".2" /><circle cx="90" cy="34" r="2.800" /></g><g stroke="none" className="fill-fg-muted"><circle cx="38" cy="10" r="2" /><circle cx="78" cy="46" r="2" /><circle cx="14" cy="42" r="2" /></g></svg>),
  "night-windows": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none"><path d="M12 22h24v32H12zM40 8h30v46H40zM74 28l13-10 13 10v26H74z" className="fill-fg-muted" opacity=".55" /><rect x="17" y="28" width="5" height="7" className="fill-primary" /><rect x="26" y="28" width="5" height="7" className="fill-surface" /><rect x="17" y="40" width="5" height="7" className="fill-surface" /><rect x="26" y="40" width="5" height="7" className="fill-primary" /><rect x="45" y="14" width="5" height="7" className="fill-surface" /><rect x="53" y="14" width="5" height="7" className="fill-primary" /><rect x="61" y="14" width="5" height="7" className="fill-surface" /><rect x="45" y="26" width="5" height="7" className="fill-primary" /><rect x="53" y="26" width="5" height="7" className="fill-primary" /><rect x="61" y="26" width="5" height="7" className="fill-surface" /><rect x="45" y="38" width="5" height="7" className="fill-surface" /><rect x="53" y="38" width="5" height="7" className="fill-surface" /><rect x="61" y="38" width="5" height="7" className="fill-primary" /><rect x="79" y="33" width="5" height="7" className="fill-primary" /><rect x="90" y="33" width="5" height="7" className="fill-surface" /><rect x="79" y="44" width="5" height="7" className="fill-surface" /><rect x="90" y="44" width="5" height="7" className="fill-primary" /></g></svg>),
  "neon-sign": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="12" y="8" width="88" height="40" rx="8" className="fill-fg stroke-none" /><text x="56" y="36" textAnchor="middle" className="fill-none stroke-primary font-display text-[22px] font-bold" strokeWidth="1.600">open</text></svg>),
  "cut-letters": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g stroke="none" className="font-display text-[20px] font-extrabold" textAnchor="middle"><g transform="rotate(-7 26 28)"><path d="M13 13h26v30H13z" className="fill-accent" /><text x="26" y="35" className="fill-on-accent">C</text></g><g transform="rotate(5 56 28)"><path d="M43 12h26v31H43z" className="fill-fg" /><text x="56" y="34" className="fill-canvas">u</text></g><g transform="rotate(-3 86 28)"><path d="M73 14h26v29H73z" className="fill-primary" /><text x="86" y="35" className="fill-on-primary">T</text></g></g></svg>),
  "snow-globe": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="56" cy="24" r="20" className="fill-surface stroke-fg-muted" /><path d="M48 36V25l8-8 8 8v11z" className="fill-accent stroke-none" /><g stroke="none" className="fill-fg-muted"><circle cx="44" cy="18" r="1.800" /><circle cx="68" cy="16" r="1.800" /><circle cx="70" cy="28" r="1.800" /><circle cx="42" cy="28" r="1.800" /></g><path d="M40 41h32l5 11H35z" className="fill-primary stroke-none" /></svg>),
  "newtons-cradle": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M24 52V8h64v44" className="stroke-primary" /><path d="M44 8 28 34M50 8v31M60 8v31M70 8v31" className="stroke-fg-muted" strokeWidth="1.500" /><g stroke="none" className="fill-fg"><circle cx="27" cy="36" r="5" /><circle cx="50" cy="41" r="5" /><circle cx="60" cy="41" r="5" /><circle cx="70" cy="41" r="5" /></g></svg>),
  "flip-book": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="32" y="8" width="52" height="40" rx="3" className="fill-surface stroke-line" /><path d="M32 8 62 2v40l-30 6z" className="fill-surface stroke-fg-muted" /><path d="M32 8v40" className="stroke-primary" strokeWidth="5" /><circle cx="70" cy="28" r="6" className="fill-accent stroke-none" /></svg>),
  "shredder": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M40 4h32v18H40z" className="fill-surface stroke-fg-muted" /><path d="M46 11h20" className="stroke-line" /><rect x="26" y="20" width="60" height="13" rx="4" className="fill-fg stroke-none" /><path d="M42 36v14M49 36v17M56 36v13M63 36v17M70 36v14" className="stroke-primary" strokeWidth="4" strokeLinecap="butt" /></svg>),
  "card-form": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="16" y="6" width="80" height="44" rx="7" className="fill-surface stroke-line" /><path d="M16 17h80" className="stroke-fg" strokeWidth="7" strokeLinecap="butt" /><path d="M25 33h10M39 33h10M53 33h10M67 33h10" className="stroke-fg-muted" /><path d="M25 42h18" className="stroke-primary" /><circle cx="84" cy="41" r="4.5" className="fill-accent stroke-none" /></svg>),
  "payment-methods": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="12" y="4" width="88" height="21" rx="6" className="fill-surface stroke-line" /><rect x="12" y="31" width="88" height="21" rx="6" className="fill-surface stroke-line" /><circle cx="23" cy="14.5" r="4.5" className="stroke-primary" /><circle cx="23" cy="14.5" r="1.5" className="fill-primary stroke-primary" /><circle cx="23" cy="41.5" r="4.5" className="stroke-line" /><path d="M37 14.5h34M37 41.5h26" className="stroke-fg-muted" /><rect x="80" y="9.5" width="13" height="10" rx="3" className="fill-success stroke-none" /></svg>),
  "plan-usage": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 11h88M12 28h88M12 45h88" className="stroke-line" strokeWidth="7" /><path d="M12 11h40" className="stroke-primary" strokeWidth="7" /><path d="M12 28h74" className="stroke-accent" strokeWidth="7" /><path d="M12 45h88" className="stroke-danger" strokeWidth="7" /></svg>),
  "address-form": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="12" y="4" width="88" height="13" rx="4" className="fill-surface stroke-line" /><rect x="12" y="22" width="88" height="13" rx="4" className="fill-surface stroke-line" /><rect x="12" y="40" width="28" height="13" rx="4" className="fill-surface stroke-primary" /><rect x="46" y="40" width="54" height="13" rx="4" className="fill-surface stroke-line" /><path d="M19 10.5h30M19 28.5h44M19 46.5h12M53 46.5h22" className="stroke-fg-muted" /><path d="m88 9 3 3 3-3" className="stroke-fg" /></svg>),
  "invite-people": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="10" y="6" width="92" height="18" rx="6" className="fill-surface stroke-line" /><path d="M18 15h2" className="stroke-primary" /><rect x="10" y="33" width="44" height="16" rx="8" className="fill-sunken stroke-none" /><rect x="58" y="33" width="38" height="16" rx="8" className="fill-sunken stroke-none" /><path d="M18 41h20M66 41h14" className="stroke-fg" /><path d="m44 39 4 4m0-4-4 4M86 39l4 4m0-4-4 4" className="stroke-fg-muted" strokeWidth="2" /></svg>),
  "share-dialog": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="20" y="3" width="72" height="50" rx="8" className="fill-surface stroke-line" /><circle cx="33" cy="16" r="5" className="fill-primary stroke-none" /><circle cx="33" cy="30" r="5" className="fill-accent stroke-none" /><path d="M43 16h18M43 30h14M72 16h10M72 30h10" className="stroke-fg-muted" /><path d="M29 44h38" className="stroke-line" /><path d="M76 44h7" className="stroke-primary" strokeWidth="6" /></svg>),
  "role-permissions": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 12h22M10 28h28M10 44h18" className="stroke-fg-muted" /><g className="stroke-none"><rect x="50" y="6" width="12" height="12" rx="3.5" className="fill-primary" /><rect x="70" y="6" width="12" height="12" rx="3.5" className="fill-primary" /><rect x="90" y="6" width="12" height="12" rx="3.5" className="fill-line" /><rect x="50" y="22" width="12" height="12" rx="3.5" className="fill-primary" /><rect x="70" y="22" width="12" height="12" rx="3.5" className="fill-line" /><rect x="90" y="22" width="12" height="12" rx="3.5" className="fill-line" /><rect x="50" y="38" width="12" height="12" rx="3.5" className="fill-primary" /><rect x="70" y="38" width="12" height="12" rx="3.5" className="fill-primary" /><rect x="90" y="38" width="12" height="12" rx="3.5" className="fill-primary" /></g></svg>),
  "api-keys": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="10" y="14" width="92" height="28" rx="8" className="fill-surface stroke-line" /><circle cx="27" cy="28" r="6" className="stroke-primary" /><path d="M33 28h14m-5 0v5" className="stroke-primary" /><path d="M58 28h.1M66 28h.1M74 28h.1M82 28h.1M90 28h.1" className="stroke-fg" strokeWidth="5" /></svg>),
  "activity-log": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10v36" className="stroke-line" /><g className="stroke-none"><circle cx="20" cy="10" r="5.5" className="fill-primary" /><circle cx="20" cy="28" r="5.5" className="fill-accent" /><circle cx="20" cy="46" r="5.5" className="fill-success" /></g><path d="M34 10h38M34 28h28M34 46h34" className="stroke-fg-muted" /><path d="M90 10h12M90 28h12M90 46h12" className="stroke-line" /></svg>),
  "repeat-picker": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g className="stroke-none"><rect x="8" y="8" width="11" height="16" rx="4" className="fill-line" /><rect x="22" y="8" width="11" height="16" rx="4" className="fill-primary" /><rect x="36" y="8" width="11" height="16" rx="4" className="fill-line" /><rect x="50" y="8" width="11" height="16" rx="4" className="fill-primary" /><rect x="64" y="8" width="11" height="16" rx="4" className="fill-line" /><rect x="78" y="8" width="11" height="16" rx="4" className="fill-line" /><rect x="92" y="8" width="11" height="16" rx="4" className="fill-line" /></g><path d="M36 42a10 6 0 0 1 10-6h22m-4-4 4 4-4 4M76 42a10 6 0 0 1-10 6H44m4-4-4 4 4 4" className="stroke-fg-muted" /></svg>),
  "line-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M8 52H104M8 34H104M8 16H104" stroke="var(--yay-color-line)" strokeWidth="1.5" /><path d="M8 44C20 44 22 34 34 34S48 38 58 30 74 12 84 12 98 8 104 6" stroke="var(--yay-chart-1)" /><path d="M8 30C20 30 24 40 36 40S56 44 66 38 90 28 104 26" stroke="var(--yay-chart-2)" strokeDasharray="5 5" /><circle cx="58" cy="30" r="4.5" fill="var(--yay-chart-1)" stroke="var(--yay-color-surface)" strokeWidth="2" /></svg>),
  "waterfall-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28"><rect x="12" y="8" width="12" height="44" rx="2" fill="var(--yay-color-fg-muted)" /><rect x="28" y="8" width="12" height="12" rx="2" fill="var(--yay-chart-2)" /><rect x="44" y="20" width="12" height="16" rx="2" fill="var(--yay-chart-2)" /><rect x="60" y="22" width="12" height="14" rx="2" fill="var(--yay-chart-1)" /><rect x="76" y="22" width="12" height="8" rx="2" fill="var(--yay-chart-2)" /><rect x="92" y="30" width="12" height="22" rx="2" fill="var(--yay-color-fg-muted)" /></svg>),
  "candlestick-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28"><path d="M18 26V50" stroke="var(--yay-chart-1)" strokeWidth="2" /><rect x="14" y="32" width="8" height="12" rx="1.5" fill="var(--yay-color-surface)" stroke="var(--yay-chart-1)" strokeWidth="2" /><path d="M34 18V42" stroke="var(--yay-chart-1)" strokeWidth="2" /><rect x="30" y="22" width="8" height="14" rx="1.5" fill="var(--yay-color-surface)" stroke="var(--yay-chart-1)" strokeWidth="2" /><path d="M50 16V40" stroke="var(--yay-chart-2)" strokeWidth="2" /><rect x="46" y="22" width="8" height="12" rx="1.5" fill="var(--yay-chart-2)" stroke="var(--yay-chart-2)" strokeWidth="2" /><path d="M66 12V38" stroke="var(--yay-chart-1)" strokeWidth="2" /><rect x="62" y="16" width="8" height="14" rx="1.5" fill="var(--yay-color-surface)" stroke="var(--yay-chart-1)" strokeWidth="2" /><path d="M82 14V34" stroke="var(--yay-chart-2)" strokeWidth="2" /><rect x="78" y="20" width="8" height="8" rx="1.5" fill="var(--yay-chart-2)" stroke="var(--yay-chart-2)" strokeWidth="2" /><path d="M98 4V26" stroke="var(--yay-chart-1)" strokeWidth="2" /><rect x="94" y="8" width="8" height="12" rx="1.5" fill="var(--yay-color-surface)" stroke="var(--yay-chart-1)" strokeWidth="2" /></svg>),
  "forecast-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28"><path d="M62 26 104 4V34Z" fill="var(--yay-chart-1)" opacity=".22" /><path d="M10 46 24 38 38 40 50 28 62 26" fill="none" stroke="var(--yay-chart-1)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" /><path d="M62 26 104 17" stroke="var(--yay-chart-1)" strokeWidth="3" strokeDasharray="5 5" /><circle cx="62" cy="26" r="4" fill="var(--yay-chart-1)" /></svg>),
  "live-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28"><path d="M6 34 18 30 28 38 40 22 52 30 64 14 76 26 88 20 100 24V52H6Z" fill="var(--yay-chart-1)" opacity=".2" /><path d="M6 34 18 30 28 38 40 22 52 30 64 14 76 26 88 20 100 24" fill="none" stroke="var(--yay-chart-1)" strokeWidth="3" strokeLinejoin="round" /><circle cx="100" cy="24" r="8" fill="var(--yay-chart-1)" opacity=".25" /><circle cx="100" cy="24" r="4" fill="var(--yay-chart-1)" /></svg>),
  "mini-charts": (<svg viewBox="0 0 112 56" className="h-14 w-28"><g transform="translate(6 4)"><path d="M0 20H28" stroke="var(--yay-color-line)" strokeWidth="1.5" /><path d="M0 16 9 12 18 13 28 3" fill="none" stroke="var(--yay-chart-1)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /></g><g transform="translate(42 4)"><path d="M0 20H28" stroke="var(--yay-color-line)" strokeWidth="1.5" /><path d="M0 5 9 8 18 6 28 14" fill="none" stroke="var(--yay-chart-1)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /></g><g transform="translate(78 4)"><path d="M0 20H28" stroke="var(--yay-color-line)" strokeWidth="1.5" /><path d="M0 12 9 5 18 14 28 8" fill="none" stroke="var(--yay-chart-1)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /></g><g transform="translate(6 32)"><path d="M0 20H28" stroke="var(--yay-color-line)" strokeWidth="1.5" /><path d="M0 14 9 14 18 8 28 9" fill="none" stroke="var(--yay-chart-1)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /></g><g transform="translate(42 32)"><path d="M0 20H28" stroke="var(--yay-color-line)" strokeWidth="1.5" /><path d="M0 15 9 9 18 5 28 4" fill="none" stroke="var(--yay-chart-1)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /></g><g transform="translate(78 32)"><path d="M0 20H28" stroke="var(--yay-color-line)" strokeWidth="1.5" /><path d="M0 6 9 12 18 11 28 15" fill="none" stroke="var(--yay-chart-1)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /></g></svg>),
  "dumbbell-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28"><path d="M94 10H30" stroke="var(--yay-chart-1)" strokeOpacity=".4" strokeWidth="4" /><circle cx="94" cy="10" r="4.5" fill="var(--yay-color-surface)" stroke="var(--yay-color-fg-muted)" strokeWidth="2.5" /><circle cx="30" cy="10" r="5.5" fill="var(--yay-chart-1)" /><path d="M76 28H24" stroke="var(--yay-chart-1)" strokeOpacity=".4" strokeWidth="4" /><circle cx="76" cy="28" r="4.5" fill="var(--yay-color-surface)" stroke="var(--yay-color-fg-muted)" strokeWidth="2.5" /><circle cx="24" cy="28" r="5.5" fill="var(--yay-chart-1)" /><path d="M40 46H62" stroke="var(--yay-chart-1)" strokeOpacity=".4" strokeWidth="4" /><circle cx="40" cy="46" r="4.5" fill="var(--yay-color-surface)" stroke="var(--yay-color-fg-muted)" strokeWidth="2.5" /><circle cx="62" cy="46" r="5.5" fill="var(--yay-chart-1)" /></svg>),
  "rank-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28"><path d="M16 10C36 10 36 28 56 28S76 46 96 46" fill="none" stroke="var(--yay-color-line)" strokeWidth="4" strokeLinecap="round" /><circle cx="16" cy="10" r="5.5" fill="var(--yay-color-line)" /><circle cx="56" cy="28" r="5.5" fill="var(--yay-color-line)" /><circle cx="96" cy="46" r="5.5" fill="var(--yay-color-line)" /><path d="M16 28C36 28 36 10 56 10S76 28 96 28" fill="none" stroke="var(--yay-chart-2)" strokeWidth="4" strokeLinecap="round" /><circle cx="16" cy="28" r="5.5" fill="var(--yay-chart-2)" /><circle cx="56" cy="10" r="5.5" fill="var(--yay-chart-2)" /><circle cx="96" cy="28" r="5.5" fill="var(--yay-chart-2)" /><path d="M16 46H56C76 46 76 10 96 10" fill="none" stroke="var(--yay-chart-1)" strokeWidth="4" strokeLinecap="round" /><circle cx="16" cy="46" r="5.5" fill="var(--yay-chart-1)" /><circle cx="56" cy="46" r="5.5" fill="var(--yay-chart-1)" /><circle cx="96" cy="10" r="5.5" fill="var(--yay-chart-1)" /></svg>),
  "bullet-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28"><rect x="8" y="4" width="96" height="12" rx="3" fill="var(--yay-color-line)" /><rect x="8" y="7.5" width="64" height="5" rx="2" fill="var(--yay-chart-1)" /><rect x="82" y="3" width="3" height="14" rx="1.5" fill="var(--yay-color-fg)" /><rect x="8" y="22" width="96" height="12" rx="3" fill="var(--yay-color-line)" /><rect x="8" y="25.5" width="86" height="5" rx="2" fill="var(--yay-chart-1)" /><rect x="70" y="21" width="3" height="14" rx="1.5" fill="var(--yay-color-fg)" /><rect x="8" y="40" width="96" height="12" rx="3" fill="var(--yay-color-line)" /><rect x="8" y="43.5" width="48" height="5" rx="2" fill="var(--yay-chart-1)" /><rect x="58" y="39" width="3" height="14" rx="1.5" fill="var(--yay-color-fg)" /></svg>),
  "opinion-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28"><rect x="40" y="4" width="10" height="11" rx="2" fill="var(--yay-chart-2)" /><rect x="51" y="4" width="10" height="11" rx="2" fill="var(--yay-color-line)" /><rect x="62" y="4" width="40" height="11" rx="2" fill="var(--yay-chart-1)" /><rect x="26" y="22" width="22" height="11" rx="2" fill="var(--yay-chart-2)" /><rect x="49" y="22" width="14" height="11" rx="2" fill="var(--yay-color-line)" /><rect x="64" y="22" width="28" height="11" rx="2" fill="var(--yay-chart-1)" /><rect x="15" y="40" width="34" height="11" rx="2" fill="var(--yay-chart-2)" /><rect x="50" y="40" width="12" height="11" rx="2" fill="var(--yay-color-line)" /><rect x="63" y="40" width="14" height="11" rx="2" fill="var(--yay-chart-1)" /><path d="M56 0V56" stroke="var(--yay-color-fg)" strokeWidth="1.5" strokeDasharray="2 3" /></svg>),
  "sunburst-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28"><path d="M56.0,11.0A17,17 0 0 1 58.1,44.9L57.1,36.9A9,9 0 0 0 56.0,19.0Z" fill="var(--yay-chart-1)" opacity="1" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M58.1,44.9A17,17 0 0 1 39.8,22.7L47.4,25.2A9,9 0 0 0 57.1,36.9Z" fill="var(--yay-chart-2)" opacity="1" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M39.8,22.7A17,17 0 0 1 56.0,11.0L56.0,19.0A9,9 0 0 0 47.4,25.2Z" fill="var(--yay-chart-3)" opacity="1" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M56.0,2.0A26,26 0 0 1 81.9,29.6L73.0,29.1A17,17 0 0 0 56.0,11.0Z" fill="var(--yay-chart-1)" opacity="0.6" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M81.9,29.6A26,26 0 0 1 59.3,53.8L58.1,44.9A17,17 0 0 0 73.0,29.1Z" fill="var(--yay-chart-1)" opacity="0.6" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M59.3,53.8A26,26 0 0 1 32.5,39.1L40.6,35.2A17,17 0 0 0 58.1,44.9Z" fill="var(--yay-chart-2)" opacity="0.6" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M32.5,39.1A26,26 0 0 1 31.3,20.0L39.8,22.7A17,17 0 0 0 40.6,35.2Z" fill="var(--yay-chart-2)" opacity="0.6" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M31.3,20.0A26,26 0 0 1 43.5,5.2L47.8,13.1A17,17 0 0 0 39.8,22.7Z" fill="var(--yay-chart-3)" opacity="0.6" stroke="var(--yay-color-surface)" strokeWidth="1.5" /></svg>),
  "chord-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28"><path d="M58.6,7.2A21,21 0 0 1 73.7,16.7Q56,28 68.3,45.0A21,21 0 0 1 53.4,48.8Q56,28 58.6,7.2Z" fill="var(--yay-chart-1)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M76.0,21.5A21,21 0 0 1 76.0,34.5Q56,28 36.0,34.5A21,21 0 0 1 36.0,21.5Q56,28 76.0,21.5Z" fill="var(--yay-chart-2)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M49.5,48.0A21,21 0 0 1 39.8,41.4Q56,28 38.3,16.7A21,21 0 0 1 48.3,8.5Q56,28 49.5,48.0Z" fill="var(--yay-chart-3)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M56.0,1.0A27,27 0 0 1 81.1,37.9L76.5,36.1A22,22 0 0 0 56.0,6.0Z" fill="var(--yay-chart-1)" opacity="1" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M79.7,41.0A27,27 0 0 1 34.2,43.9L38.2,40.9A22,22 0 0 0 75.3,38.6Z" fill="var(--yay-chart-2)" opacity="1" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M32.3,41.0A27,27 0 0 1 52.6,1.2L53.2,6.2A22,22 0 0 0 36.7,38.6Z" fill="var(--yay-chart-3)" opacity="1" stroke="var(--yay-color-surface)" strokeWidth="1.5" /></svg>),
  "clock-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28"><path d="M56.0,17.2A10.8,10.8 0 0 1 61.4,18.6L59.5,21.9A7,7 0 0 0 56.0,21.0Z" fill="var(--yay-chart-1)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M61.0,19.4A9.9,9.9 0 0 1 64.6,23.0L62.1,24.5A7,7 0 0 0 59.5,21.9Z" fill="var(--yay-chart-1)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M66.9,21.7A12.6,12.6 0 0 1 68.6,28.0L63.0,28.0A7,7 0 0 0 62.1,24.5Z" fill="var(--yay-chart-1)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M74.0,28.0A18.0,18.0 0 0 1 71.6,37.0L62.1,31.5A7,7 0 0 0 63.0,28.0Z" fill="var(--yay-chart-1)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M74.7,38.8A21.6,21.6 0 0 1 66.8,46.7L59.5,34.1A7,7 0 0 0 62.1,31.5Z" fill="var(--yay-chart-1)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M65.9,45.1A19.799999999999997,19.799999999999997 0 0 1 56.0,47.8L56.0,35.0A7,7 0 0 0 59.5,34.1Z" fill="var(--yay-chart-1)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M56.0,48.7A20.700000000000003,20.700000000000003 0 0 1 45.6,45.9L52.5,34.1A7,7 0 0 0 56.0,35.0Z" fill="var(--yay-chart-1)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M44.3,48.3A23.4,23.4 0 0 1 35.7,39.7L49.9,31.5A7,7 0 0 0 52.5,34.1Z" fill="var(--yay-chart-1)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M32.6,41.5A27,27 0 0 1 29.0,28.0L49.0,28.0A7,7 0 0 0 49.9,31.5Z" fill="var(--yay-chart-1)" opacity="1" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M33.5,28.0A22.5,22.5 0 0 1 36.5,16.8L49.9,24.5A7,7 0 0 0 49.0,28.0Z" fill="var(--yay-chart-1)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M42.0,19.9A16.2,16.2 0 0 1 47.9,14.0L52.5,21.9A7,7 0 0 0 49.9,24.5Z" fill="var(--yay-chart-1)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /><path d="M49.7,17.1A12.6,12.6 0 0 1 56.0,15.4L56.0,21.0A7,7 0 0 0 52.5,21.9Z" fill="var(--yay-chart-1)" opacity="0.5" stroke="var(--yay-color-surface)" strokeWidth="1.5" /></svg>),
  "heat-grid": (<svg viewBox="0 0 112 56" className="h-14 w-28"><rect x="8" y="4.0" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.10" /><rect x="20" y="4.0" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.10" /><rect x="32" y="4.0" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.10" /><rect x="44" y="4.0" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.17" /><rect x="56" y="4.0" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.24" /><rect x="68" y="4.0" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.24" /><rect x="80" y="4.0" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.17" /><rect x="92" y="4.0" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.10" /><rect x="8" y="16.4" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.10" /><rect x="20" y="16.4" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.10" /><rect x="32" y="16.4" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.24" /><rect x="44" y="16.4" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.48" /><rect x="56" y="16.4" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.68" /><rect x="68" y="16.4" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.68" /><rect x="80" y="16.4" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.48" /><rect x="92" y="16.4" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.24" /><rect x="8" y="28.8" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.10" /><rect x="20" y="28.8" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.12" /><rect x="32" y="28.8" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.34" /><rect x="44" y="28.8" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.68" /><rect x="56" y="28.8" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.96" /><rect x="68" y="28.8" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.96" /><rect x="80" y="28.8" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.68" /><rect x="92" y="28.8" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.34" /><rect x="8" y="41.2" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.10" /><rect x="20" y="41.2" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.10" /><rect x="32" y="41.2" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.24" /><rect x="44" y="41.2" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.48" /><rect x="56" y="41.2" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.68" /><rect x="68" y="41.2" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.68" /><rect x="80" y="41.2" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.48" /><rect x="92" y="41.2" width="10.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.24" /></svg>),
  "cohort-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28"><rect x="14" y="4.0" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.95" /><rect x="31" y="4.0" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.62" /><rect x="48" y="4.0" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.45" /><rect x="65" y="4.0" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.32" /><rect x="82" y="4.0" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.24" /><rect x="14" y="16.4" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.95" /><rect x="31" y="16.4" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.62" /><rect x="48" y="16.4" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.45" /><rect x="65" y="16.4" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.32" /><rect x="14" y="28.8" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.95" /><rect x="31" y="28.8" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.62" /><rect x="48" y="28.8" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.45" /><rect x="14" y="41.2" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.95" /><rect x="31" y="41.2" width="15.5" height="10.9" rx="2.5" fill="var(--yay-chart-1)" opacity="0.62" /></svg>),
  "histogram": (<svg viewBox="0 0 112 56" className="h-14 w-28"><rect x="10" y="44" width="11.5" height="8" rx="2" fill="var(--yay-chart-1)" /><rect x="23" y="30" width="11.5" height="22" rx="2" fill="var(--yay-chart-1)" /><rect x="36" y="12" width="11.5" height="40" rx="2" fill="var(--yay-chart-1)" /><rect x="49" y="6" width="11.5" height="46" rx="2" fill="var(--yay-chart-1)" /><rect x="62" y="22" width="11.5" height="30" rx="2" fill="var(--yay-chart-1)" /><rect x="75" y="36" width="11.5" height="16" rx="2" fill="var(--yay-chart-1)" /><rect x="88" y="45" width="11.5" height="7" rx="2" fill="var(--yay-chart-1)" /><path d="M52 2V52" stroke="var(--yay-color-fg)" strokeWidth="2" strokeDasharray="2 4" strokeLinecap="round" /></svg>),
  "box-plot": (<svg viewBox="0 0 112 56" className="h-14 w-28"><path d="M36 11H102M36 7v8M102 7v8" stroke="var(--yay-chart-1)" strokeWidth="2" /><rect x="52" y="4" width="30" height="14" rx="3" fill="color-mix(in oklab, var(--yay-chart-1) 28%, var(--yay-color-surface))" stroke="var(--yay-chart-1)" strokeWidth="2" /><path d="M64 4v14" stroke="var(--yay-color-fg)" strokeWidth="3" /><path d="M20 29H70M20 25v8M70 25v8" stroke="var(--yay-chart-1)" strokeWidth="2" /><rect x="30" y="22" width="22" height="14" rx="3" fill="color-mix(in oklab, var(--yay-chart-1) 28%, var(--yay-color-surface))" stroke="var(--yay-chart-1)" strokeWidth="2" /><path d="M40 22v14" stroke="var(--yay-color-fg)" strokeWidth="3" /><path d="M8 47H44M8 43v8M44 43v8" stroke="var(--yay-chart-1)" strokeWidth="2" /><rect x="14" y="40" width="16" height="14" rx="3" fill="color-mix(in oklab, var(--yay-chart-1) 28%, var(--yay-color-surface))" stroke="var(--yay-chart-1)" strokeWidth="2" /><path d="M22 40v14" stroke="var(--yay-color-fg)" strokeWidth="3" /></svg>),
  "scatter-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v46h90" className="stroke-line" /><path d="M20 42 96 12" className="stroke-fg-muted" strokeWidth="1.5" strokeDasharray="4 4" /><g className="stroke-none"><circle cx="28" cy="36" r="4" fill="var(--yay-chart-1)" /><circle cx="46" cy="38" r="6" fill="var(--yay-chart-1)" /><circle cx="60" cy="24" r="8" fill="var(--yay-chart-2)" /><circle cx="78" cy="26" r="4" fill="var(--yay-chart-2)" /><circle cx="90" cy="12" r="6" fill="var(--yay-chart-1)" /></g></svg>),
  "radar-chart": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M56 3 79 16v25L56 53 33 41V16Z" className="stroke-line" /><path d="M56 15 68 21v14l-12 6-12-6V21Z" className="stroke-line" strokeWidth="1.5" /><path d="M56 7 74 19l-4 19-14 9-18-9 6-17Z" fill="var(--yay-chart-1)" fillOpacity=".3" stroke="var(--yay-chart-1)" /></svg>),
  treemap: (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><g className="stroke-none"><rect x="10" y="4" width="44" height="30" rx="4" fill="var(--yay-chart-1)" /><rect x="10" y="37" width="44" height="15" rx="4" fill="var(--yay-chart-1)" opacity=".6" /><rect x="57" y="4" width="26" height="26" rx="4" fill="var(--yay-chart-2)" /><rect x="86" y="4" width="16" height="26" rx="4" fill="var(--yay-chart-2)" opacity=".6" /><rect x="57" y="33" width="30" height="19" rx="4" fill="var(--yay-chart-3)" /><rect x="90" y="33" width="12" height="19" rx="4" fill="var(--yay-chart-3)" opacity=".6" /></g></svg>),
  "world-map": (<svg viewBox="0 0 112 56" className="h-14 w-28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M45.1 3.8h.1M48.2 3.8h.1M51.4 3.8h.1M73.5 3.8h.1M27.7 7h.1M30.9 7h.1M34 7h.1M62.5 7h.1M65.6 7h.1M68.8 7h.1M71.9 7h.1M75.1 7h.1M78.3 7h.1M81.4 7h.1M84.6 7h.1M87.7 7h.1M90.9 7h.1M26.1 10.1h.1M29.3 10.1h.1M32.4 10.1h.1M35.6 10.1h.1M38.8 10.1h.1M41.9 10.1h.1M54.6 10.1h.1M57.7 10.1h.1M60.9 10.1h.1M64 10.1h.1M67.2 10.1h.1M70.4 10.1h.1M73.5 10.1h.1M76.7 10.1h.1M79.8 10.1h.1M83 10.1h.1M86.2 10.1h.1M92.5 10.1h.1M56.1 13.3h.1M59.3 13.3h.1M68.8 13.3h.1M71.9 13.3h.1M75.1 13.3h.1M78.3 13.3h.1M81.4 13.3h.1M84.6 13.3h.1M87.7 13.3h.1M90.9 13.3h.1M54.6 16.4h.1M57.7 16.4h.1M64 16.4h.1M67.2 16.4h.1M70.4 16.4h.1M73.5 16.4h.1M76.7 16.4h.1M79.8 16.4h.1M83 16.4h.1M86.2 16.4h.1M24.5 19.6h.1M27.7 19.6h.1M53 19.6h.1M56.1 19.6h.1M59.3 19.6h.1M62.5 19.6h.1M65.6 19.6h.1M68.8 19.6h.1M71.9 19.6h.1M75.1 19.6h.1M78.3 19.6h.1M81.4 19.6h.1M84.6 19.6h.1M87.7 19.6h.1M26.1 22.8h.1M32.4 22.8h.1M51.4 22.8h.1M54.6 22.8h.1M57.7 22.8h.1M60.9 22.8h.1M64 22.8h.1M67.2 22.8h.1M70.4 22.8h.1M76.7 22.8h.1M83 22.8h.1M30.9 25.9h.1M37.2 25.9h.1M53 25.9h.1M56.1 25.9h.1M59.3 25.9h.1M62.5 25.9h.1M65.6 25.9h.1M78.3 25.9h.1M84.6 25.9h.1M35.6 29.1h.1M38.8 29.1h.1M54.6 29.1h.1M57.7 29.1h.1M60.9 29.1h.1M64 29.1h.1M67.2 29.1h.1M89.3 29.1h.1M34 32.2h.1M59.3 32.2h.1M62.5 32.2h.1M65.6 32.2h.1M84.6 32.2h.1M87.7 32.2h.1M94.1 32.2h.1M103.5 32.2h.1M60.9 35.4h.1M64 35.4h.1M89.3 35.4h.1M34 38.6h.1M37.2 38.6h.1M59.3 38.6h.1M62.5 38.6h.1M65.6 38.6h.1M68.8 38.6h.1M38.8 41.7h.1M60.9 41.7h.1M64 41.7h.1M37.2 44.9h.1M62.5 44.9h.1M38.8 48h.1M37.2 51.2h.1M97.2 51.2h.1" className="stroke-fg-muted" strokeWidth="2.2" /><path d="M21.4 7h.1M24.5 7h.1M24.5 13.3h.1M27.7 13.3h.1M30.9 13.3h.1M34 13.3h.1M37.2 13.3h.1M26.1 16.4h.1M29.3 16.4h.1M32.4 16.4h.1M37.2 32.2h.1M40.3 32.2h.1M35.6 35.4h.1M38.8 35.4h.1M41.9 35.4h.1M45.1 35.4h.1M40.3 38.6h.1M43.5 38.6h.1M90.9 38.6h.1M94.1 38.6h.1M41.9 41.7h.1M89.3 41.7h.1M92.5 41.7h.1M95.6 41.7h.1M40.3 44.9h.1M87.7 44.9h.1M90.9 44.9h.1M94.1 44.9h.1M92.5 48h.1" className="stroke-primary" strokeWidth="2.2" /></svg>),
  "tunnel": (<svg viewBox="0 0 112 56" className="h-14 w-28 text-fg/50" fill="none" stroke="currentColor" strokeWidth="1.4"><ellipse cx="56" cy="8" rx="50.0" ry="12.0" opacity="1.00" /><ellipse cx="56" cy="17" rx="39.5" ry="9.6" opacity="0.85" /><ellipse cx="56" cy="26" rx="29.0" ry="7.2" opacity="0.70" /><ellipse cx="56" cy="35" rx="18.5" ry="4.8" opacity="0.55" /><ellipse cx="56" cy="44" rx="8.0" ry="2.4" opacity="0.40" /><circle cx="48" cy="22" r="1.8" className="fill-primary stroke-none" /><circle cx="66" cy="12" r="2.2" className="fill-accent stroke-none" /><circle cx="58" cy="32" r="1.5" className="fill-success stroke-none" /></svg>),
  "cutting-mat": (
    <svg viewBox="0 0 112 56" className="h-14 w-28 text-fg/30" fill="none" stroke="currentColor" strokeWidth="1">
      {[14, 28, 42].map((y) => <path key={y} d={`M0 ${y} Q56 ${y + (y === 28 ? 0 : y < 28 ? -6 : 6)} 112 ${y}`} />)}
      {[16, 32, 48, 64, 80, 96].map((x) => <path key={x} d={`M${x} 0 Q${x + (x < 56 ? -5 : x > 56 ? 5 : 0)} 28 ${x} 56`} />)}
    </svg>
  ),
  "like-button": (<span className="flex items-center gap-1.5 rounded-pill border-2 border-edge bg-primary px-3 py-1.5 font-display text-sm font-bold text-on-primary shadow-sticker">♥ 1,300</span>),
  "emoji-reactions": (<div className="flex gap-1">{["🎉 12", "❤️ 8", "👀 3"].map((r, i) => <span key={r} className={`rounded-pill border-2 px-2 py-0.5 text-[10px] font-bold ${i ? "border-line bg-surface" : "-rotate-3 border-edge bg-accent text-on-accent"}`}>{r}</span>)}</div>),
  "hold-to-confirm": (<span className="relative overflow-hidden rounded-[10px] border-[3px] border-edge bg-surface px-4 py-2 font-display text-xs font-extrabold text-danger"><span className="absolute inset-y-0 start-0 w-3/5 bg-danger" /><span className="relative">Delete</span></span>),
  "generate-button": (<span className="relative overflow-hidden rounded-[10px] border-[3px] border-edge bg-ink px-3 py-2 font-display text-xs font-extrabold text-[#fff]"><span className="yay-holo-sheen absolute inset-0 opacity-50" /><span className="relative">✦ Generating…</span></span>),
  "slide-to-confirm": (<div className="relative h-9 w-36 rounded-pill border-2 border-edge bg-sunken"><span className="absolute inset-y-0 start-0 w-1/2 rounded-pill bg-success" /><span className="absolute start-[40%] top-0.5 grid size-7 place-items-center rounded-full border-2 border-[#fff] bg-primary text-[10px] text-on-primary">›</span></div>),
  "swap-panel": (<div className="flex w-28 flex-col gap-1"><span className="h-6 rounded-[6px] border-2 border-line bg-surface" /><span className="mx-auto -my-2.5 grid size-5 place-items-center rounded-full border-2 border-canvas bg-accent text-[9px]">⇅</span><span className="h-6 rounded-[6px] border-2 border-line bg-surface" /></div>),
  "image-compare": (<div className="relative h-14 w-28 overflow-hidden rounded-[8px] border-2 border-[#fff] shadow-sticker"><span className="absolute inset-0 bg-primary" /><span className="absolute inset-y-0 start-0 w-1/2 bg-line" /><span className="absolute inset-y-0 start-1/2 w-0.5 bg-[#fff]" /></div>),
  "time-scrubber": (<div className="relative h-4 w-32"><span className="absolute inset-x-0 top-1.5 h-1.5 rounded-pill bg-sunken" /><span className="absolute start-0 top-1.5 h-1.5 w-2/5 rounded-pill bg-primary" /><span className="absolute start-[38%] top-0 size-4 rounded-full border-2 border-[#fff] bg-primary" /></div>),
  "mood-slider": (<span className="grid size-12 rotate-6 place-items-center rounded-full border-[3px] border-[#fff] bg-success text-xl shadow-sticker">🙂</span>),
  "signature-pad": (<svg viewBox="0 0 120 50" className="h-12 w-28 rounded-[8px] border-2 border-dashed border-line bg-surface"><path d="M10 34c8-20 14-20 16-6s8-10 14-4 6 10 14 0 10-14 18 0 10 6 20-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>),
  "swipe-actions": (<div className="relative flex h-9 w-36 overflow-hidden rounded-[8px] border-2 border-line"><span className="flex-1 -translate-x-8 bg-surface px-2 text-[9px] leading-8">Mail from Ana</span><span className="absolute inset-y-0 end-0 w-8 bg-danger" /></div>),
  "todo-tower": (<div className="flex flex-col items-center">{["bg-primary", "bg-accent", "bg-success"].map((c, i) => <span key={c} className={`-mt-1 h-4 w-24 rounded-[4px] border-2 border-[#fff] shadow-sticker ${c}`} style={{ rotate: `${(i - 1) * 3}deg` }} />)}</div>),
  "context-meter": (<svg viewBox="0 0 36 36" className="size-10 -rotate-90"><circle cx="18" cy="18" r="15" fill="none" strokeWidth="4" className="stroke-fg/10" /><circle cx="18" cy="18" r="15" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-accent" strokeDasharray="94" strokeDashoffset="18" /></svg>),
  "voice-note": (<div className="flex items-center gap-1 rounded-pill border-2 border-line bg-surface px-1.5 py-1"><span className="grid size-5 place-items-center rounded-full bg-primary text-[8px] text-on-primary">▶</span>{[4, 8, 6, 10, 5, 9, 4, 7].map((h, i) => <span key={i} className={`w-0.5 rounded-full ${i < 3 ? "bg-primary" : "bg-fg/25"}`} style={{ height: h * 2 }} />)}</div>),
  "heat-map": (<div className="grid grid-flow-col grid-rows-5 gap-[2px]">{Array.from({ length: 40 }, (_, i) => <span key={i} className={`size-2 rounded-[2px] ${["bg-fg/10", "bg-success/40", "bg-success/70", "bg-success"][(i * 7) % 4]}`} />)}</div>),
  "huddle-card": (<div className="flex gap-1.5"><span className="size-7 rounded-full border-2 border-[#fff] bg-accent outline-2 outline-offset-1 outline-success" /><span className="size-7 rounded-full border-2 border-[#fff] bg-sky" /></div>),
  "folding-receipt": (<div className="flex w-16 flex-col">{[0, 1, 2].map((i) => <span key={i} className="h-4 border-2 border-b-0 border-line bg-surface last:border-b-2" style={{ transform: `perspective(80px) rotateX(${i % 2 ? -18 : 18}deg)` }} />)}</div>),
  "image-accordion": (<div className="flex h-12 w-32 gap-1">{["bg-primary grow-[4]", "bg-accent grow", "bg-success grow", "bg-sky grow"].map((c) => <span key={c} className={`basis-0 rounded-[4px] border-2 border-[#fff] ${c}`} />)}</div>),
  "eye-tracker": (<svg viewBox="0 0 100 100" className="size-12"><rect x="8" y="8" width="84" height="84" rx="26" fill="#fff" /><rect x="14" y="14" width="72" height="72" rx="21" fill="#ffc531" /><ellipse cx="38" cy="44" rx="11" ry="13" fill="#fff" stroke="#1d1a2b" strokeWidth="3" /><ellipse cx="62" cy="44" rx="11" ry="13" fill="#fff" stroke="#1d1a2b" strokeWidth="3" /><circle cx="42" cy="46" r="5.5" fill="#1d1a2b" /><circle cx="66" cy="46" r="5.5" fill="#1d1a2b" /><path d="M40 68c3 4 6.5 6 10 6s7-2 10-6" fill="none" stroke="#1d1a2b" strokeWidth="3.5" strokeLinecap="round" /></svg>),
  "flow-canvas": (<svg viewBox="0 0 120 50" className="h-12 w-28"><rect x="2" y="16" width="34" height="18" rx="5" className="fill-surface stroke-fg" strokeWidth="2" /><rect x="82" y="4" width="34" height="16" rx="5" className="fill-surface stroke-fg" strokeWidth="2" /><rect x="82" y="30" width="34" height="16" rx="5" className="fill-surface stroke-fg" strokeWidth="2" /><path d="M36 25C60 25 58 12 82 12M36 25C60 25 58 38 82 38" fill="none" className="stroke-fg/50" strokeWidth="2" /></svg>),
  particles: (<div className="relative h-12 w-28">{["left-2 top-6 bg-primary", "left-8 top-1 bg-accent", "left-14 top-8 bg-success", "left-20 top-3 bg-sky", "left-24 top-9 bg-berry"].map((c) => <span key={c} className={`absolute size-2 rounded-full ${c}`} />)}</div>),
  "ascii-wave": (<pre className="m-0 font-mono text-[8px] leading-[1.05] text-primary">{".:-=+*#%@%#*\n:-=+*#%@%#*+\n-=+*#%@%#*+="}</pre>),
  "device-scroll": (<div className="[perspective:200px]"><div className="h-12 w-24 rounded-t-[6px] border-[4px] border-ink bg-surface [transform:rotateX(25deg)]" /><div className="mx-auto h-1.5 w-28 rounded-b-[4px] bg-sunken" /></div>),
  "media-expand": (<div className="relative grid h-14 w-28 place-items-center rounded-[6px] border-2 border-dashed border-fg/25"><span className="h-8 w-14 -rotate-3 rounded-[6px] border-2 border-[#fff] bg-success shadow-sticker" /></div>),
  "scroll-morph": (<div className="flex items-center gap-2">{["rounded-full bg-primary", "rounded-[6px] bg-accent", "rounded-[50%_50%_12%_50%] bg-success"].map((c) => <span key={c} className={`size-8 border-2 border-[#fff] shadow-sticker ${c}`} />)}</div>),
  "floating-navbar": (<div className="flex w-36 items-center gap-1 rounded-pill border-2 border-edge bg-surface p-1 shadow-sticker"><span className="ms-1 text-[8px] font-bold">Holo</span><span className="ms-auto h-3 w-6 rounded-pill bg-primary" /></div>),
  dock: (<div className="flex items-end gap-1 rounded-[10px] border-2 border-edge bg-surface p-1">{["size-5 bg-primary", "size-7 bg-accent", "size-5 bg-success", "size-4 bg-sky"].map((c) => <span key={c} className={`rounded-[5px] border border-[#fff] ${c}`} />)}</div>),
  "prompt-input": (<div className="flex w-36 items-end gap-1 rounded-[10px] border-2 border-edge bg-surface p-1.5"><span className="flex-1 text-[8px] text-fg-muted">Ask anything…</span><span className="grid size-5 place-items-center rounded-full bg-primary text-[8px] text-on-primary">↑</span></div>),
  "streaming-text": (<p className="m-0 w-32 text-[9px] leading-snug">Here's a plan for your holo <span className="opacity-40">pack</span><span className="ms-0.5 inline-block h-2.5 w-1 bg-primary align-middle" /></p>),
  "thinking-panel": (<div className="flex w-32 items-center gap-1 rounded-[8px] border-2 border-dashed border-line px-2 py-1 text-[8px] font-semibold text-fg-muted"><span className="grid size-3 place-items-center rounded-full bg-accent text-[6px]">✦</span>Thinking…</div>),
  "suggestion-chips": (<div className="flex w-32 flex-wrap gap-1">{["Plan a pack", "Caption", "Holo?"].map((c, i) => <span key={c} className={`rounded-pill border-2 border-line bg-surface px-1.5 text-[8px] font-semibold ${i % 2 ? "rotate-2" : "-rotate-2"}`}>{c}</span>)}</div>),
  "tool-call-card": (<div className="flex w-32 items-center gap-1 rounded-[8px] border-2 border-line bg-surface p-1"><span className="grid size-4 place-items-center rounded-[4px] bg-sky text-[7px]">⚙</span><span className="flex-1 font-mono text-[7px] font-bold">search</span><span className="rounded-pill bg-success px-1 text-[6px] font-bold">Done</span></div>),
  kanban: (<div className="flex gap-1">{[2, 1, 3].map((n, i) => <div key={i} className="flex w-9 flex-col gap-0.5 rounded-[4px] bg-sunken p-0.5">{Array.from({ length: n }, (_, k) => <span key={k} className={`h-2.5 rounded-[2px] border border-line bg-surface ${i === 1 && k === 0 ? "-rotate-6 border-edge" : ""}`} />)}</div>)}</div>),
  "time-slot-picker": (<div className="grid grid-cols-3 gap-1">{["9:00", "10:30", "12:00", "14:00", "15:30", "17:00"].map((t, i) => <span key={t} className={`rounded-[4px] border-2 px-1 text-center text-[7px] font-bold ${i === 1 ? "-rotate-3 border-edge bg-primary text-on-primary" : i === 3 ? "border-dashed border-line line-through opacity-50" : "border-line bg-surface"}`}>{t}</span>)}</div>),
  "week-schedule": (<div className="grid w-32 grid-cols-5 gap-0.5">{Array.from({ length: 5 }, (_, d) => <div key={d} className="relative h-12 rounded-[2px] bg-sunken"><span className={`absolute inset-x-0.5 rounded-[2px] ${["bg-primary", "bg-sky", "bg-success", "bg-accent", "bg-berry"][d]}`} style={{ top: `${(d * 17) % 30}px`, height: 12 }} /></div>)}</div>),
  "device-frame": (<div className="flex items-end gap-2"><span className="h-14 w-7 rounded-[6px] border-[3px] border-ink bg-primary" /><span className="flex h-11 w-20 flex-col overflow-hidden rounded-[5px] border-2 border-edge bg-accent"><span className="h-2 bg-sunken" /></span></div>),
  "bento-grid": (<div className="grid w-28 grid-cols-3 grid-rows-2 gap-1"><span className="col-span-2 row-span-2 rounded-[5px] bg-primary" /><span className="rounded-[5px] bg-accent" /><span className="rounded-[5px] bg-success" /></div>),
  "logo-cloud": (<div className="grid w-32 grid-cols-3 gap-1 text-[7px] font-extrabold text-fg-muted">{["Paper Cat", "Holo", "Fern", "Tomato", "Owl", "Skates"].map((l) => <span key={l} className="text-center">{l}</span>)}</div>),
  "comparison-table": (<div className="grid w-32 grid-cols-4 gap-x-1 gap-y-0.5 text-[7px]"><span /><span className="font-bold">Free</span><span className="bg-accent/40 font-bold">Holo</span><span className="font-bold">Pro</span>{["Holo", "Shapes"].flatMap((f) => [<span key={f}>{f}</span>, <span key={`${f}1`}>—</span>, <span key={`${f}2`} className="bg-accent/20 text-success">✓</span>, <span key={`${f}3`} className="text-success">✓</span>])}</div>),
  sounds: (<div className="flex items-end gap-1">{[6, 14, 9, 18, 11, 7].map((h, i) => <span key={i} className={`w-2 rounded-full ${i % 2 ? "bg-accent" : "bg-primary"}`} style={{ height: h * 2 }} />)}<span className="ms-1 text-lg">🔊</span></div>),
  "donut-chart": (<svg viewBox="0 0 40 40" className="size-14 -rotate-90">{[[0, 45, 1], [47, 25, 2], [74, 16, 3], [92, 8, 4]].map(([o, l, c]) => <circle key={o} cx="20" cy="20" r="14" fill="none" strokeWidth="7" stroke={`var(--yay-chart-${c})`} strokeDasharray={`${(l! * 88) / 100} 88`} strokeDashoffset={-((o! * 88) / 100)} />)}</svg>),
  "pie-chart": (<svg viewBox="0 0 40 40" className="size-14">{[["M20,20 L20,3 A17,17 0 0 1 25.250,36.170 Z", 1], ["M20,20 L25.250,36.170 A17,17 0 0 1 3.830,14.750 Z", 2], ["M20,20 L3.830,14.750 A17,17 0 0 1 20,3 Z", 3]].map(([d, c]) => <path key={c} d={d as string} fill={`var(--yay-chart-${c})`} stroke="var(--yay-color-surface)" strokeWidth="1.500" />)}</svg>),
  "bar-list": (<div className="flex w-32 flex-col gap-1.5">{[100, 72, 44, 20].map((w) => <span key={w} className="flex h-3.5 items-center rounded-[4px] px-1.5" style={{ width: `${w}%`, background: "color-mix(in oklab, var(--yay-chart-1) 30%, transparent)" }}><span className="h-1 w-6 max-w-full rounded-full bg-fg" /></span>)}</div>),
  "bar-segment": (<div className="flex h-5 w-32 gap-0.5 overflow-hidden rounded-[6px]">{[[42, 1], [24, 2], [14, 3]].map(([w, c]) => <span key={c} style={{ width: `${w}%`, background: `var(--yay-chart-${c})` }} />)}<span className="flex-1 bg-line" /></div>),
  "dialog-host": (<MiniSticker className="flex w-36 flex-col gap-2 p-3"><span className="font-mono text-[9px] font-bold text-fg">await ask()</span>{ink("w-24")}<span className="flex justify-end gap-1.5"><span className="h-4 w-9 rounded-[6px] border-2 border-edge bg-surface shadow-sticker" /><span className="h-4 w-9 rounded-[6px] border-2 border-edge bg-primary shadow-sticker" /></span></MiniSticker>),
  "radial-rings": (<svg viewBox="0 0 40 40" className="size-14 -rotate-90">{[[16, 0.8, 1], [11, 0.6, 2], [6, 0.9, 3]].map(([r, p, c]) => { const l = 2 * Math.PI * r!; return <circle key={r} cx="20" cy="20" r={r} fill="none" strokeWidth="4" strokeLinecap="round" stroke={`var(--yay-chart-${c})`} strokeDasharray={`${(l * p!).toFixed(1)} ${l.toFixed(1)}`} />; })}</svg>),
  gauge: (<svg viewBox="0 0 60 34" className="h-10 w-20"><path d="M6 30 A24 24 0 0 1 18 9" fill="none" stroke="var(--yay-color-danger)" strokeWidth="6" opacity=".4" /><path d="M20 8 A24 24 0 0 1 40 8" fill="none" stroke="var(--yay-color-accent)" strokeWidth="6" /><path d="M42 9 A24 24 0 0 1 54 30" fill="none" stroke="var(--yay-color-success)" strokeWidth="6" opacity=".4" /><line x1="30" y1="30" x2="36" y2="12" className="stroke-fg" strokeWidth="3" strokeLinecap="round" /></svg>),
  "funnel-chart": (<div className="flex w-28 flex-col items-center gap-1">{[100, 70, 45, 28].map((w) => <span key={w} className="h-3 rounded-[3px]" style={{ width: `${w}%`, background: "var(--yay-chart-1)" }} />)}</div>),
  "sankey-chart": (<svg viewBox="0 0 80 40" className="h-12 w-28"><path d="M8 4 C40 4 40 2 72 2 L72 16 C40 16 40 20 8 20 Z" fill="var(--yay-chart-1)" opacity=".4" /><path d="M8 22 C40 22 40 20 72 20 L72 38 C40 38 40 36 8 36 Z" fill="var(--yay-chart-2)" opacity=".4" /><rect x="4" y="4" width="4" height="32" className="fill-fg" /><rect x="72" y="2" width="4" height="14" className="fill-fg" /><rect x="72" y="20" width="4" height="18" className="fill-fg" /></svg>),
  sparkline: (<svg viewBox="0 0 96 28" className="h-8 w-28"><path d="M2,22 L18,16 L34,19 L50,12 L66,14 L82,6 L94,4" fill="none" stroke="var(--yay-chart-1)" strokeWidth="2" strokeLinejoin="round" /><circle cx="94" cy="4" r="3" fill="var(--yay-chart-1)" /></svg>),
  "bottom-sheet": (
    <div className="relative h-24 w-40 overflow-hidden rounded-[10px] bg-[rgb(var(--yay-shadow-ink)/0.12)]">
      <div className="absolute inset-x-2 bottom-0 flex h-14 flex-col items-center gap-1.5 rounded-t-[12px] border-x-[3px] border-t-[3px] border-edge bg-surface px-3 pt-1.5 shadow-sticker-lift">
        <span className="h-1 w-8 rounded-pill bg-line" />
        <span className="flex w-full flex-col gap-1">{ink("w-14")}{ink("w-20", "bg-fg-muted/50")}</span>
      </div>
    </div>
  ),
  "date-time-input": (
    <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold">
      <span className="rounded-[8px] border-2 border-edge bg-surface px-2 py-1 shadow-sticker">28/11/2026</span>
      <span className="rounded-[8px] border-2 border-edge bg-surface px-2 py-1 shadow-sticker">14:05</span>
    </div>
  ),
  "form-layout": (
    <div className="flex w-40 flex-col gap-2">
      <div className="flex gap-2"><span className="flex w-12 flex-col gap-1">{ink("w-10")}{ink("w-12", "bg-fg-muted/50")}</span><span className="flex flex-1 flex-col gap-1"><span className="h-3 rounded-[5px] border-2 border-edge bg-surface" /><span className="h-3 rounded-[5px] border-2 border-edge bg-surface" /></span></div>
      <span className="border-t-2 border-dashed border-line" />
      <span className="ms-auto rounded-pill border-2 border-edge bg-primary px-3 py-0.5 text-[9px] font-bold text-on-primary">Save</span>
    </div>
  ),
  token: (
    <p className="w-40 text-[12px] leading-relaxed">Hi <span className="rounded-[6px] border-2 border-edge/80 bg-sky/70 px-1 font-semibold">@Amy</span>, your order <span className="rounded-[6px] border-2 border-edge/80 bg-accent/60 px-1 font-mono text-[10px] font-semibold">{"{id}"}</span> shipped</p>
  ),
  "overflow-list": (
    <div className="flex items-center gap-1">
      <Tag size="sm">Red</Tag>
      <Tag size="sm">Blue</Tag>
      <span className="rounded-pill border-2 border-dashed border-line px-2 py-0.5 text-[10px] font-bold">+3 more</span>
    </div>
  ),
  markdown: (
    <div className="flex w-40 gap-2 font-mono text-[10px] leading-tight">
      <span className="flex flex-col text-fg-muted"><span># Hi</span><span>**bold**</span><span>- list</span></span>
      <span className="text-fg-muted">→</span>
      <span className="flex flex-col"><b className="font-display text-sm">Hi</b><b>bold</b><span>★ list</span></span>
    </div>
  ),
  citation: (
    <p className="w-36 text-[12px] leading-relaxed">Parks close at dusk.<span className="relative -top-1.5 ms-0.5 inline-grid size-4 place-items-center rounded-full border-2 border-edge bg-accent text-[8px] font-extrabold text-on-accent">1</span> Dogs on leads.<span className="relative -top-1.5 ms-0.5 inline-grid size-4 place-items-center rounded-full border-2 border-edge bg-accent text-[8px] font-extrabold text-on-accent">2</span></p>
  ),
  timestamp: (
    <span className="rounded-[8px] border-2 border-dashed border-line px-2.5 py-1 text-[13px] font-semibold tabular-nums">5 minutes ago</span>
  ),
  outline: (
    <div className="flex w-32 flex-col border-s-2 border-dashed border-line text-[11px]">
      <span className="ps-3 text-fg-muted">Intro</span>
      <span className="relative ps-3 font-bold"><span className="absolute -start-[4px] top-0.5 h-3 w-1.5 rounded-pill bg-primary" />Setup</span>
      <span className="ps-5 text-fg-muted">Keys</span>
      <span className="ps-3 text-fg-muted">FAQ</span>
    </div>
  ),
  "invoice-view": (
    <div className="flex w-32 flex-col gap-1 rounded-[6px] border-2 border-line bg-surface p-2 text-[7px]">
      <span className="flex justify-between font-display text-[10px] font-extrabold">Invoice<span className="rounded-pill bg-danger px-1 text-[6px] text-on-danger">! Overdue</span></span>
      {[0, 1, 2].map((i) => <span key={i} className="flex justify-between border-b border-line pb-0.5">{ink(i === 1 ? "w-10" : "w-14", "bg-fg-muted/50")}<span className="font-bold">$40</span></span>)}
      <span className="flex justify-between border-t-2 border-fg pt-0.5 font-bold">Total<span>$244</span></span>
    </div>
  ),
  "line-items-editor": (
    <div className="flex w-36 flex-col gap-1 text-[8px]">
      {["Design", "Print run"].map((l) => <span key={l} className="grid grid-cols-[1fr_1.2rem_2rem] gap-1"><span className="rounded-[3px] border border-line px-1">{l}</span><span className="rounded-[3px] border border-line text-center">1</span><span className="rounded-[3px] border border-line text-end">40</span></span>)}
      <span className="self-start rounded-pill border border-dashed border-line px-1.5">+ Add a line</span>
    </div>
  ),
  "story-viewer": (
    <div className="flex gap-1.5">
      {["from-[#ff9a8b] to-[#ffd36e]", "from-[#a0c4ff] to-[#bdb2ff]", "from-line to-line"].map((g, i) => (
        <span key={i} className={`grid size-9 place-items-center rounded-full bg-gradient-to-tr p-[2px] ${g}`}><span className="grid size-full place-items-center rounded-full border-2 border-canvas bg-sunken text-[9px] font-bold">{["SL", "MC", "AM"][i]}</span></span>
      ))}
    </div>
  ),
  "post-card": (
    <div className="flex w-28 flex-col gap-1 rounded-[6px] border-2 border-line bg-surface p-1.5 text-[7px]">
      <span className="flex items-center gap-1 font-bold"><span className="size-3 rounded-full bg-chart-2" />Mia Chen</span>
      <span className="grid h-12 place-items-center rounded-[4px] bg-gradient-to-br from-[#ffd6a5] to-[#ffadad] text-lg">🦊</span>
      <span className="flex gap-1.5 font-bold"><span className="text-danger">♥</span>1.2K<span>💬</span></span>
    </div>
  ),
  "seat-picker": (
    <div className="flex flex-col items-center gap-1">
      <span className="h-1 w-20 rounded-b-full bg-fg/40" />
      {["aaxa_aa", "aaaa_xa", "wa✓✓_aa"].map((r, i) => (
        <span key={i} className="flex gap-0.5">{[...r].map((c, j) => c === "_" ? <span key={j} className="w-1.5" /> : <span key={j} className={`grid size-3 place-items-center rounded-t-[3px] border text-[6px] ${c === "x" ? "border-line bg-sunken" : c === "✓" ? "border-primary bg-primary text-on-primary" : "border-line"}`}>{c === "✓" ? "✓" : c === "w" ? "♿" : ""}</span>)}</span>
      ))}
    </div>
  ),
  "audio-player": (
    <div className="flex w-36 items-center gap-1.5 rounded-pill border-2 border-line bg-surface p-1">
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[7px] text-on-primary">▶</span>
      <span className="flex h-5 flex-1 items-center gap-[2px]">{[3, 6, 9, 5, 8, 12, 7, 4, 9, 6, 10, 5, 3, 7].map((h, i) => <span key={i} className={`w-[3px] rounded-full ${i < 5 ? "bg-primary" : "bg-fg/30"}`} style={{ height: h * 1.5 }} />)}</span>
    </div>
  ),
  "sleep-chart": (
    <div className="flex h-12 w-36 items-end gap-[1px]">
      {[2, 1, 2, 3, 0, 2, 1, 3, 2, 3].map((lvl, i) => <span key={i} className={`flex-1 rounded-[2px] ${["bg-accent", "bg-chart-3", "bg-chart-2", "bg-chart-1"][lvl]}`} style={{ height: `${25 + (3 - lvl) * 0 + lvl * 25}%` }} />)}
    </div>
  ),
  "nutrition-bars": (
    <div className="flex w-32 flex-col gap-1 text-[7px] font-semibold">
      {[["Protein", 75, false], ["Carbs", 60, false], ["Fat", 100, true]].map(([l, w, over]) => (
        <span key={String(l)} className="flex flex-col gap-0.5">{l}<span className="h-1.5 overflow-hidden rounded-pill bg-sunken"><span className={`block h-full rounded-pill ${over ? "bg-danger bg-[repeating-linear-gradient(45deg,transparent_0_2px,rgb(255_255_255/.5)_2px_4px)]" : "bg-success"}`} style={{ width: `${w}%` }} /></span></span>
      ))}
    </div>
  ),
  "uptime-bars": (
    <div className="flex w-36 flex-col gap-1 text-[7px] font-semibold">
      <span className="flex justify-between">Website<span className="text-fg-muted">99.9%</span></span>
      <span className="flex h-4 gap-[1.5px]">{Array.from({ length: 24 }, (_, i) => <span key={i} className={`flex-1 rounded-[1px] ${i === 8 ? "bg-danger" : i === 17 ? "bg-accent" : "bg-success"}`} />)}</span>
    </div>
  ),
  "incident-timeline": (
    <div className="flex w-32 flex-col gap-1 border-s-2 border-line ps-2 text-[7px]">
      {[["Resolved", "bg-success"], ["Monitoring", "bg-chart-2"], ["Investigating", "bg-accent"]].map(([l, c]) => <span key={l} className="relative flex items-center gap-1 font-semibold"><span className={`absolute -start-[11px] size-2 rounded-full ${c}`} />{l}</span>)}
    </div>
  ),
  "onboarding-checklist": (
    <div className="flex w-32 flex-col gap-1 text-[7px] font-semibold">
      <span className="h-1.5 rounded-pill bg-sunken"><span className="block h-full w-1/3 rounded-pill bg-success" /></span>
      {[["Add your logo", true], ["Add a product", false], ["Connect payments", false]].map(([l, d]) => <span key={String(l)} className="flex items-center gap-1"><span className={`grid size-2.5 place-items-center rounded-full border text-[5px] ${d ? "border-success bg-success text-on-success" : "border-line"}`}>{d ? "✓" : ""}</span><span className={d ? "text-fg-muted line-through" : ""}>{l}</span></span>)}
    </div>
  ),
  "bento-card": (
    <div className="grid w-32 grid-cols-3 gap-1">
      <span className="col-span-2 h-8 rounded-[4px] border-2 border-line bg-surface" />
      <span className="h-8 rounded-[4px] bg-accent" />
      <span className="h-6 rounded-[4px] bg-[#1d1a2b]" />
      <span className="col-span-2 h-6 rounded-[4px] bg-primary" />
    </div>
  ),
  "comment-thread": (
    <div className="flex w-32 flex-col gap-1.5 text-[7px]">
      <span className="flex gap-1"><span className="size-3 shrink-0 rounded-full bg-chart-2" /><span className="flex flex-1 flex-col gap-0.5">{ink("w-20")}{ink("w-14", "bg-fg-muted/50")}</span></span>
      <span className="ms-2 flex gap-1 border-s-2 border-dashed border-line ps-2"><span className="size-3 shrink-0 rounded-full bg-success" /><span className="flex flex-1 flex-col gap-0.5">{ink("w-14")}{ink("w-10", "bg-fg-muted/50")}</span></span>
      <span className="flex gap-1"><span className="size-3 shrink-0 rounded-full bg-primary" /><span className="flex flex-1 flex-col gap-0.5">{ink("w-16")}</span></span>
    </div>
  ),
  "notification-center": (
    <div className="relative flex flex-col items-end gap-1">
      <span className="relative grid size-7 place-items-center rounded-full border-2 border-line bg-surface text-xs">🔔<span className="absolute -end-1 -top-1 grid size-3.5 place-items-center rounded-full bg-primary text-[7px] font-bold text-on-primary">2</span></span>
      <span className="flex w-28 flex-col gap-1 rounded-[6px] border-2 border-line bg-surface p-1.5">{[0, 1].map((i) => <span key={i} className="flex items-center gap-1">{ink(i ? "w-14" : "w-20")}<span className="ms-auto size-1.5 rounded-full bg-primary" /></span>)}</span>
    </div>
  ),
  poll: (
    <div className="flex w-32 flex-col gap-1 text-[7px] font-semibold">
      {[["Toast", 42, true], ["Fox", 33, false], ["Moon", 25, false]].map(([l, p, me]) => <span key={String(l)} className="relative overflow-hidden rounded-[4px] border border-line px-1 py-0.5"><span className={`absolute inset-y-0 start-0 ${me ? "bg-primary/25" : "bg-sunken"}`} style={{ width: `${p}%` }} /><span className="relative flex justify-between">{me ? "✓ " : ""}{l}<span>{p}%</span></span></span>)}
    </div>
  ),
  leaderboard: (
    <div className="flex w-32 flex-col gap-1 text-[7px] font-semibold">
      {[["🥇", "Nora", 1840], ["🥈", "Mia", 1610], ["🥉", "Sam", 1595]].map(([m, n, s]) => <span key={String(n)} className="flex items-center gap-1 rounded-[4px] border border-line px-1 py-0.5"><span>{m}</span>{n}<span className="ms-auto font-extrabold">{s}</span></span>)}
    </div>
  ),
  "cookie-consent": (
    <div className="flex w-32 flex-col gap-1 rounded-[6px] border-2 border-line bg-surface p-1.5 text-[7px]">
      <span className="font-bold">🍪 Cookies, your call</span>
      {ink("w-24", "bg-fg-muted/50")}
      <span className="flex gap-1"><span className="rounded-pill bg-primary px-1.5 text-on-primary">Accept all</span><span className="rounded-pill bg-primary px-1.5 text-on-primary">Only needed</span></span>
    </div>
  ),
  "ingredient-list": (
    <div className="flex w-32 flex-col gap-1 text-[7px]">
      <span className="flex items-center justify-end gap-1 font-bold"><span className="grid size-3 place-items-center rounded-full border border-line">−</span>4 servings<span className="grid size-3 place-items-center rounded-full border border-line">+</span></span>
      {[["1 cup", "lentils", true], ["¾", "lemon", false], ["2", "carrots", false]].map(([a, n, d]) => <span key={String(n)} className="flex items-center gap-1 border-b border-dashed border-line pb-0.5"><span className={`size-2 rounded-[2px] border ${d ? "border-success bg-success" : "border-line"}`} /><span className={d ? "text-fg-muted line-through" : ""}><b>{a}</b> {n}</span></span>)}
    </div>
  ),
  "habit-grid": (
    <div className="flex flex-col gap-0.5">
      {[[1, 1, 1, 0, 1, 1, 0], [0, 1, 0, 1, 1, 0, 1], [1, 1, 1, 1, 1, 1, 1]].map((r, i) => <span key={i} className="flex gap-0.5">{r.map((on, j) => <span key={j} className={`size-3.5 rounded-[3px] border ${on ? "border-success bg-success" : "border-line bg-surface"}`} />)}</span>)}
    </div>
  ),
  "boarding-pass": (
    <div className="flex w-36 overflow-hidden rounded-[6px] border-2 border-line bg-surface text-[7px]">
      <span className="flex flex-1 flex-col gap-0.5 p-1.5"><span className="font-bold">✈ LEMON AIR</span><span className="flex items-center gap-1 font-display text-[11px] font-extrabold">EVN<span className="h-0 flex-1 border-t border-dashed border-line" />TBS</span><span className="text-fg-muted">Seat 14C · Gate B7</span></span>
      <span className="grid w-9 place-items-center border-s-2 border-dashed border-line bg-sunken"><span className="grid size-6 grid-cols-3 gap-[1px]">{[1, 0, 1, 0, 1, 1, 1, 1, 0].map((b, i) => <span key={i} className={b ? "bg-fg" : ""} />)}</span></span>
    </div>
  ),
  "review-summary": (
    <div className="flex items-center gap-2">
      <span className="flex flex-col items-center"><span className="font-display text-xl font-extrabold leading-none">4.7</span><span className="text-[8px] text-accent">★★★★★</span></span>
      <span className="flex w-20 flex-col gap-0.5">{[78, 17, 4, 1, 1].map((w, i) => <span key={i} className="flex items-center gap-1 text-[6px]">{5 - i}<span className="h-1 flex-1 rounded-pill bg-sunken"><span className="block h-full rounded-pill bg-accent" style={{ width: `${w}%` }} /></span></span>)}</span>
    </div>
  ),
  "weather-card": (
    <div className="flex w-32 flex-col gap-1 rounded-[6px] border-2 border-line bg-surface p-1.5 text-[7px]">
      <span className="flex items-center justify-between"><span className="font-display text-lg font-extrabold leading-none">9°</span><span className="text-lg leading-none">⛅</span></span>
      {[["Sat", "🌧️", 30, 60], ["Sun", "☀️", 10, 80]].map(([d, e, a, b]) => <span key={String(d)} className="flex items-center gap-1"><span className="w-4">{d}</span>{e}<span className="relative h-1 flex-1 rounded-pill bg-sunken"><span className="absolute inset-y-0 rounded-pill bg-gradient-to-r from-sky to-accent" style={{ left: `${a}%`, right: `${100 - Number(b)}%` }} /></span></span>)}
    </div>
  ),
  "expense-split": (
    <div className="flex w-32 flex-col gap-1 text-[7px] font-semibold">
      {[["Amy", "+€60", "text-success"], ["Sam", "−€15", "text-danger"], ["Mia", "−€45", "text-danger"]].map(([n, v, c]) => <span key={n} className="flex items-center gap-1 rounded-[4px] border border-line px-1 py-0.5"><span className="size-2.5 rounded-full bg-chart-2" />{n}<span className={`ms-auto ${c}`}>{v}</span></span>)}
      <span className="rounded-[4px] bg-sunken px-1 py-0.5">Mia pays Amy €45</span>
    </div>
  ),
  "lesson-list": (
    <div className="flex w-32 flex-col gap-1 text-[7px]">
      <span className="h-1 rounded-pill bg-sunken"><span className="block h-full w-2/5 rounded-pill bg-success" /></span>
      {[["✓", "Welcome", "bg-success text-on-success"], ["▶", "Big shapes", "bg-primary text-on-primary"], ["🔒", "White edge", "border border-line"]].map(([i, t, c]) => <span key={t} className="flex items-center gap-1"><span className={`grid size-3 place-items-center rounded-full text-[5px] ${c}`}>{i}</span>{t}</span>)}
    </div>
  ),
  quiz: (
    <div className="flex w-32 flex-col gap-1 text-[7px]">
      <span className="font-bold">300 dpi or 72 dpi?</span>
      <span className="rounded-[4px] border border-success bg-success/15 px-1 py-0.5">✓ 300 dpi</span>
      <span className="rounded-[4px] border border-danger bg-danger/10 px-1 py-0.5">✕ 72 dpi</span>
    </div>
  ),
  "contact-card": (
    <div className="flex w-32 flex-col gap-1 rounded-[6px] border-2 border-line bg-surface p-1.5 text-[7px]">
      <span className="flex items-center gap-1"><span className="grid size-5 place-items-center rounded-full bg-success text-[6px] font-bold text-on-success">NS</span><span className="font-bold">Nora S.</span></span>
      <span>📞 +374 99 123 456</span><span>✉️ nora@example.com</span>
      <span className="rounded-pill bg-primary py-0.5 text-center text-on-primary">＋ Save contact</span>
    </div>
  ),
  "message-row": (
    <div className="flex w-36 flex-col gap-1.5 text-[7px]">
      {([["SL", "Sam Lee", "w-24"], ["DB", "Deploy Bot", "w-16"]] as const).map(([i, n, w]) => <span key={n} className="flex gap-1"><span className="grid size-3.5 shrink-0 place-items-center rounded-full bg-chart-2 text-[5px] font-bold text-white">{i}</span><span className="flex flex-col gap-0.5"><b>{n}</b>{ink(w)}</span></span>)}
      <span className="ms-4 font-bold text-primary">3 replies</span>
    </div>
  ),
  "mention-composer": (
    <div className="flex w-36 flex-col gap-1 text-[7px]">
      <span className="flex flex-col gap-0.5 rounded-[5px] border border-line bg-surface p-1"><span className="rounded-[3px] bg-sunken px-1 font-bold">Sam Lee @sam</span><span className="px-1">Mia Chen @mia</span></span>
      <span className="flex items-center rounded-[5px] border-2 border-fg bg-surface px-1 py-0.5">Thanks @s<span className="ms-auto rounded-pill bg-primary px-1 text-on-primary">Send</span></span>
    </div>
  ),
  "approval-card": (
    <div className="flex w-36 flex-col gap-1 rounded-[6px] border-2 border-fg bg-surface p-1.5 text-[7px]">
      <span className="text-fg-muted">✋ Scout wants to:</span>
      <b className="text-[9px]">Send 6 invites</b>
      <span className="flex gap-1"><span className="rounded-pill bg-primary px-1.5 text-on-primary">Approve</span><span className="rounded-pill border border-line px-1.5">Deny</span></span>
    </div>
  ),
  "gantt-chart": (
    <div className="flex w-36 flex-col gap-1">
      {[[0, 55, "bg-primary"], [35, 45, "bg-accent"], [10, 30, "bg-success"], [55, 40, "bg-chart-4"]].map(([l, w, c], i) => <span key={i} className="relative h-2.5 rounded-[2px] bg-sunken"><span className={`absolute inset-y-0 rounded-[2px] ${c}`} style={{ left: `${l}%`, width: `${w}%` }} /></span>)}
    </div>
  ),
  "block-editor": (
    <div className="flex w-36 flex-col gap-1 text-[7px]">
      <b className="font-display text-[10px]">Launch plan</b>
      <span className="flex items-center gap-1"><span className="size-2 rounded-[2px] border border-success bg-success" /><s className="text-fg-muted">Homepage copy</s></span>
      <span className="flex items-center gap-1"><span className="size-2 rounded-[2px] border border-line" />Accessibility pass</span>
      <span className="flex flex-col rounded-[4px] border border-line bg-surface p-0.5"><span className="rounded-[2px] bg-sunken px-1 font-bold">H2 Heading 2</span><span className="px-1">☐ To-do</span></span>
    </div>
  ),
  "video-tile": (
    <div className="grid w-36 grid-cols-2 gap-1">
      {["#1f6f6c", "#7b2d3b", "#1d1f1e", "#4d6b00"].map((c, i) => <span key={c} className={`grid aspect-video place-items-center rounded-[4px] text-[8px] text-white ${i === 0 ? "ring-2 ring-primary" : ""}`} style={{ background: c }}>{i === 2 ? "LA" : "🙂"}</span>)}
    </div>
  ),
  "call-controls": (
    <div className="flex gap-1">
      {["🎙️", "📷", "🖥️", "✋"].map((e) => <span key={e} className="grid size-6 place-items-center rounded-full bg-sunken text-[10px]">{e}</span>)}
      <span className="grid h-6 place-items-center rounded-full bg-danger px-2 text-[8px] font-bold text-on-danger">Leave</span>
    </div>
  ),
  whiteboard: (
    <div className="relative h-16 w-36 rounded-[6px] border-2 border-line bg-surface">
      <span className="absolute left-2 top-2 size-7 rounded-[2px] bg-[#fff1a8] shadow-sm" />
      <span className="absolute left-11 top-5 size-7 rounded-[2px] bg-[#ffd3dc] shadow-sm" />
      <span className="absolute right-3 top-3 h-6 w-9 rounded-[50%] border-2 border-fg" />
      <span className="absolute left-[4.6rem] top-8 h-0 w-6 border-t-2 border-fg" />
      <span className="absolute bottom-1.5 right-6 rounded-pill bg-[#1f6f6c] px-1 text-[6px] font-bold text-white">Sam</span>
    </div>
  ),
  "checkbox-matrix": (
    <div className="grid w-32 grid-cols-[3rem_repeat(3,1fr)] gap-1 text-[7px]">
      <span /><b>Own</b><b>Edit</b><b>View</b>
      {["View", "Edit", "Bill"].flatMap((r, i) => [<span key={r}>{r}</span>, ...[0, 1, 2].map((c) => <span key={`${r}${c}`} className={`size-2.5 rounded-[2px] border ${c === 0 || c < 3 - i ? "border-primary bg-primary" : "border-line"}`} />)])}
    </div>
  ),
  "plan-picker": (
    <div className="flex gap-1">
      {[["Free", "0"], ["Team", "12"], ["Biz", "29"]].map(([n, p], i) => <span key={n} className={`flex w-11 flex-col gap-0.5 rounded-[5px] border-2 p-1 text-[7px] ${i === 1 ? "border-fg" : "border-line"}`}><b>{n}</b><span className="font-display text-[11px] font-extrabold">${p}</span></span>)}
    </div>
  ),
  tour: (
    <div className="relative h-14 w-36 rounded-[6px] bg-fg/40">
      <span className="absolute left-2 top-2 h-4 w-12 rounded-[4px] bg-surface outline-1 outline-dashed outline-focus" />
      <span className="absolute left-4 top-8 flex w-24 flex-col rounded-[4px] bg-surface p-1 text-[6px]"><b>Step 1 of 4</b><span className="ms-auto rounded-pill bg-primary px-1 text-on-primary">Next</span></span>
    </div>
  ),
  "data-grid": (
    <div className="grid w-36 grid-cols-[1fr_1.4rem_1.8rem] overflow-hidden rounded-[5px] border border-line text-[7px]">
      {["Fox", "12", "✓", "Cat", "4", "", "Logo", "500", "✓"].map((c, i) => <span key={i} className={`border-b border-e border-line px-1 py-0.5 ${i === 4 ? "outline outline-1 outline-focus" : ""} ${i % 3 === 1 ? "text-end" : ""}`}>{c}</span>)}
    </div>
  ),
  "upload-queue": (
    <div className="flex w-36 flex-col gap-1 text-[7px]">
      {[["🖼️", 70], ["📕", 30]].map(([e, p], i) => <span key={i} className="flex items-center gap-1">{e}<span className="h-1 flex-1 rounded-pill bg-sunken"><span className="block h-full rounded-pill bg-primary" style={{ width: `${p}%` }} /></span></span>)}
      <span className="font-bold text-danger">! Failed — over 25 MB</span>
    </div>
  ),
  "diff-viewer": (
    <div className="flex w-36 flex-col overflow-hidden rounded-[5px] border border-line font-mono text-[7px]">
      <span className="px-1">  color: #111;</span><span className="bg-danger/15 px-1">− accent: grey;</span><span className="bg-success/20 px-1">+ accent: lemon;</span>
    </div>
  ),
  "upgrade-prompt": (
    <div className="relative grid h-24 w-36 place-items-center">
      <div className="absolute inset-0 grid grid-cols-3 gap-1 opacity-40">{Array.from({ length: 6 }, (_, i) => <span key={i} className="rounded-[4px] border border-line bg-sunken" />)}</div>
      <div className="relative flex flex-col items-start gap-1 rounded-[8px] border border-line bg-surface p-2 text-[8px] shadow-sticker"><span className="font-display text-[10px] font-extrabold">Unlock reports</span><span className="text-fg-muted">✓ Bookings by day</span><span className="rounded-[4px] bg-primary px-1.5 py-0.5 font-bold text-on-primary">Upgrade</span></div>
    </div>
  ),
  "trial-banner": (
    <div className="flex w-36 flex-col gap-1.5 rounded-[8px] border-2 border-accent bg-surface p-2">
      <span className="font-display text-[10px] font-extrabold">2 days left</span>
      <span className="flex gap-[3px]">{Array.from({ length: 14 }, (_, i) => <span key={i} className={i < 12 ? "h-3 w-1 rounded-full bg-fg/15" : "h-3 w-1 rounded-full bg-accent"} />)}</span>
    </div>
  ),
  "referral-card": (
    <div className="grid w-36 grid-cols-2 rounded-[8px] bg-accent text-[8px] font-semibold text-on-accent shadow-sticker">
      <span className="flex flex-col p-2">You get<span className="font-display text-lg font-extrabold leading-none">$10</span></span>
      <span className="flex flex-col border-s border-dashed border-on-accent/50 p-2">They get<span className="font-display text-lg font-extrabold leading-none">$10</span></span>
    </div>
  ),
  "cancel-flow": (
    <div className="flex w-32 flex-col gap-1 text-[8px] font-semibold">
      <span className="font-display text-[10px] font-extrabold">Why are you leaving?</span>
      <span className="flex items-center gap-1 rounded-[5px] border border-fg bg-surface px-1.5 py-1"><span className="size-2 rounded-full border-2 border-primary bg-primary" />Costs too much</span>
      <span className="flex items-center gap-1 rounded-[5px] border border-line bg-surface px-1.5 py-1"><span className="size-2 rounded-full border border-line" />Not using it</span>
    </div>
  ),
  "savings-calculator": (
    <div className="flex w-32 flex-col gap-2 rounded-[8px] border border-line bg-surface p-2 text-[8px] shadow-sticker">
      <span className="flex flex-col text-fg-muted">You&apos;d save<span className="font-display text-lg font-extrabold leading-none text-fg">$5,388</span></span>
      <span className="h-1.5 w-full rounded-full bg-fg/25" /><span className="h-1.5 w-1/2 rounded-full bg-primary" />
    </div>
  ),
  "whats-new": (
    <div className="flex w-32 flex-col items-end gap-1.5 text-[8px]">
      <span className="flex items-center gap-1 rounded-[6px] border border-line bg-surface px-2 py-1 font-display font-bold">What&apos;s new<span className="grid size-3 place-items-center rounded-full bg-primary text-[7px] text-on-primary">2</span></span>
      <div className="flex w-full flex-col gap-1.5 rounded-[8px] border border-line bg-surface p-2 shadow-sticker"><span className="flex items-center gap-1 font-bold"><span className="size-1.5 rounded-full bg-primary" />Calendar sync</span><span className="flex items-center gap-1 font-bold"><span className="size-1.5 rounded-full bg-primary" />Faster search</span></div>
    </div>
  ),
  "feedback-button": (
    <div className="flex w-32 flex-col gap-1.5 rounded-[8px] border border-line bg-surface p-2 text-[8px] font-semibold shadow-sticker">
      <span className="flex gap-1"><span className="rounded-full bg-fg px-1.5 py-0.5 text-surface">Idea</span><span className="rounded-full border border-line px-1.5 py-0.5">Bug</span></span>
      <span className="h-7 rounded-[5px] border border-line p-1 text-fg-muted">It would help if…</span>
      <span className="rounded-[5px] bg-primary py-1 text-center font-bold text-on-primary">Send</span>
    </div>
  ),
  "score-survey": (
    <span className="flex gap-1">{[6, 7, 8, 9, 10].map((n) => <span key={n} className={n === 9 ? "grid h-7 w-6 place-items-center rounded-[5px] bg-primary font-display text-xs font-extrabold text-on-primary" : "grid h-7 w-6 place-items-center rounded-[5px] border border-line bg-surface font-display text-xs font-extrabold"}>{n}</span>)}</span>
  ),
  "scratch-card": (
    <div className="relative grid h-20 w-32 place-items-center overflow-hidden rounded-[8px] border border-line bg-surface shadow-sticker">
      <span className="font-display text-xl font-extrabold">20% off</span>
      <svg viewBox="0 0 128 80" aria-hidden="true" className="absolute inset-0 size-full text-accent"><path fill="currentColor" d="M0 0h128v80H92q10-14-6-20 22-10 4-20 14-14-12-20Q48 12 30 26q-14 12 4 20-16 12 4 20 2 8-4 14H0z" /></svg>
    </div>
  ),
  "gift-card": (
    <div className="flex h-20 w-32 flex-col justify-between rounded-[8px] bg-accent p-2 text-on-accent shadow-sticker">
      <span className="flex justify-between font-display font-extrabold"><span className="text-[9px]">Yay Studio</span><span className="text-xl leading-none">$50</span></span>
      <span className="font-display text-[10px] font-bold">Happy birthday!</span>
    </div>
  ),
  waitlist: (
    <div className="flex w-32 flex-col rounded-[8px] border border-line bg-surface text-[8px] shadow-sticker">
      <span className="flex items-end justify-between p-2"><span className="font-semibold text-fg-muted">Your place</span><span className="font-display text-xl font-extrabold leading-none text-primary">312</span></span>
      <span className="flex items-center gap-1 border-t border-dashed border-line p-2"><span className="grid size-3 place-items-center rounded-full bg-success text-[7px] text-on-success">✓</span>First month free</span>
    </div>
  ),
  "upvote-button": (
    <span className="flex h-12 w-11 flex-col items-center justify-center rounded-[10px] bg-primary text-[9px] font-bold text-on-primary">▲<span className="text-xs">142</span></span>
  ),
  "log-viewer": (
    <div className="flex w-36 flex-col gap-0.5 rounded-[5px] bg-[#111312] p-1.5 font-mono text-[7px] text-[#e9ece6]">
      <span><span className="text-sky">i</span> 200 GET /menu</span><span><span className="text-[#ebb85a]">!</span> 429 rate limit</span><span className="bg-[#ff8a7a]/15"><span className="text-[#ff8a7a]">✕</span> 500 /payments</span><span><span className="text-sky">i</span> 201 POST /orders</span>
    </div>
  ),
  "order-ticket": (
    <div className="flex w-28 flex-col overflow-hidden rounded-[6px] border border-line text-[8px]">
      <span className="flex justify-between bg-danger px-1.5 py-0.5 font-bold text-on-danger"><span>#42</span><span>17 min</span></span>
      <span className="px-1.5 py-0.5 font-semibold">2× Lahmajo</span><span className="px-1.5 text-[7px] text-danger">→ No onion</span><span className="px-1.5 py-0.5 text-fg-muted line-through">1× Flat white</span>
    </div>
  ),
  "pin-map": (
    <div className="relative h-20 w-36 overflow-hidden rounded-[6px] border border-line bg-sunken">
      <span className="absolute inset-y-0 left-12 w-2 rotate-12 bg-sky/30" /><span className="absolute inset-x-0 top-8 h-1 bg-surface" /><span className="absolute inset-y-0 left-24 w-1 bg-surface" />
      <span className="absolute left-3 top-3 rounded-pill border border-line bg-surface px-1 text-[8px] font-bold">€64</span>
      <span className="absolute left-14 top-10 rounded-pill bg-fg px-1 text-[8px] font-bold text-canvas">€140</span>
      <span className="absolute right-3 top-4 rounded-pill border border-line bg-surface px-1 text-[8px] font-bold">€95</span>
    </div>
  ),
  "track-list": (
    <div className="flex w-36 flex-col gap-1 text-[8px]">
      {[["1", "Golden Hour", "3:21"], ["▮▮", "Apricot Trees", "3:07"], ["3", "Cherry Street", "3:32"]].map(([n, t, d], i) => <span key={t} className={`flex items-center gap-1.5 rounded-[4px] px-1 py-0.5 ${i === 1 ? "bg-sunken font-bold text-primary" : ""}`}><span className="w-3 text-fg-muted">{n}</span><span className="flex-1">{t}</span><span className="text-fg-muted">{d}</span></span>)}
    </div>
  ),
  "transaction-list": (
    <div className="flex w-36 flex-col gap-1 text-[8px]">
      <span className="font-bold text-fg-muted">TODAY</span>
      <span className="flex justify-between"><span>☕ Lemon Café</span><span className="font-bold">−€4.20</span></span>
      <span className="flex justify-between"><span>💼 Salary</span><span className="font-bold text-success">+€2,400</span></span>
    </div>
  ),
  "amount-input": (
    <div className="flex flex-col items-center gap-1">
      <span className="font-display text-xl font-extrabold">€25<span className="text-fg-muted">.00</span></span>
      <span className="flex gap-1 text-[7px]">{["€10", "€25", "€50"].map((q) => <span key={q} className="rounded-pill border border-line px-1">{q}</span>)}</span>
    </div>
  ),
  "inline-suggestion": (
    <div className="flex w-36 flex-col gap-1 rounded-[6px] border border-primary/50 p-1.5 text-[8px]">
      <span className="font-bold">✨ Shorter</span>
      <span>We are <span className="bg-danger/15 line-through">really</span> <span className="bg-success/25">so</span> happy</span>
      <span className="flex gap-1"><span className="rounded-pill bg-primary px-1 text-on-primary">Accept</span><span className="px-1">Reject</span></span>
    </div>
  ),
  "response-panel": (
    <div className="flex gap-1">
      {[["Swift S", "0.4 s"], ["Deep L", "2.6 s"]].map(([m, t], i) => <span key={m} className={`flex w-[4.25rem] flex-col gap-0.5 rounded-[5px] border p-1 text-[7px] ${i ? "border-primary" : "border-line"}`}><strong>{m}</strong><span className="h-1 rounded-pill bg-sunken" /><span className="h-1 w-3/4 rounded-pill bg-sunken" /><span className="text-fg-muted">{t}</span></span>)}
    </div>
  ),
  "multi-select": (
    <div className="flex w-36 flex-wrap items-center gap-1 rounded-[7px] border-2 border-line p-1 text-[8px] font-semibold">
      {["Design", "Support"].map((x) => <span key={x} className="rounded-pill bg-accent px-1.5 text-on-accent">{x} ×</span>)}<span className="text-fg-muted">Sea…</span>
    </div>
  ),
  "filter-bar": (
    <div className="flex w-36 flex-wrap gap-1 text-[8px] font-semibold">
      <span className="w-full rounded-pill border border-line px-1.5 text-fg-muted">Search…</span>
      <span className="rounded-pill bg-accent px-1.5 text-on-accent">Status · 1</span><span className="rounded-pill border border-dashed border-line px-1.5">+ Owner</span>
    </div>
  ),
  "json-viewer": (
    <div className="flex w-36 flex-col rounded-[6px] border border-line p-1.5 font-mono text-[7px] leading-tight">
      <span>▾ {"{"}</span><span className="ps-2"><span className="text-primary">&quot;id&quot;</span>: <span className="text-sky">7</span>,</span><span className="ps-2">▸ <span className="text-primary">&quot;items&quot;</span>: [<span className="bg-sunken px-0.5">2 items</span>]</span><span>{"}"}</span>
    </div>
  ),
  "emoji-picker": (
    <div className="grid w-32 grid-cols-5 gap-0.5 rounded-[6px] border-2 border-edge p-1 text-[11px]">
      {["😀", "🎉", "❤️", "👍", "🔥", "🌮", "☕", "✨", "🐶", "🚀"].map((x) => <span key={x} className="text-center">{x}</span>)}
    </div>
  ),
  "model-picker": (
    <div className="flex w-36 flex-col gap-1 text-[8px]">
      <span className="self-start rounded-pill border border-line px-1.5 font-semibold">✦ Balanced M ▾</span>
      <span className="flex flex-col rounded-[5px] border border-line p-1"><strong>Deep L</strong><span className="text-fg-muted">●○○ Slower · ●●● High cost</span></span>
    </div>
  ),
  "workspace-switcher": (
    <div className="flex w-36 items-center gap-1.5 rounded-[7px] bg-sunken p-1 text-[8px]">
      <span className="grid size-5 place-items-center rounded-[4px] border border-edge bg-primary text-[6px] font-bold text-on-primary">PS</span>
      <span className="flex flex-1 flex-col leading-tight"><strong>Pebble Studio</strong><span className="text-fg-muted">Pro plan</span></span>▾
    </div>
  ),
  "pricing-table": (
    <div className="flex items-end gap-1 text-[7px]">
      {[["Free", "$0", false], ["Pro", "$10", true], ["Biz", "Custom", false]].map(([n, p, f]) => <span key={String(n)} className={`flex w-11 flex-col gap-0.5 rounded-[5px] border p-1 ${f ? "-translate-y-1 border-edge" : "border-line"}`}><strong>{n}</strong><span className="font-display text-[9px] font-extrabold">{p}</span><span className={`rounded-pill py-px text-center ${f ? "bg-primary text-on-primary" : "border border-line"}`}>Pick</span></span>)}
    </div>
  ),
  "product-card": (
    <div className="flex w-20 flex-col overflow-hidden rounded-[6px] border border-line text-[7px]">
      <span className="relative h-12 bg-[#f1e6d0]"><span className="absolute start-1 top-1 rounded-pill bg-primary px-1 text-on-primary">−25%</span></span>
      <span className="flex flex-col p-1"><strong>Canvas tote</strong><span><span className="text-primary">€24</span> <s className="text-fg-muted">€32</s></span></span>
    </div>
  ),
  "quantity-stepper": (
    <div className="flex items-center gap-2 rounded-pill border-2 border-line px-2 py-0.5 font-display text-sm font-extrabold">
      <span>−</span><span>2</span><span>+</span>
    </div>
  ),
  "cart-summary": (
    <div className="flex w-36 flex-col gap-1 text-[8px]">
      <span className="flex justify-between"><span>Tote ×1</span><span>€24</span></span><span className="flex justify-between"><span>Mug ×2</span><span>€32</span></span>
      <span className="h-1 rounded-pill bg-sunken"><span className="block h-full w-3/4 rounded-pill bg-success" /></span>
      <span className="rounded-pill bg-primary py-0.5 text-center font-bold text-on-primary">Checkout · €60.90</span>
    </div>
  ),
  "password-strength": (
    <div className="flex w-36 flex-col gap-1 text-[8px]">
      <span className="rounded-[5px] border border-line px-1 tracking-widest">••••••••••</span>
      <span className="flex items-center gap-0.5">{[1, 2, 3, 4].map((i) => <span key={i} className={`h-1 flex-1 rounded-pill ${i < 4 ? "bg-success" : "bg-sunken"}`} />)}<strong className="ms-1">Strong</strong></span>
    </div>
  ),
  "login-form": (
    <div className="flex w-32 flex-col gap-1 text-[7px]">
      <strong className="text-[9px]">Welcome back</strong>
      <span className="rounded-[4px] border border-line px-1 text-fg-muted">Email</span><span className="rounded-[4px] border border-line px-1 text-fg-muted">Password 👁</span>
      <span className="rounded-pill bg-primary py-0.5 text-center font-bold text-on-primary">Sign in</span>
    </div>
  ),
  "two-factor-setup": (
    <div className="flex items-center gap-2 text-[8px]">
      <span className="grid size-10 grid-cols-4 gap-px rounded-[3px] border border-line p-0.5">{Array.from({ length: 16 }, (_, i) => <span key={i} className={(i * 7) % 3 ? "bg-fg" : ""} />)}</span>
      <span className="flex gap-0.5">{[1, 2, 3].map((i) => <span key={i} className="grid h-4 w-3 place-items-center rounded-[3px] border border-line font-bold">{i}</span>)}</span>
    </div>
  ),
  "image-cropper": (
    <div className="relative grid size-16 place-items-center overflow-hidden rounded-[6px] bg-[#ffd9c7]">
      <span className="size-12 rounded-full border border-white shadow-[0_0_0_40px_rgb(0_0_0/0.35)]" />
    </div>
  ),
  "token-meter": (
    <div className="flex w-36 flex-col gap-1 text-[8px]">
      <span className="flex justify-between"><strong>Context</strong><span className="text-fg-muted">3.2k / 8k</span></span>
      <span className="flex h-2 gap-px overflow-hidden rounded-pill bg-sunken"><span className="w-[8%] bg-[var(--yay-chart-1)]" /><span className="w-[22%] bg-[var(--yay-chart-2)]" /><span className="w-[12%] bg-[var(--yay-chart-3)]" /></span>
    </div>
  ),
  "source-passage": (
    <div className="flex w-36 flex-col gap-1 rounded-[6px] border border-line p-1.5 text-[7px]">
      <strong className="text-[8px]">↩ Refund policy</strong>
      <span className="rounded-[4px] bg-sunken p-1">Once approved, <mark className="bg-accent/60">refunds take 5 working days</mark> to show up.</span>
    </div>
  ),
  "item-options": (
    <div className="flex w-36 flex-col gap-1 text-[9px] font-semibold">
      {[["Small", false, ""], ["Large", true, "+$1"], ["Oat milk", true, "+$0.6"]].map(([l, on, p]) => (
        <span key={String(l)} className={`flex items-center gap-1.5 rounded-[5px] border-2 px-1.5 py-0.5 ${on ? "border-fg bg-sunken" : "border-line"}`}>
          <span className={`size-2 rounded-full border ${on ? "bg-primary" : ""}`} />
          {l}
          <span className="ms-auto text-fg-muted">{p}</span>
        </span>
      ))}
      <span className="rounded-pill bg-primary py-0.5 text-center text-on-primary">Add 1 · $5.40</span>
    </div>
  ),
  "order-tracker": (
    <div className="flex w-36 flex-col gap-1.5 text-[9px] font-semibold">
      {["Received", "Being made", "On its way"].map((l, i) => (
        <span key={l} className="flex items-center gap-1.5">
          <span className={`grid size-4 place-items-center rounded-full text-[8px] ${i === 0 ? "bg-success text-on-success" : i === 1 ? "bg-primary text-on-primary ring-2 ring-primary/30" : "border border-line"}`}>{i === 0 ? "✓" : i + 1}</span>
          <span className={i === 2 ? "text-fg-muted" : ""}>{l}</span>
        </span>
      ))}
    </div>
  ),
  "booking-picker": (
    <div className="flex w-40 flex-col gap-1.5 text-[9px]">
      <span className="flex gap-1">{[1, 2, 3].map((i) => <span key={i} className={`h-1 flex-1 rounded-pill ${i < 3 ? "bg-primary" : "bg-sunken"}`} />)}</span>
      <span className="grid grid-cols-3 gap-1 font-bold">
        {["9:00", "9:30", "11:00", "11:30", "14:00", "14:30"].map((t, i) => <span key={t} className={`rounded-[5px] border px-1 py-0.5 text-center ${i === 1 ? "border-edge bg-primary text-on-primary" : "border-line bg-surface"} ${i === 2 ? "border-dashed text-fg-muted line-through" : ""}`}>{t}</span>)}
      </span>
    </div>
  ),
  "event-calendar": (
    <div className="grid w-40 grid-cols-[1rem_repeat(4,1fr)] gap-x-1 text-[7px] text-fg-muted">
      <span />{["M", "T", "W", "T"].map((d, i) => <span key={i} className="text-center font-bold">{d}</span>)}
      <span className="pt-1">9</span>
      <span className="relative col-span-4 grid h-14 grid-cols-4 gap-1 border-t border-line pt-1">
        <span className="h-4 rounded-[3px] border-s-2 border-chart-2 bg-chart-2/20" />
        <span className="mt-3 h-8 rounded-[3px] border-s-2 border-chart-2 bg-chart-2/20" />
        <span className="mt-6 h-5 rounded-[3px] border-s-2 border-chart-5 bg-chart-5/20" />
        <span className="mt-1 h-6 rounded-[3px] border-s-2 border-chart-1 bg-chart-1/20" />
        <span className="absolute inset-x-0 top-7 h-px bg-primary" />
      </span>
    </div>
  ),
  "power-search": (
    <div className="flex w-44 items-center gap-1 rounded-[10px] border-2 border-line bg-surface px-2 py-1.5 text-[10px]">
      <span className="rounded-[5px] border-2 border-edge bg-accent px-1 font-bold text-on-accent">status:open</span>
      <span className="text-fg-muted">red mug</span>
    </div>
  ),
  "dynamic-island": (
    <div className="flex items-center gap-2 rounded-pill border-[3px] border-edge bg-[#1d1a2b] px-3 py-1.5 text-[10px] font-bold text-[#fff6e9] shadow-sticker-lift">
      <span className="size-2 rounded-full bg-accent" />Uploading <span className="h-1.5 w-10 overflow-hidden rounded-pill bg-white/20"><span className="block h-full w-2/3 bg-accent" /></span>
    </div>
  ),
  "smooth-caret-input": (
    <div className="relative flex h-8 w-36 items-center rounded-[9px] border-2 border-fg bg-surface px-2 text-[12px]">Lemon<span className="ms-0.5 h-4 w-[2px] rounded-full bg-primary" /><span className="absolute start-6 h-4 w-[2px] rounded-full bg-primary/25" /></div>
  ),
  "auto-fit-input": (
    <div className="flex w-40 flex-col gap-1">
      <span className="truncate rounded-[9px] border-2 border-line bg-surface px-2 font-display text-xl font-extrabold">Summer</span>
      <span className="truncate rounded-[9px] border-2 border-line bg-surface px-2 py-1 font-display text-[11px] font-extrabold">Summer fruit stickers</span>
    </div>
  ),
  "expandable-tabs": (
    <div className="flex items-center gap-1 rounded-[12px] border-2 border-edge bg-surface p-1 shadow-sticker text-[11px]">
      <span className="rounded-[8px] bg-primary px-2 py-1 font-bold text-on-primary">⌂ Home</span><span className="px-1.5">♡</span><span className="px-1.5">☺</span>
    </div>
  ),
  "roll-link": (
    <div className="flex gap-3 text-[13px] font-semibold"><span>Shop</span><span className="relative h-[1.2em] overflow-hidden"><span className="block -translate-y-1/2 leading-[1.2em]">About<br /><span className="text-primary">About</span></span></span><span>Help</span></div>
  ),
  "morph-icon": (
    <div className="flex gap-2 text-lg"><span className="grid size-8 place-items-center rounded-[9px] border-2 border-edge bg-surface shadow-sticker">☰</span><span className="text-fg-muted">→</span><span className="grid size-8 place-items-center rounded-[9px] border-2 border-edge bg-surface shadow-sticker">✕</span></div>
  ),
  "theme-switch": (
    <div className="flex items-center gap-2"><span className="grid size-9 place-items-center rounded-[10px] border-[3px] border-edge bg-surface text-lg shadow-sticker">☀</span><span className="text-fg-muted">→</span><span className="grid size-9 place-items-center rounded-[10px] border-[3px] border-edge bg-[#1d1a2b] text-lg text-accent shadow-sticker">☾</span></div>
  ),
  "progressive-blur": (
    <div className="relative flex h-24 w-32 flex-col gap-1.5 overflow-hidden rounded-[10px] border-2 border-edge bg-surface p-2">
      {ink("w-20")}{ink("w-16", "bg-fg-muted/50")}{ink("w-20")}{ink("w-14", "bg-fg-muted/50")}{ink("w-20")}{ink("w-16", "bg-fg-muted/50")}
      <span className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b from-transparent to-surface backdrop-blur-[2px]" />
    </div>
  ),
  "sticker-preloader": (
    <div className="relative grid h-20 w-32 place-items-center overflow-hidden rounded-[10px] bg-primary font-display text-2xl font-extrabold text-on-primary">72<span className="absolute bottom-0 end-0 size-7 rounded-ss-[10px] bg-surface" /></div>
  ),
  "cursor-trail": (
    <div className="relative h-16 w-36 text-[11px]">
      {[["left-2 top-9", "★"], ["left-10 top-6", "♥"], ["left-[4.5rem] top-3", "✦"]].map(([c, e], i) => <span key={i} className={`absolute grid size-6 place-items-center rounded-full border-2 border-edge bg-accent shadow-sticker ${c}`} style={{ opacity: 0.45 + i * 0.25 }}>{e}</span>)}
      <span className="absolute left-[6.5rem] top-0 text-base">➚</span>
    </div>
  ),
  "hover-members": (
    <div className="flex items-end gap-1"><Avatar size="sm"><AvatarFallback tone="tomato">A</AvatarFallback></Avatar><span className="flex flex-col items-center gap-0.5"><span className="rounded-[5px] bg-[#1d1a2b] px-1 text-[8px] font-bold text-[#fff6e9]">Sam</span><Avatar size="sm"><AvatarFallback tone="sky">S</AvatarFallback></Avatar></span><Avatar size="sm"><AvatarFallback tone="mint">L</AvatarFallback></Avatar></div>
  ),
  "floating-help-button": (
    <div className="relative h-20 w-32 rounded-[10px] border-2 border-dashed border-line"><span className="absolute bottom-1.5 end-1.5 grid size-8 place-items-center rounded-full border-[3px] border-edge bg-primary font-display font-extrabold text-on-primary shadow-sticker-lift">?</span><span className="absolute start-2 top-2 size-4 rounded-full border-2 border-dashed border-fg-muted/50" /></div>
  ),
  "breakpoint-indicator": (
    <span className="flex items-center gap-1.5 rounded-pill border-2 border-edge bg-[#1d1a2b] py-0.5 ps-0.5 pe-2 font-mono text-[10px] font-bold text-[#fff6e9] shadow-sticker"><span className="rounded-pill bg-accent px-1.5 text-on-accent">md</span>812px</span>
  ),
  coverflow: (
    <div className="flex items-center [perspective:300px]">
      <span className="h-14 w-10 rounded-[6px] border-2 border-edge bg-sky [transform:rotateY(45deg)]" />
      <span className="z-10 -mx-1 grid h-16 w-12 place-items-center rounded-[7px] border-[3px] border-edge bg-accent text-lg shadow-sticker-lift">🍋</span>
      <span className="h-14 w-10 rounded-[6px] border-2 border-edge bg-success [transform:rotateY(-45deg)]" />
    </div>
  ),
  "video-player": (
    <div className="w-36 overflow-hidden rounded-[10px] border-[3px] border-edge bg-[#1d1a2b] shadow-sticker">
      <div className="relative grid h-14 place-items-center bg-[linear-gradient(135deg,#3a3352,#1d1a2b)]"><span className="grid size-6 place-items-center rounded-full border-2 border-edge bg-primary text-[9px] text-on-primary">▶</span></div>
      <div className="flex items-center gap-1 px-1.5 py-1"><span className="h-1 flex-1 rounded-pill bg-white/20"><span className="block h-full w-1/3 rounded-pill bg-primary" /></span><span className="text-[7px] font-bold text-white">CC</span></div>
    </div>
  ),
  "knockout-bracket": (
    <div className="flex items-center gap-2 text-[8px] font-bold">
      <div className="flex flex-col gap-1">{["Lemon", "Kiwi", "Cat", "Dog"].map((n, i) => <span key={n} className={`w-12 rounded-[4px] border-2 border-edge px-1 ${i % 2 ? "bg-surface" : "bg-accent"}`}>{n}</span>)}</div>
      <div className="h-10 w-2 rounded-e-[4px] border-y-2 border-e-2 border-dashed border-fg-muted/50" />
      <div className="flex flex-col gap-1"><span className="w-12 rounded-[4px] border-2 border-edge bg-accent px-1">Lemon</span><span className="w-12 rounded-[4px] border-2 border-edge bg-surface px-1">Cat</span></div>
    </div>
  ),
  "infinite-canvas": (
    <div className="relative h-20 w-36 overflow-hidden rounded-[10px] border-2 border-edge bg-sunken [background-image:radial-gradient(circle,rgb(var(--yay-shadow-ink)/0.25)_1px,transparent_1.2px)] [background-size:10px_10px]">
      <span className="absolute left-3 top-3 grid size-8 -rotate-6 place-items-center rounded-full border-2 border-edge bg-accent text-sm">🍋</span>
      <span className="absolute left-14 top-6 rotate-3 rounded-[3px] bg-accent/80 px-1.5 py-1 text-[8px] font-bold">note</span>
      <span className="absolute bottom-1 end-1 rounded-[5px] border-2 border-edge bg-surface px-1 font-mono text-[7px] font-bold">100%</span>
    </div>
  ),
  "action-bar": (
    <div className="flex w-40 items-center gap-1 rounded-[10px] border-[3px] border-edge bg-fg p-1 ps-2 shadow-sticker-lift">
      <span className="flex-1 font-display text-[9px] font-bold text-canvas">3 selected</span>
      <span className="rounded-[5px] bg-surface px-1 text-[8px] font-bold">Move</span>
      <span className="rounded-[5px] bg-primary px-1 text-[8px] font-bold text-on-primary">Delete</span>
    </div>
  ),
  prose: (
    <div className="flex w-36 flex-col gap-1.5">
      <span className="font-display text-sm font-extrabold">Care guide</span>
      {ink("w-32", "bg-fg/60")}
      {ink("w-28", "bg-fg/60")}
      <span className="flex items-center gap-1 text-[9px]"><span className="text-accent">★</span>{ink("w-16", "bg-fg/60")}</span>
    </div>
  ),
  "empty-state": (
    <div className="flex w-36 flex-col items-center gap-2 rounded-[12px] border-2 border-dashed border-line p-3">
      <span className="size-7 -rotate-6 rounded-[9px] border-2 border-edge bg-accent shadow-sticker" />
      {ink("w-16")}
    </div>
  ),
};

export const hasLivePreview = (slug: string) => slug in previews;

export const Thumb = ({ entry }: { entry: CatalogEntry }) => {
  const preview = entry.status === "ready" ? previews[entry.slug] : undefined;

  if (preview) {
    return (
      <div
        inert
        aria-hidden="true"
        className="pointer-events-none grid h-full place-items-center [&_*]:transition-none!"
      >
        {preview}
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="grid h-full place-items-center text-fg-muted/45">
      <Glyph name={entry.glyph} className="h-14 w-20" />
    </div>
  );
};
