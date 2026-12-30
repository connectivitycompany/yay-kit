import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";

/**
 * Timeline — events in order along a dashed line, each pinned with a small
 * dot sticker. Use <TimelineTime dateTime="…"> so the date is machine-readable.
 */

const dotTone = {
  paper: "bg-surface text-fg",
  tomato: "bg-primary text-on-primary",
  sunny: "bg-accent text-on-accent",
  mint: "bg-success text-on-success",
  sky: "bg-sky text-ink",
} as const;

export const Timeline = ({ className, ...props }: ComponentProps<"ol">) => <ol data-slot="timeline" className={cn("flex flex-col", className)} {...props} />;

export interface TimelineItemProps extends ComponentProps<"li"> {
  tone?: keyof typeof dotTone;
  /** Small icon inside the dot. */
  icon?: ReactNode;
}

export const TimelineItem = ({ tone = "paper", icon, className, children, ...props }: TimelineItemProps) => (
  <li data-slot="timeline-item" className={cn("group/tl relative flex gap-4 pb-7 last:pb-0", className)} {...props}>
    <span
      aria-hidden="true"
      className="absolute start-[0.9rem] top-8 bottom-0 w-0 border-s-2 border-dashed border-line group-last/tl:hidden"
    />
    <span
      aria-hidden="true"
      className={cn(
        "relative z-10 grid size-[1.875rem] shrink-0 place-items-center rounded-full border-[3px] border-edge shadow-sticker [&_svg]:size-3.5",
        dotTone[tone],
      )}
    >
      {icon ?? <span className="size-2 rounded-full bg-current opacity-70" />}
    </span>
    <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">{children}</div>
  </li>
);

export const TimelineTitle = ({ className, ...props }: ComponentProps<"p">) => <p data-slot="timeline-title" className={cn("font-display font-extrabold leading-tight", className)} {...props} />;

export const TimelineTime = ({ className, ...props }: ComponentProps<"time">) => (
  <time
    data-slot="timeline-time"
    className={cn("font-display text-xs font-bold uppercase tracking-[0.08em] text-fg-muted min-w-0 wrap-anywhere", className)}
    {...props}
  />
);

export const TimelineDescription = ({ className, ...props }: ComponentProps<"div">) => <div data-slot="timeline-description" className={cn("text-sm leading-relaxed text-fg-muted", className)} {...props} />;
