import { expect, test } from "bun:test";
import type { NotificationEvent } from "@urban-legends/domain";
import { notificationRoute } from "./notificationRoute";

const T = "T";
const inC = (event: NotificationEvent) => notificationRoute({ competitionId: "C", event });

// docs/layouts/web.md section 6, one row per kind.
test("each kind routes into its Competition", () => {
  expect(inC({ kind: "joinRequestReceived", joinRequestId: "J", teamId: T, userId: "U" })).toBe(
    "/c/C/teams/T/requests",
  );

  expect(inC({ kind: "inviteReceived", joinRequestId: "J", teamId: T })).toBe("/c/C/teams/T");
  expect(inC({ kind: "joinRequestAccepted", teamId: T })).toBe("/c/C/teams/T");
  expect(inC({ kind: "joinRequestRejected", teamId: T })).toBe("/c/C/teams/T");
  expect(inC({ kind: "inviteAccepted", teamId: T, userId: "U" })).toBe("/c/C/teams/T");
  expect(inC({ kind: "memberJoined", teamId: T, userId: "U" })).toBe("/c/C/teams/T");
  expect(inC({ kind: "memberLeft", teamId: T, userId: "U" })).toBe("/c/C/teams/T");
  expect(inC({ kind: "memberRemoved", teamId: T })).toBe("/c/C/teams/T");
  expect(inC({ kind: "captaincyTransferred", teamId: T })).toBe("/c/C/teams/T");
  expect(
    inC({
      kind: "adjustmentPosted",
      ledgerId: "L",
      teamId: T,
      amount: -5,
      reason: "r",
      reversal: false,
    }),
  ).toBe("/c/C/teams/T");

  expect(inC({ kind: "teamDeleted", teamId: T })).toBe("/c/C/teams");

  expect(inC({ kind: "participationRequested", entryId: "E", teamId: T })).toBe("/c/C/entries/E");
  expect(
    inC({
      kind: "entryApproved",
      entryId: "E",
      teamId: T,
      amount: 1,
      teamAmount: 3,
      groupQualified: false,
    }),
  ).toBe("/c/C/entries/E");
  expect(
    inC({ kind: "entryRejected", entryId: "E", teamId: T, reason: "r", reversed: false }),
  ).toBe("/c/C/entries/E");

  expect(
    inC({
      kind: "missionClaimApproved",
      missionClaimId: "K",
      missionId: "M",
      teamId: T,
      amount: 2,
    }),
  ).toBe("/c/C/missions/M/claims/K");
  expect(
    inC({
      kind: "missionClaimRejected",
      missionClaimId: "K",
      missionId: "M",
      teamId: T,
      reason: "r",
      reversed: true,
    }),
  ).toBe("/c/C/missions/M/claims/K");

  expect(inC({ kind: "missionOpened", missionId: "M" })).toBe("/c/C/missions/M");

  expect(inC({ kind: "competitionStarted" })).toBe("/c/C");
  expect(inC({ kind: "competitionEnded", teamId: T, rank: 1, teamTotal: 10 })).toBe("/c/C");
  expect(inC({ kind: "roleGranted", grant: { scope: "competition", role: "reviewer" } })).toBe(
    "/c/C",
  );
  expect(
    inC({ kind: "roleRevoked", grant: { scope: "competition", role: "competition_manager" } }),
  ).toBe("/c/C");
});

test("a System-scope role event has no Competition, so it routes home", () => {
  expect(
    notificationRoute({
      event: { kind: "roleGranted", grant: { scope: "system", role: "admin" } },
    }),
  ).toBe("/");
  expect(
    notificationRoute({
      event: { kind: "roleRevoked", grant: { scope: "system", role: "organizer" } },
    }),
  ).toBe("/");
});
