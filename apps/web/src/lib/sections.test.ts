import { describe, expect, test } from "bun:test";
import type { Grants } from "@urban-legends/domain";
import { rowGrants, sectionFromPath, sectionHref, switchTarget } from "./sections";

const GRANTS = {
  spectator: { systemRoles: [] },
  player: { systemRoles: [], teamMember: { teamId: "t1", role: "member" } },
  reviewer: { systemRoles: [], competitionRole: "reviewer" },
  competition_manager: { systemRoles: [], competitionRole: "competition_manager" },
  admin: { systemRoles: ["admin"] },
} satisfies Record<string, Grants>;

type Who = keyof typeof GRANTS;

const to = (who: Who) => ({ _id: "B", status: "active" as const, grants: GRANTS[who] });

// Each section root on A, and where switching to B lands for each target standing.
const ROOTS: [path: string, expected: Record<Who, string>][] = [
  [
    "/c/A",
    {
      spectator: "/c/B",
      player: "/c/B",
      reviewer: "/c/B",
      competition_manager: "/c/B",
      admin: "/c/B",
    },
  ],
  [
    "/c/A/standings",
    {
      spectator: "/c/B/standings",
      player: "/c/B/standings",
      reviewer: "/c/B/standings",
      competition_manager: "/c/B/standings",
      admin: "/c/B/standings",
    },
  ],
  [
    "/c/A/teams",
    {
      spectator: "/c/B/teams",
      player: "/c/B/teams",
      reviewer: "/c/B/teams",
      competition_manager: "/c/B/teams",
      admin: "/c/B/teams",
    },
  ],
  [
    "/c/A/missions",
    {
      spectator: "/c/B/missions",
      player: "/c/B/missions",
      reviewer: "/c/B/missions",
      competition_manager: "/c/B/missions",
      admin: "/c/B/missions",
    },
  ],
  [
    "/c/A/entries",
    {
      spectator: "/c/B",
      player: "/c/B/entries",
      reviewer: "/c/B",
      competition_manager: "/c/B",
      admin: "/c/B",
    },
  ],
  [
    "/c/A/review",
    {
      spectator: "/c/B",
      player: "/c/B",
      reviewer: "/c/B/review",
      competition_manager: "/c/B/review",
      admin: "/c/B/review",
    },
  ],
  [
    "/c/A/review/entries",
    {
      spectator: "/c/B",
      player: "/c/B",
      reviewer: "/c/B/review/entries",
      competition_manager: "/c/B/review/entries",
      admin: "/c/B/review/entries",
    },
  ],
  [
    "/c/A/review/claims",
    {
      spectator: "/c/B",
      player: "/c/B",
      reviewer: "/c/B/review/claims",
      competition_manager: "/c/B/review/claims",
      admin: "/c/B/review/claims",
    },
  ],
  [
    "/c/A/manage",
    {
      spectator: "/c/B",
      player: "/c/B",
      reviewer: "/c/B",
      competition_manager: "/c/B/manage",
      admin: "/c/B/manage",
    },
  ],
  [
    "/c/A/manage/ledger",
    {
      spectator: "/c/B",
      player: "/c/B",
      reviewer: "/c/B",
      competition_manager: "/c/B/manage/ledger",
      admin: "/c/B/manage/ledger",
    },
  ],
];

describe("switchTarget from a section root", () => {
  const cases = ROOTS.flatMap(([path, expected]) =>
    (Object.keys(expected) as Who[]).map((who) => [path, who, expected[who]] as const),
  );

  test.each(cases)("%s as %s in B goes to %s", (path, who, expected) => {
    expect(switchTarget(path, to(who))).toBe(expected);
  });
});

describe("switchTarget from a detail route", () => {
  test.each([
    ["/c/A/teams/t1", "spectator", "/c/B/teams"],
    ["/c/A/missions/m1/claims/c1", "spectator", "/c/B/missions"],
    ["/c/A/entries/e1", "player", "/c/B/entries"],
    ["/c/A/entries/e1", "spectator", "/c/B"],
    ["/c/A/manage/missions/m1", "competition_manager", "/c/B/manage/missions"],
    ["/c/A/manage/missions/m1", "spectator", "/c/B"],
    ["/c/A/review/claims/c1", "reviewer", "/c/B/review/claims"],
    ["/c/A/review/bogus", "reviewer", "/c/B/review"],
    ["/c/A/manage/bogus", "admin", "/c/B/manage"],
  ] as const)("%s as %s in B goes to %s", (path, who, expected) => {
    expect(switchTarget(path, to(who))).toBe(expected);
  });
});

describe("switchTarget from outside a section", () => {
  test.each(["/", "/profile", "/inbox", "/c/A/bogus", "/competitions/new"])(
    "%s goes to the Overview",
    (path) => {
      expect(switchTarget(path, to("admin"))).toBe("/c/B");
    },
  );
});

describe("switchTarget with a trailing slash", () => {
  test.each([
    ["/c/A/", "/c/B"],
    ["/c/A/standings/", "/c/B/standings"],
    ["/c/A/manage/", "/c/B/manage"],
    ["/c/A/review/claims/", "/c/B/review/claims"],
  ] as const)("%s goes to %s", (path, expected) => {
    expect(switchTarget(path, to("admin"))).toBe(expected);
  });
});

describe("sectionFromPath", () => {
  test.each([
    ["/c/A", "overview"],
    ["/c/A/teams/t1/requests", "teams"],
    ["/c/A/manage/roles", "manage/roles"],
    ["/c/A/manage/configuration", "manage/configuration"],
    ["/c/A/unknown", "overview"],
    ["/profile", "overview"],
  ] as const)("%s is %s", (path, key) => {
    expect(sectionFromPath(path)).toBe(key);
  });
});

describe("sectionHref", () => {
  test("the Overview is the Competition root; every other section sits under it", () => {
    expect(sectionHref("B", "overview")).toBe("/c/B");
    expect(sectionHref("B", "review/claims")).toBe("/c/B/review/claims");
  });
});

describe("rowGrants", () => {
  const row = { _id: "B", status: "active" as const, membership: "spectator" as const };

  test("a Captain's row is a captain TeamMember", () => {
    expect(rowGrants({ ...row, membership: "captain", teamId: "t1" }, [])).toEqual({
      systemRoles: [],
      teamMember: { teamId: "t1", role: "captain" },
    });
  });

  test("a Player's row is a member TeamMember", () => {
    expect(rowGrants({ ...row, membership: "player", teamId: "t1" }, ["organizer"])).toEqual({
      systemRoles: ["organizer"],
      teamMember: { teamId: "t1", role: "member" },
    });
  });

  test("a role holder's row carries the Competition role and no TeamMember", () => {
    expect(rowGrants({ ...row, competitionRole: "reviewer" }, [])).toEqual({
      systemRoles: [],
      competitionRole: "reviewer",
    });
  });

  test("a Spectator's row carries the System roles alone", () => {
    expect(rowGrants(row, ["admin"])).toEqual({ systemRoles: ["admin"] });
  });
});
