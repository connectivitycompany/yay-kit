import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

/**
 * DataList — label/value pairs like a spec sheet, separated by cut lines.
 * Uses <dl>/<dt>/<dd> so screen readers announce each pair together.
 *
 *   <DataList>
 *     <DataListItem>
 *       <DataListLabel>Finish</DataListLabel>
 *       <DataListValue>Holographic</DataListValue>
 *     </DataListItem>
 *   </DataList>
 */

export interface DataListProps extends ComponentProps<"dl"> {
  /** horizontal: label and value side by side. vertical: value under label. */
  orientation?: "horizontal" | "vertical";
}

export const DataList = ({ orientation = "horizontal", className, ...props }: DataListProps) => (
  <dl
    data-slot="data-list"
    data-orientation={orientation}
    className={cn("group/dl flex flex-col", className)}
    {...props}
  />
);

export const DataListItem = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    data-slot="data-list-item"
    className={cn(
      "flex gap-1 border-b-2 border-dashed border-line py-3 last:border-0",
      "group-data-[orientation=horizontal]/dl:flex-col group-data-[orientation=horizontal]/dl:sm:flex-row group-data-[orientation=horizontal]/dl:sm:items-baseline group-data-[orientation=horizontal]/dl:sm:gap-6",
      "group-data-[orientation=vertical]/dl:flex-col",
      className,
    )}
    {...props}
  />
);

export const DataListLabel = ({ className, ...props }: ComponentProps<"dt">) => (
  <dt
    data-slot="data-list-label"
    className={cn(
      "shrink-0 font-display text-sm font-bold text-fg-muted",
      "group-data-[orientation=horizontal]/dl:sm:w-40",
      className,
    )}
    {...props}
  />
);

export const DataListValue = ({ className, ...props }: ComponentProps<"dd">) => <dd data-slot="data-list-value" className={cn("min-w-0 flex-1 text-fg", className)} {...props} />;
