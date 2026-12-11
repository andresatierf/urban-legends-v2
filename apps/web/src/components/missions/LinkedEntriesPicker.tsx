import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Checkbox, CheckboxGroup } from "~/components/ui/checkbox";
import { Field } from "~/components/ui/field";
import { formatInstant } from "~/lib/datetime";
import { useHeldPage } from "~/lib/heldPage";
import { Badge } from "~/components/ui/badge";
import { statusBadge } from "~/lib/statusBadge";

const PAGE = 20;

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
  const page = useHeldPage(result, "linkableEntries");

  return (
    <Field label={m["missionClaim.linkedEntries"]()} group>
      {page === undefined ? (
        <p className="text-body text-muted-foreground">{m["common.loading"]()}</p>
      ) : page.rows.length === 0 ? (
        <p className="text-body text-muted-foreground">
          {teamId === undefined
            ? m["missionClaim.noLinkable"]()
            : m["mission.recordCompletion.noLinkable"]()}
        </p>
      ) : (
        <CheckboxGroup
          value={value}
          onValueChange={(next) => onChange(() => next as Id<"entries">[])}
        >
          {page.rows.map((entry) => (
            <Checkbox key={entry.entryId} value={entry.entryId}>
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{entry.tierLabel}</span>
                <span className="text-muted-foreground">
                  {formatInstant(entry.occurredAt, timeZone)}
                </span>
                <Badge {...statusBadge("entry", entry.status)} />
              </span>
            </Checkbox>
          ))}
        </CheckboxGroup>
      )}
      {page?.hasMore === true && (
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setLimit((current) => current + PAGE)}
          >
            {m["list.showMore"]()}
          </Button>
        </div>
      )}
    </Field>
  );
}
