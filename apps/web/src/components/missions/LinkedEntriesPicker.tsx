import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import { formatInstant } from "~/lib/datetime";
import { Badge } from "~/components/ui/badge";
import { statusBadge } from "~/lib/statusBadge";

const PAGE = 20;

type Page = FunctionReturnType<typeof api.missionClaims.linkableEntries>;

/**
 * A Team's linkable Entries (the viewer's own, or `teamId`'s for a Reviewer
 * recording a completion) (incomplete, pending or approved), newest
 * first, as a checkbox per Entry: its Tier, when it happened in the
 * Competition's zone, and its status. Show more raises the limit of the one
 * live query.
 */
export function LinkedEntriesPicker({
  competitionId,
  teamId,
  timeZone,
  value,
  onChange,
}: {
  competitionId: Id<"competitions">;
  teamId?: Id<"teams">;
  timeZone: string;
  value: Id<"entries">[];
  onChange: (update: (current: Id<"entries">[]) => Id<"entries">[]) => void;
}) {
  const [limit, setLimit] = useState(PAGE);
  const result = useQuery(api.missionClaims.linkableEntries, {
    competitionId,
    ...(teamId !== undefined && { teamId }),
    limit,
  });
  // New args make the query undefined until they load: the last page stays up meanwhile.
  const last = useRef<Page | undefined>(undefined);
  if (result !== undefined) last.current = result;
  const page = result ?? last.current;

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-body font-semibold">{m["missionClaim.linkedEntries"]()}</legend>
      {page === undefined ? (
        <p className="text-body text-muted-foreground">{m["common.loading"]()}</p>
      ) : page.rows.length === 0 ? (
        <p className="text-body text-muted-foreground">
          {teamId === undefined
            ? m["missionClaim.noLinkable"]()
            : m["mission.recordCompletion.noLinkable"]()}
        </p>
      ) : (
        page.rows.map((entry) => (
          <label key={entry.entryId} className="inline-flex flex-wrap items-center gap-2 text-body">
            <input
              type="checkbox"
              checked={value.includes(entry.entryId)}
              onChange={(event) =>
                onChange((current) =>
                  event.target.checked
                    ? [...current, entry.entryId]
                    : current.filter((id) => id !== entry.entryId),
                )
              }
            />
            <span className="font-semibold">{entry.tierLabel}</span>
            <span className="text-muted-foreground">
              {formatInstant(entry.occurredAt, timeZone)}
            </span>
            <Badge {...statusBadge("entry", entry.status)} />
          </label>
        ))
      )}
      {page?.hasMore === true && (
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setLimit((current) => current + PAGE)}
          >
            {m["entry.showMore"]()}
          </Button>
        </div>
      )}
    </fieldset>
  );
}
