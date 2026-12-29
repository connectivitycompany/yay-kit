/**
 * Shared class recipes for floating surfaces (Popover, Dropdown Menu, Select).
 * One place to tune the "sticker that pops off the page" look.
 */

export const floatingSurface = [
  "yay-popup z-50 rounded-[18px] border-[3px] border-edge bg-surface text-fg shadow-sticker-lift",
  "data-[state=open]:animate-yay-pop-in data-[state=closed]:animate-yay-pop-out motion-reduce:animate-none!",
  "outline-none",
].join(" ");

export const menuSurface = [
  floatingSurface,
  "yay-menu min-w-52 overflow-x-hidden overflow-y-auto p-1.5",
].join(" ");

/** Highlighted item = a soft tint, so moving down a list never flashes or shifts. The ring is for keyboard users. */
export const menuItem = [
  "relative flex cursor-default select-none items-center gap-2.5 rounded-[10px] px-3 py-2",
  "text-[0.95rem] font-medium leading-tight outline-none",
  "data-highlighted:bg-fg/8",
  "[&:focus-visible:not(:hover)]:outline-2 [&:focus-visible:not(:hover)]:-outline-offset-2 [&:focus-visible:not(:hover)]:outline-solid [&:focus-visible:not(:hover)]:outline-focus",
  "data-disabled:pointer-events-none data-disabled:opacity-45",
  "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
].join(" ");

export const menuLabel =
  "px-3 pb-1 pt-2 font-display text-[0.7rem] font-bold uppercase tracking-[0.1em] text-fg-muted";

/** Separators are the dashed cut line. */
export const menuSeparator = "-mx-1.5 my-1.5 h-0 border-t-2 border-dashed border-line";
