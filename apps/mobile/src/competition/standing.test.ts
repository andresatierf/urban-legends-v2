/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import type { Id } from "@urban-legends/backend/dataModel";
import {
  canJoinTeams,
  hasCompetitionRoleOrAdmin,
  homeCards,
  membershipIn,
  teamIdIn,
  type Viewer,
} from "./standing";

const teamId = "team1" as Id<"teams">;
const user = { _id: "user1", email: "casey@example.com", displayName: "Casey" };
const signedOut = { session: "signedOut", user: null } as Viewer;
const spectator = {
  session: "signedIn",
  user,
  systemRoles: [],
  membership: "spectator",
} as unknown as Viewer;
const captain = {
  session: "signedIn",
  user,
  systemRoles: [],
  membership: "captain",
  teamId,
} as unknown as Viewer;
const player = { ...captain, membership: "player" } as Viewer;
const reviewer = { ...spectator, competitionRole: "reviewer" } as Viewer;
const admin = { ...spectator, systemRoles: ["admin"] } as unknown as Viewer;

describe("membershipIn", () => {
  test("is unknown while the viewer loads or outside a Competition", () => {
    expect(membershipIn(undefined)).toBeUndefined();
    expect(membershipIn(signedOut)).toBeUndefined();
  });

  test("is the viewer's Membership in the Competition", () => {
    expect(membershipIn(spectator)).toBe("spectator");
    expect(membershipIn(captain)).toBe("captain");
  });
});

describe("teamIdIn", () => {
  test("is the viewer's live Team", () => {
    expect(teamIdIn(player)).toBe(teamId);
  });

  test("is undefined for a Spectator, a loading viewer or one outside a Competition", () => {
    expect(teamIdIn(spectator)).toBeUndefined();
    expect(teamIdIn(undefined)).toBeUndefined();
    expect(teamIdIn(signedOut)).toBeUndefined();
  });
});

describe("hasCompetitionRoleOrAdmin", () => {
  test("is true for a Competition role or an Admin", () => {
    expect(hasCompetitionRoleOrAdmin(reviewer)).toBe(true);
    expect(hasCompetitionRoleOrAdmin(admin)).toBe(true);
  });

  test("is false for anyone else", () => {
    expect(hasCompetitionRoleOrAdmin(undefined)).toBe(false);
    expect(hasCompetitionRoleOrAdmin(signedOut)).toBe(false);
    expect(hasCompetitionRoleOrAdmin(captain)).toBe(false);
  });
});

describe("canJoinTeams", () => {
  test("a Spectator can while registration is open", () => {
    expect(canJoinTeams("registration", spectator)).toBe(true);
  });

  test("no one else can, nor a Spectator outside registration", () => {
    expect(canJoinTeams("registration", player)).toBe(false);
    expect(canJoinTeams("registration", undefined)).toBe(false);
    expect(canJoinTeams("active", spectator)).toBe(false);
  });
});

describe("homeCards", () => {
  test("a Captain in registration has join requests to answer", () => {
    expect(homeCards("registration", captain)).toEqual({
      requestsFor: teamId,
      entriesNeedingYou: false,
    });
  });

  test("a Player in an active Competition has Entries to fulfil", () => {
    expect(homeCards("active", player)).toEqual({
      requestsFor: undefined,
      entriesNeedingYou: true,
    });
  });

  test("nothing waits on a Player in registration, a Captain once active, or a Spectator", () => {
    expect(homeCards("registration", player)).toEqual({
      requestsFor: undefined,
      entriesNeedingYou: false,
    });
    expect(homeCards("ended", captain)).toEqual({
      requestsFor: undefined,
      entriesNeedingYou: false,
    });
    expect(homeCards("active", spectator)).toEqual({
      requestsFor: undefined,
      entriesNeedingYou: false,
    });
    expect(homeCards("active", undefined)).toEqual({
      requestsFor: undefined,
      entriesNeedingYou: false,
    });
  });
});
