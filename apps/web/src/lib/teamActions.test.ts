import { expect, test } from "bun:test";
import type { Grants } from "@urban-legends/domain";
import { teamActions } from "./teamActions";

const player: Grants = { systemRoles: [], teamMember: { teamId: "T", role: "member" } };
const captain: Grants = { systemRoles: [], teamMember: { teamId: "T", role: "captain" } };
const manager: Grants = { systemRoles: [], competitionRole: "competition_manager" };

const team = { teamId: "T", memberCount: 3, teamSize: { min: 2 } };

test("a member of the Team may leave it, and nothing else", () => {
  expect(
    teamActions({ status: "active", grants: player, membership: "player", ownTeamId: "T" }, team),
  ).toEqual({
    leave: "leave",
    edit: false,
    softDelete: false,
    needed: 0,
  });
});

test("a Captain with others on the Team hands over first; alone, leaving disbands it", () => {
  const scope = {
    status: "active",
    grants: captain,
    membership: "captain",
    ownTeamId: "T",
  } as const;
  expect(teamActions(scope, team)).toMatchObject({ leave: "transferFirst", edit: true });
  expect(teamActions(scope, { ...team, memberCount: 1 })).toMatchObject({
    leave: "disband",
    edit: true,
    needed: 1,
  });
});

test("a manager may soft-delete a Team they are not on", () => {
  expect(
    teamActions({ status: "registration", grants: manager, membership: "spectator" }, team),
  ).toEqual({
    leave: null,
    edit: false,
    softDelete: true,
    needed: 0,
  });
});

test("an ended Competition or a deleted Team offers no actions", () => {
  const scope = { grants: captain, membership: "captain", ownTeamId: "T" } as const;
  expect(teamActions({ ...scope, status: "ended" }, team)).toMatchObject({
    leave: null,
    edit: false,
    softDelete: false,
  });
  expect(teamActions({ ...scope, status: "active" }, { ...team, deletedAt: 1 })).toMatchObject({
    leave: null,
    edit: false,
    softDelete: false,
  });
});

test("an own Team below its minimum says how many it needs, only during registration and play", () => {
  const scope = { grants: player, membership: "player", ownTeamId: "T" } as const;
  const small = { ...team, memberCount: 1, teamSize: { min: 4 } };
  expect(teamActions({ ...scope, status: "registration" }, small).needed).toBe(3);
  expect(teamActions({ ...scope, status: "active" }, small).needed).toBe(3);
  expect(teamActions({ ...scope, status: "ended" }, small).needed).toBe(0);
  expect(teamActions({ ...scope, ownTeamId: "U", status: "active" }, small).needed).toBe(0);
});
