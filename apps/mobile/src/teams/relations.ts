import type { api } from "@urban-legends/backend/api";
import type { FunctionReturnType } from "convex/server";

// A Spectator's relation to each Team in teams.listForViewer, as the Teams tab
// and Home's join card read it.

export type TeamRow = FunctionReturnType<typeof api.teams.listForViewer>["teams"][number];
type Relation = NonNullable<TeamRow["relation"]>;
type WithRelation<Kind extends Relation["kind"]> = TeamRow & { relation: Extract<Relation, { kind: Kind }> };

/** The Teams that invited the viewer, and those the viewer asked to join, still pending. */
export function pendingRelations(rows: readonly TeamRow[] | undefined): {
  invites: WithRelation<"invited">[];
  requests: WithRelation<"requested">[];
} {
  const invites: WithRelation<"invited">[] = [];
  const requests: WithRelation<"requested">[] = [];
  for (const row of rows ?? []) {
    if (row.relation?.kind === "invited") invites.push({ ...row, relation: row.relation });
    if (row.relation?.kind === "requested") requests.push({ ...row, relation: row.relation });
  }
  return { invites, requests };
}

/** The viewer's relation to the Team, `none` when there is nothing between them. */
export function relationOf(row: TeamRow): Relation | { kind: "none" } {
  return row.relation ?? { kind: "none" };
}

/** Whether the Team's pending invite to the viewer is this one, such as the invite a tapped push names. */
export function isInvite(row: TeamRow, joinRequestId: string | undefined): boolean {
  return row.relation?.kind === "invited" && row.relation.joinRequestId === joinRequestId;
}

/** How a viewer with no relation to the Team can join it: a request, or not at all. */
export function joinOption(row: TeamRow): "full" | "none" | "request" {
  if (row.memberCount >= row.max) return "full";
  return row.joinPolicy === "closed" ? "none" : "request";
}
