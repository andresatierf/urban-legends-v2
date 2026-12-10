/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import { notificationHref } from "./href";

const competitionId = "competition1";
const joinRequestId = "joinRequest1";
const teamId = "team1";
const userId = "user1";
const entryId = "entry1";
const missionId = "mission1";
const missionClaimId = "missionClaim1";

// One case per kind, as the Inbox flattens a row: `{ ...event, competitionId }`.
const KINDS: [event: Record<string, unknown>, expected: ReturnType<typeof notificationHref>][] = [
  [
    { kind: "joinRequestReceived", joinRequestId, teamId, userId },
    { competitionId, href: { pathname: "/team" } },
  ],
  [
    { kind: "inviteReceived", joinRequestId, teamId },
    { competitionId, href: { pathname: "/teams", params: { invite: joinRequestId } } },
  ],
  [
    { kind: "joinRequestAccepted", teamId },
    { competitionId, href: { pathname: "/team" } },
  ],
  [
    { kind: "joinRequestRejected", teamId },
    { competitionId, href: { pathname: "/teams" } },
  ],
  [
    { kind: "inviteAccepted", teamId, userId },
    { competitionId, href: { pathname: "/team" } },
  ],
  [
    { kind: "memberJoined", teamId, userId },
    { competitionId, href: { pathname: "/team" } },
  ],
  [
    { kind: "memberLeft", teamId, userId },
    { competitionId, href: { pathname: "/team" } },
  ],
  [
    { kind: "memberRemoved", teamId },
    { competitionId, href: { pathname: "/team" } },
  ],
  [
    { kind: "captaincyTransferred", teamId },
    { competitionId, href: { pathname: "/team" } },
  ],
  [
    { kind: "teamDeleted", teamId },
    { competitionId, href: { pathname: "/teams" } },
  ],
  [
    { kind: "participationRequested", entryId, teamId },
    { competitionId, href: { pathname: "/entries/[entryId]/fulfil", params: { entryId } } },
  ],
  [
    { kind: "entryApproved", entryId, teamId, amount: 10, teamAmount: 20, groupQualified: true },
    { competitionId, href: { pathname: "/entries/[entryId]", params: { entryId } } },
  ],
  [
    { kind: "entryRejected", entryId, teamId, reason: "Blurry", reversed: false },
    { competitionId, href: { pathname: "/entries/[entryId]", params: { entryId } } },
  ],
  [
    { kind: "missionClaimApproved", missionClaimId, missionId, teamId, amount: 5 },
    { competitionId, href: { pathname: "/claims/[claimId]", params: { claimId: missionClaimId } } },
  ],
  [
    {
      kind: "missionClaimRejected",
      missionClaimId,
      missionId,
      teamId,
      reason: "No",
      reversed: true,
    },
    { competitionId, href: { pathname: "/claims/[claimId]", params: { claimId: missionClaimId } } },
  ],
  [
    {
      kind: "adjustmentPosted",
      ledgerId: "ledger1",
      teamId,
      amount: -5,
      reason: "Penalty",
      reversal: false,
    },
    { competitionId, href: { pathname: "/team", params: { focus: "ledger" } } },
  ],
  [
    { kind: "missionOpened", missionId },
    { competitionId, href: { pathname: "/missions/[missionId]", params: { missionId } } },
  ],
  [{ kind: "competitionStarted" }, { competitionId, href: "/" }],
  [
    { kind: "competitionEnded", teamId, rank: 1, teamTotal: 40 },
    { competitionId, href: "/standings" },
  ],
  [{ kind: "roleGranted", grant: { scope: "competition", role: "reviewer" } }, { href: "/inbox" }],
  [
    { kind: "roleRevoked", grant: { scope: "competition", role: "competition_manager" } },
    { href: "/inbox" },
  ],
];

describe("every kind", () => {
  test("is covered once", () => {
    expect(new Set(KINDS.map(([event]) => event.kind)).size).toBe(21);
  });

  test.each(KINDS)("%o lands where mobile.md §5 says", (event, expected) => {
    expect(notificationHref({ ...event, competitionId })).toEqual(expected);
  });
});

// `toStrictEqual` fails on a `competitionId: undefined` key, which `toEqual` ignores.
describe("falls back to the Inbox, with no Competition to switch to", () => {
  test.each([
    [
      "roleGranted, system scope",
      { kind: "roleGranted", grant: { scope: "system", role: "admin" } },
    ],
    [
      "roleRevoked, system scope",
      { kind: "roleRevoked", grant: { scope: "system", role: "organizer" } },
    ],
    [
      "roleGranted, competition scope",
      { kind: "roleGranted", grant: { scope: "competition", role: "reviewer" }, competitionId },
    ],
    [
      "roleRevoked, competition scope",
      { kind: "roleRevoked", grant: { scope: "competition", role: "reviewer" }, competitionId },
    ],
    ["an unknown kind", { kind: "somethingNew", competitionId }],
    ["a kind named like an Object method", { kind: "toString", competitionId }],
    ["no kind at all", { competitionId }],
    ["entryApproved without its entryId", { kind: "entryApproved", teamId, competitionId }],
    ["inviteReceived without its joinRequestId", { kind: "inviteReceived", teamId, competitionId }],
    [
      "missionClaimApproved without its missionClaimId",
      { kind: "missionClaimApproved", missionId, competitionId },
    ],
    [
      "missionOpened with a non-string missionId",
      { kind: "missionOpened", missionId: 42, competitionId },
    ],
    [
      "participationRequested with a non-string entryId",
      { kind: "participationRequested", entryId: {}, competitionId },
    ],
    [
      "a mappable kind without its competitionId",
      { kind: "competitionEnded", teamId, rank: 1, teamTotal: 1 },
    ],
    ["a non-string competitionId", { kind: "competitionStarted", competitionId: 7 }],
  ])("%s", (_, target) => {
    expect(notificationHref(target)).toStrictEqual({ href: "/inbox" });
  });
});
