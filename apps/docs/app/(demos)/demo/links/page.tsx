"use client";

import { Avatar, AvatarFallback, Button, Input, LikeButton, PeelButton, StickerField, toast } from "@yaykit/ui";

/* Link-in-bio. Edit `me` and `links`. */
const me = { name: "Lena Haro", initials: "LH", bio: "I draw small happy things. Stickers, mascots, the odd zine.", handle: "@lenadraws" };
const links = [
  { label: "Shop my sticker packs", href: "#", tone: "tomato" as const, under: "sunny" as const },
  { label: "Commission a mascot", href: "#", tone: "sunny" as const, under: "mint" as const },
  { label: "Free wallpaper pack", href: "#", tone: "mint" as const, under: "tomato" as const },
  { label: "My newsletter archive", href: "#", tone: "ink" as const, under: "sunny" as const },
];
const socials = [
  { label: "Instagram", short: "IG" },
  { label: "TikTok", short: "TT" },
  { label: "YouTube", short: "YT" },
];

export default function Links() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-canvas px-5 py-12 pb-24 text-fg">
      <StickerField className="absolute inset-0 opacity-60" count={14} />
      <div className="relative mx-auto flex max-w-md flex-col items-center gap-6 text-center">
        <Avatar className="size-28 border-[6px] text-4xl shadow-sticker-lift"><AvatarFallback tone="sunny">{me.initials}</AvatarFallback></Avatar>
        <div>
          <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">{me.name}</h1>
          <p className="m-0 text-sm font-semibold text-fg-muted">{me.handle}</p>
          <p className="m-0 mt-2 text-fg-muted">{me.bio}</p>
        </div>
        <nav aria-label="Links" className="flex w-full flex-col gap-3">
          {links.map((l) => (
            <PeelButton key={l.label} tone={l.tone} under={l.under} className="h-14 w-full text-lg" onClick={() => toast(`Opening “${l.label}” (demo)`)}>
              {l.label}
            </PeelButton>
          ))}
        </nav>
        <ul aria-label="Socials" className="m-0 flex list-none gap-2 p-0">
          {socials.map((s) => (
            <li key={s.label}>
              <Button variant="paper" size="icon" aria-label={s.label} className="size-11 font-display font-extrabold">{s.short}</Button>
            </li>
          ))}
        </ul>
        <div className="flex w-full flex-col gap-3 rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-5 text-start shadow-sticker">
          <p className="m-0 font-display font-extrabold">New pack: Sleepy cats</p>
          <p className="m-0 text-sm text-fg-muted">Six cats in rainbow holo, out now.</p>
          <LikeButton className="self-start" count={1299} />
        </div>
        <form
          className="flex w-full gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            toast.success("You're on the list!");
            e.currentTarget.reset();
          }}
        >
          <label htmlFor="news" className="sr-only">Email</label>
          <Input id="news" type="email" required placeholder="Get my monthly letter" autoComplete="email" />
          <Button type="submit">Join</Button>
        </form>
      </div>
    </main>
  );
}
