import type { ComponentProps } from "react";
import { Slot } from "radix-ui";
import { cn } from "../lib/cn";
import { ChevronRightIcon } from "../lib/icons";

/**
 * Breadcrumb — the trail back home. The current page is marked with a
 * stroke of highlighter instead of being a link.
 *
 *   <Breadcrumb>
 *     <BreadcrumbList>
 *       <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
 *       <BreadcrumbSeparator />
 *       <BreadcrumbItem><BreadcrumbPage>Stickers</BreadcrumbPage></BreadcrumbItem>
 *     </BreadcrumbList>
 *   </Breadcrumb>
 */

export const Breadcrumb = ({ "aria-label": label = "Breadcrumb", ...props }: ComponentProps<"nav">) => <nav data-slot="breadcrumb" aria-label={label} {...props} />;

export const BreadcrumbList = ({ className, ...props }: ComponentProps<"ol">) => (
  <ol
    data-slot="breadcrumb-list"
    className={cn("flex flex-wrap items-center gap-1.5 text-sm text-fg-muted sm:gap-2", className)}
    {...props}
  />
);

export const BreadcrumbItem = ({ className, ...props }: ComponentProps<"li">) => <li data-slot="breadcrumb-item" className={cn("inline-flex items-center gap-1.5", className)} {...props} />;

export const BreadcrumbLink = ({
  className,
  asChild = false,
  ...props
}: ComponentProps<"a"> & { asChild?: boolean }) => {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        "rounded-[6px] font-medium underline-offset-4 transition-colors hover:text-fg hover:underline min-w-0 wrap-anywhere",
        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
        className,
      )}
      {...props}
    />
  );
};

export const BreadcrumbPage = ({ className, ...props }: ComponentProps<"span">) => (
  <span
    data-slot="breadcrumb-page"
    aria-current="page"
    className={cn(
      "relative font-display font-bold text-fg min-w-0 wrap-anywhere",
      "bg-[linear-gradient(transparent_55%,var(--yay-color-accent)_55%,var(--yay-color-accent)_92%,transparent_92%)] px-0.5",
      className,
    )}
    {...props}
  />
);

export const BreadcrumbSeparator = ({ className, children, ...props }: ComponentProps<"li">) => (
  <li
    data-slot="breadcrumb-separator"
    role="presentation"
    aria-hidden="true"
    className={cn("text-fg-muted/70 [&_svg]:size-3.5 rtl:[&_svg]:rotate-180", className)}
    {...props}
  >
    {children ?? <ChevronRightIcon />}
  </li>
);

/** Stands in for collapsed middle crumbs. Wrap in a DropdownMenuTrigger to reveal them. */
export const BreadcrumbEllipsis = ({ className, ...props }: ComponentProps<"span">) => (
  <span
    data-slot="breadcrumb-ellipsis"
    className={cn("grid h-6 min-w-6 place-items-center rounded-[6px] font-bold tracking-widest", className)}
    {...props}
  >
    <span aria-hidden="true">···</span>
    <span className="sr-only">More pages</span>
  </span>
);
