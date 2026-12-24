import { expect, test } from "bun:test";
import { screenView } from "./screenView";

test.each([
  [["(app)", "(tabs)"], {}, { route: "/" }],
  [["(app)", "(tabs)", "entries"], {}, { route: "/entries" }],
  [
    ["(app)", "claims", "[claimId]", "edit"],
    { claimId: "c1" },
    { route: "/claims/[claimId]/edit", mission_claim_id: "c1" },
  ],
  [["(app)", "teams", "[teamId]"], { teamId: "t1" }, { route: "/teams/[teamId]", team_id: "t1" }],
])("%j is its template and its ids", (segments, params, view) => {
  expect(screenView(segments, params)).toEqual(view);
});

test("query parameters are left out, even ones named like an id", () => {
  expect(
    screenView(["(app)", "entries", "[entryId]"], { entryId: "e1", teamId: "t1", q: "Lia" }),
  ).toEqual({ route: "/entries/[entryId]", entry_id: "e1" });
});
