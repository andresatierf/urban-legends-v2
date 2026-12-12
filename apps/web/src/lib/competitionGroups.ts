import type { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import type { FunctionReturnType } from "convex/server";

export type CompetitionList = FunctionReturnType<typeof api.competitions.listForViewer>;

type CompetitionRow = CompetitionList["competitions"][number];

/**
 * The home's and the switcher's groups, in order: Open (registration and
 * active), Past (ended), then Drafts. Empty groups are left out. The rows
 * arrive in home order from `listForViewer`, and each group keeps it.
 */
export function competitionGroups(rows: readonly CompetitionRow[]) {
  const groups = [
    {
      key: "open",
      label: m["shell.open"](),
      rows: rows.filter((r) => r.status === "registration" || r.status === "active"),
    },
    { key: "past", label: m["shell.past"](), rows: rows.filter((r) => r.status === "ended") },
    { key: "drafts", label: m["shell.drafts"](), rows: rows.filter((r) => r.status === "draft") },
  ];
  return groups.filter((group) => group.rows.length > 0);
}
