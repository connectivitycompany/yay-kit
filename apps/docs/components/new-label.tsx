import { isNew } from "@/lib/whats-new";

/** A small "New" after the name of anything from the latest release. Draws nothing for the rest. */
export const NewLabel = ({ href, large }: { href: string; large?: boolean }) =>
  isNew(href) ? (
    <span data-slot="new-label" className={`inline-block shrink-0 whitespace-nowrap rounded-pill bg-primary font-display font-bold leading-none tracking-normal text-on-primary ${large ? "px-3 py-1.5 text-sm" : "px-2 py-1 text-[0.68rem]"}`}>New</span>
  ) : null;
