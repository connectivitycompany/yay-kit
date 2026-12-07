import * as React from "react";
import { cn } from "../lib/cn";
import { SparkIcon } from "../lib/icons";

/**
 * EmptyState — the dashed outline of where a sticker will go.
 * Use it for empty lists, no search results and first-run screens.
 *
 *   <EmptyState
 *     icon={<FolderIcon />}
 *     title="No sticker packs yet"
 *     description="Make your first pack and it'll show up here."
 *     actions={<Button>New pack</Button>}
 *   />
 */

export interface EmptyStateProps extends Omit<React.ComponentProps<"div">, "title"> {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** Heading level for the title, to fit your page outline. */
  headingLevel?: 2 | 3 | 4;
}

export function EmptyState({
  icon,
  title,
  description,
  actions,
  headingLevel = 3,
  className,
  ...props
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center gap-4 rounded-card border-2 border-dashed border-line px-6 py-12 text-center",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="grid size-16 -rotate-6 place-items-center rounded-[20px] border-[3px] border-edge bg-accent text-on-accent shadow-sticker [&_svg]:size-7"
      >
        {icon ?? <SparkIcon />}
      </span>
      <div className="flex max-w-sm flex-col gap-1.5">
        <Heading className="font-display text-xl font-extrabold tracking-[-0.02em]">{title}</Heading>
        {description ? <p className="leading-relaxed text-fg-muted text-pretty">{description}</p> : null}
      </div>
      {actions ? <div className="mt-1 flex flex-wrap justify-center gap-3">{actions}</div> : null}
    </div>
  );
}
