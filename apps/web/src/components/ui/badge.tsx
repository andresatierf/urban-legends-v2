import type { StatusTone } from "@urban-legends/domain";
import { cva } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "~/lib/utils";

// docs/design/components.md#badge: status only. Each tone is a `-subtle` background with text in
// the status colour; no filled or outline badges, no icon. Markers that are not statuses (Captain,
// Your team, Reversed, Deleted) are muted text, not badges. Status badges get their tone and label
// from `statusBadge` (~/lib/statusBadge).

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center rounded-sm px-2 text-caption font-semibold whitespace-nowrap",
  {
    variants: {
      tone: {
        neutral: "bg-muted text-muted-foreground",
        success: "bg-success-subtle text-success",
        warning: "bg-warning-subtle text-warning",
        danger: "bg-destructive-subtle text-destructive",
        info: "bg-info-subtle text-info",
      },
    },
  },
);

/** The domain's status tones (docs/design/components.md#badge). */
type BadgeTone = StatusTone;

function Badge({ tone, className, ...props }: ComponentProps<"span"> & { tone: BadgeTone }) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export { Badge, type BadgeTone };
