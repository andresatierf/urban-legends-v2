import type { ClientEvents } from "@urban-legends/domain";

type ScreenView = ClientEvents["$screen"];

// Each route file's dynamic segment, and the property its id is sent as.
const ID_PROPERTIES = {
  teamId: "team_id",
  entryId: "entry_id",
  missionId: "mission_id",
  claimId: "mission_claim_id",
  evidenceId: "evidence_id",
} as const satisfies Record<string, keyof ScreenView>;

/**
 * The `$screen` properties for a route's segments, as `useSegments` returns them: the template without
 * its groups, and the ids of the dynamic segments in it. Query parameters are never read.
 */
export function screenView(
  segments: readonly string[],
  params: Record<string, string | string[] | undefined>,
): ScreenView {
  const path = segments.filter((segment) => !/^\(.*\)$/.test(segment));
  const ids = Object.entries(ID_PROPERTIES).flatMap(([param, property]) => {
    const id = params[param];
    return path.includes(`[${param}]`) && typeof id === "string" ? [[property, id]] : [];
  });
  return { route: `/${path.join("/")}`, ...Object.fromEntries(ids) };
}
