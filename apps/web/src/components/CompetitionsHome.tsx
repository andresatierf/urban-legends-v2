import { Link } from "@tanstack/react-router";
import { can } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useState } from "react";
import { ListRow, RowList, rowTitleLink } from "~/components/ListRow";
import { PageHeader } from "~/components/PageHeader";
import { EmptyState, LoadingView } from "~/components/states";
import { Badge } from "~/components/ui/badge";
import { buttonVariants } from "~/components/ui/button";
import { Field } from "~/components/ui/field";
import { Select } from "~/components/ui/select";
import { type CompetitionList, competitionGroups } from "~/lib/competitionGroups";
import { statusBadge } from "~/lib/statusBadge";

const ALL = "all";

/**
 * The Competitions home: the caller's visible Competitions as one flat list,
 * Open, then Past, then Drafts, under a Show filter once there is more than
 * one of those groups (docs/design/screens.md#lists-grouped-for-your-own-work-flat-with-filters-otherwise).
 */
export function CompetitionsHome({ list }: { list: CompetitionList | undefined }) {
  const [show, setShow] = useState(ALL);
  const create = list !== undefined &&
    can({ systemRoles: list.systemRoles }, "createCompetition") && (
      <Link to="/competitions/new" className={buttonVariants()}>
        {m["page.newCompetition"]()}
      </Link>
    );
  const groups = list === undefined ? [] : competitionGroups(list.competitions);
  const rows = groups.filter((group) => show === ALL || group.key === show).flatMap((g) => g.rows);

  return (
    <div
      data-testid="competitions-home"
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6"
    >
      <PageHeader title={m["competition.listTitle"]()} action={create} />
      {list === undefined ? (
        <LoadingView />
      ) : groups.length === 0 ? (
        <EmptyState sentence={m["competition.none"]()} />
      ) : (
        <>
          {groups.length > 1 && (
            <Field label={m["list.show"]()} className="w-48">
              <Select
                value={show}
                onValueChange={setShow}
                options={[
                  { value: ALL, label: m["shell.allCompetitions"]() },
                  ...groups.map((group) => ({ value: group.key, label: group.label })),
                ]}
              />
            </Field>
          )}
          <RowList label={m["competition.listTitle"]()}>
            {rows.map((row) => (
              <ListRow
                key={row._id}
                title={
                  <Link
                    to="/c/$competitionId"
                    params={{ competitionId: row._id }}
                    className={rowTitleLink}
                  >
                    {row.name}
                  </Link>
                }
                status={<Badge {...statusBadge("competition", row.status)} />}
              />
            ))}
          </RowList>
        </>
      )}
    </div>
  );
}
