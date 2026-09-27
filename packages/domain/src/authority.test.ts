import { describe, expect, test } from "bun:test";
import {
  can,
  type Grants,
  type Membership,
  membershipOf,
  PERMISSIONS,
  type Permission,
  type TeamTarget,
} from "./index";

const t1 = { teamId: "t1" };
const t2 = { teamId: "t2" };

// Every row names all seven permissions, so a rule that leaks into a permission
// it should not grant fails here rather than going unasserted.
type Expected = Record<Permission, boolean>;

const none: Expected = {
  createCompetition: false,
  viewDraft: false,
  manageCompetition: false,
  review: false,
  grantSystemRole: false,
  viewEvidence: false,
  captainTeam: false,
};

const all: Expected = {
  createCompetition: true,
  viewDraft: true,
  manageCompetition: true,
  review: true,
  grantSystemRole: true,
  viewEvidence: true,
  captainTeam: true,
};

const reviewerOnT1: Grants = {
  systemRoles: [],
  competitionRole: "reviewer",
  teamMember: { teamId: "t1", role: "member" },
};
const managerOnT1: Grants = {
  systemRoles: [],
  competitionRole: "competition_manager",
  teamMember: { teamId: "t1", role: "captain" },
};
const memberOfT1: Grants = { systemRoles: [], teamMember: { teamId: "t1", role: "member" } };
const captainOfT1: Grants = { systemRoles: [], teamMember: { teamId: "t1", role: "captain" } };

// The target goes to the team-scoped permissions only; the rest take none.
describe("can", () => {
  test.each<[string, Grants, TeamTarget, Expected]>([
    [
      "an Admin who is a TeamMember of t1 holds everything, including review of t1",
      { systemRoles: ["admin"], teamMember: { teamId: "t1", role: "member" } },
      t1,
      all,
    ],
    ["an Admin with no Competition grant holds everything", { systemRoles: ["admin"] }, t1, all],
    [
      "an Organizer may only create a Competition",
      { systemRoles: ["organizer"] },
      t1,
      { ...none, createCompetition: true },
    ],
    ["a User with no grant holds nothing", { systemRoles: [] }, t1, none],
    [
      "a Reviewer may review and view evidence",
      { systemRoles: [], competitionRole: "reviewer" },
      t1,
      { ...none, review: true, viewEvidence: true },
    ],
    [
      "a Competition Manager may see drafts, manage, review and view evidence",
      { systemRoles: [], competitionRole: "competition_manager" },
      t1,
      { ...none, viewDraft: true, manageCompetition: true, review: true, viewEvidence: true },
    ],
    ["a Reviewer on t1 may not review t1", reviewerOnT1, t1, { ...none, viewEvidence: true }],
    [
      "a Reviewer on t1 may review t2",
      reviewerOnT1,
      t2,
      { ...none, review: true, viewEvidence: true },
    ],
    [
      "a Competition Manager captaining t1 may not review t1 but captains it",
      managerOnT1,
      t1,
      { ...none, viewDraft: true, manageCompetition: true, viewEvidence: true, captainTeam: true },
    ],
    [
      "a Competition Manager on t1 may review t2",
      managerOnT1,
      t2,
      { ...none, viewDraft: true, manageCompetition: true, review: true, viewEvidence: true },
    ],
    [
      "a member of t1 may view t1's evidence but neither review nor captain it",
      memberOfT1,
      t1,
      { ...none, viewEvidence: true },
    ],
    ["a member of t1 may not view t2's evidence", memberOfT1, t2, none],
    [
      "a captain of t1 may view t1's evidence and captain it, but not review it",
      captainOfT1,
      t1,
      { ...none, viewEvidence: true, captainTeam: true },
    ],
    ["a captain of t1 may neither view t2's evidence nor captain t2", captainOfT1, t2, none],
  ])("%s", (_, grants, target, expected) => {
    for (const permission of PERMISSIONS) {
      const allowed =
        permission === "review" || permission === "viewEvidence" || permission === "captainTeam"
          ? can(grants, permission, target)
          : can(grants, permission);
      expect({ permission, allowed }).toEqual({ permission, allowed: expected[permission] });
    }
  });

  // Proven by `bun run typecheck`, not at runtime: the directive fails the
  // build the moment a team-scoped permission stops requiring its target.
  test("a team-scoped permission requires a team target", () => {
    // @ts-expect-error -- `review` without a TeamTarget is a compile error
    const untargeted = () => can({ systemRoles: [] }, "review");
    expect(untargeted).toBeFunction();
    // @ts-expect-error -- `captainTeam` without a TeamTarget is a compile error
    const uncaptained = () => can({ systemRoles: [] }, "captainTeam");
    expect(uncaptained).toBeFunction();
  });
});

describe("membershipOf", () => {
  test.each<[string, Grants, Membership]>([
    ["no live TeamMember is a Spectator", { systemRoles: [] }, "spectator"],
    [
      "a Reviewer off every Team is a Spectator",
      { systemRoles: [], competitionRole: "reviewer" },
      "spectator",
    ],
    ["a member is a Player", memberOfT1, "player"],
    ["a captain is a Captain", captainOfT1, "captain"],
  ])("%s", (_, grants, expected) => {
    expect(membershipOf(grants)).toBe(expected);
  });
});
