"use client";

import { Button, NavigationMenu, NavigationMenuCard, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle } from "@yaykit/ui";

export default function NavMegaBlock() {
  return (
    <header className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-card border-2 border-line bg-surface px-4 py-2">
      <span className="font-display text-lg font-extrabold">Sticker Studio</span>
      <NavigationMenu aria-label="Main" className="ms-auto">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Shop</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="m-0 grid w-[min(28rem,calc(100vw-2.5rem))] list-none grid-cols-1 sm:grid-cols-2 gap-2 p-3">
                <li><NavigationMenuCard href="#" title="Sticker packs">Ready-made sets for every mood.</NavigationMenuCard></li>
                <li><NavigationMenuCard href="#" title="Custom stickers">Your art, any shape.</NavigationMenuCard></li>
                <li><NavigationMenuCard href="#" title="Holo specials">Shine-y limited drops.</NavigationMenuCard></li>
                <li><NavigationMenuCard href="#" title="Gift cards">For the sticker person in your life.</NavigationMenuCard></li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#" className={navigationMenuTriggerStyle()}>Pricing</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <Button size="sm">Sign in</Button>
    </header>
  );
}
