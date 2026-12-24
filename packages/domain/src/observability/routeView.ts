import type { RouteViewed } from "./events";

// Each route file's dynamic segment, and the property its id is sent as. Both apps name their segments alike.
const ID_PROPERTIES = {
  teamId: "team_id",
  entryId: "entry_id",
  missionId: "mission_id",
  claimId: "mission_claim_id",
  evidenceId: "evidence_id",
} as const satisfies Record<string, keyof RouteViewed>;

/** A page or screen view: the route's template and the ids among `params`, its path's own parameters. */
export function routeView(route: string, params: Readonly<Record<string, unknown>>): RouteViewed {
  const ids = Object.entries(ID_PROPERTIES).flatMap(([param, property]) => {
    const id = params[param];
    return typeof id === "string" && id !== "" ? [[property, id]] : [];
  });
  return { route, ...Object.fromEntries(ids) };
}
