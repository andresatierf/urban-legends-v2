import { Navigate } from "@tanstack/react-router";
import { sectionVisible } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Check, Clock } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "~/components/ui/badge";
import { useCompetitionScope } from "~/lib/competitionScope";

export type EntryStatus = "incomplete" | "pending" | "approved" | "rejected";

const VARIANT = {
  incomplete: "outline",
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
} as const satisfies Record<EntryStatus, string>;

/** An Entry's status, translated. */
export function EntryStatusBadge({ status }: { status: EntryStatus }) {
  return <Badge variant={VARIANT[status]}>{m[`entries.status.${status}`]()}</Badge>;
}

/** Whether a roster member has fulfilled their Participation, as an icon and a word. */
export function FulfilledMark({ fulfilled }: { fulfilled: boolean }) {
  const Icon = fulfilled ? Check : Clock;
  return (
    <span className={`inline-flex items-center gap-1 text-xs ${fulfilled ? "text-foreground" : "text-muted-foreground"}`}>
      <Icon className="size-3.5" aria-hidden="true" />
      {fulfilled ? m["entries.fulfilled"]() : m["entries.waiting"]()}
    </span>
  );
}

// Not the caller's section rather than forbidden: without a Team there is
// nothing to refuse, so they land on the Overview. Covers the list and Record
// Entry only; an Entry's detail is gated by its own query.
export function PlayerOnly({ children }: { children: ReactNode }) {
  const { competition, grants } = useCompetitionScope();
  if (!sectionVisible("entries", grants, competition.status)) {
    return <Navigate to="/c/$competitionId" params={{ competitionId: competition._id }} replace />;
  }
  return children;
}
