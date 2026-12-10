import { describe, expect, test } from "bun:test";
import {
  claimBlock,
  claimChanges,
  type MissionDraft,
  type MissionIssue,
  missionIssues,
  type TeamClaimState,
  teamClaimState,
  teamClaimStateText,
} from "./missions";

const START = Date.UTC(2026, 2, 12, 9);
const END = Date.UTC(2026, 2, 15, 23, 59);

function draft(change: Partial<MissionDraft> = {}): MissionDraft {
  return {
    title: "Climb the castle",
    description: "Photograph the whole Team on the castle walls.",
    startsAt: START,
    endsAt: END,
    points: 50,
    maxCompletionsPerTeam: 1,
    ...change,
  };
}

describe("missionIssues", () => {
  test("a valid Mission has no issues", () => {
    expect(missionIssues(draft())).toEqual([]);
  });

  test.each<[string, Partial<MissionDraft>, MissionIssue]>([
    ["an empty title", { title: "" }, { field: "title", code: "invalidMissionTitle" }],
    ["a blank title", { title: "   " }, { field: "title", code: "invalidMissionTitle" }],
    [
      "an 81-character title",
      { title: "a".repeat(81) },
      { field: "title", code: "invalidMissionTitle" },
    ],
    [
      "an empty criterion",
      { description: "" },
      { field: "description", code: "invalidMissionDescription" },
    ],
    [
      "a blank criterion",
      { description: " \n " },
      { field: "description", code: "invalidMissionDescription" },
    ],
    [
      "a 2001-character criterion",
      { description: "a".repeat(2001) },
      { field: "description", code: "invalidMissionDescription" },
    ],
    ["equal window bounds", { endsAt: START }, { field: "window", code: "invalidMissionWindow" }],
    [
      "a window ending before it starts",
      { endsAt: START - 1 },
      { field: "window", code: "invalidMissionWindow" },
    ],
    ["0 points", { points: 0 }, { field: "points", code: "invalidMissionPoints" }],
    ["negative points", { points: -10 }, { field: "points", code: "invalidMissionPoints" }],
    ["1001 points", { points: 1001 }, { field: "points", code: "invalidMissionPoints" }],
    ["fractional points", { points: 2.5 }, { field: "points", code: "invalidMissionPoints" }],
    ["NaN points", { points: Number.NaN }, { field: "points", code: "invalidMissionPoints" }],
    [
      "a limit of 0",
      { maxCompletionsPerTeam: 0 },
      { field: "maxCompletionsPerTeam", code: "invalidCompletionLimit" },
    ],
    [
      "a negative limit",
      { maxCompletionsPerTeam: -1 },
      { field: "maxCompletionsPerTeam", code: "invalidCompletionLimit" },
    ],
    [
      "a fractional limit",
      { maxCompletionsPerTeam: 1.5 },
      { field: "maxCompletionsPerTeam", code: "invalidCompletionLimit" },
    ],
  ])("refuses %s", (_, change, issue) => {
    expect(missionIssues(draft(change))).toEqual([issue]);
  });

  test.each<[string, Partial<MissionDraft>]>([
    ["a 1-character title", { title: "a" }],
    ["an 80-character title padded with spaces", { title: `  ${"a".repeat(80)}  ` }],
    ["a 2000-character criterion", { description: "a".repeat(2000) }],
    ["a 2000-character criterion padded with spaces", { description: ` ${"a".repeat(2000)} ` }],
    ["a window one millisecond long", { endsAt: START + 1 }],
    ["1 point", { points: 1 }],
    ["1000 points", { points: 1000 }],
    ["an unlimited (null) limit", { maxCompletionsPerTeam: null }],
    ["a limit of 6", { maxCompletionsPerTeam: 6 }],
  ])("accepts %s", (_, change) => {
    expect(missionIssues(draft(change))).toEqual([]);
  });

  test("reports every broken field, in form order", () => {
    expect(
      missionIssues(
        draft({ title: "", description: "", endsAt: START, points: 0, maxCompletionsPerTeam: 0 }),
      ),
    ).toEqual([
      { field: "title", code: "invalidMissionTitle" },
      { field: "description", code: "invalidMissionDescription" },
      { field: "window", code: "invalidMissionWindow" },
      { field: "points", code: "invalidMissionPoints" },
      { field: "maxCompletionsPerTeam", code: "invalidCompletionLimit" },
    ]);
  });
});

describe("teamClaimState", () => {
  test.each<[string, Parameters<typeof teamClaimState>[0], TeamClaimState]>([
    [
      "a single-completion Mission never claimed",
      { limit: 1, approvedCount: 0, pending: false },
      { kind: "claimable", completionsLeft: null },
    ],
    [
      "a repeatable Mission with one completion left",
      { limit: 3, approvedCount: 2, pending: false },
      { kind: "claimable", completionsLeft: 1 },
    ],
    [
      "a limited Mission partly used",
      { limit: 3, approvedCount: 1, pending: false },
      { kind: "claimable", completionsLeft: 2 },
    ],
    [
      "a limited Mission used up",
      { limit: 1, approvedCount: 1, pending: false },
      { kind: "completed" },
    ],
    [
      "a limit lowered below the approved count",
      { limit: 2, approvedCount: 3, pending: false },
      { kind: "completed" },
    ],
    [
      "a limited Mission with a pending claim",
      { limit: 3, approvedCount: 1, pending: true },
      { kind: "pending" },
    ],
    [
      "a used-up Mission with a pending claim",
      { limit: 1, approvedCount: 1, pending: true },
      { kind: "completed" },
    ],
    [
      "an unlimited Mission never claimed",
      { limit: null, approvedCount: 0, pending: false },
      { kind: "claimable", completionsLeft: null },
    ],
    [
      "an unlimited Mission claimed often",
      { limit: null, approvedCount: 12, pending: false },
      { kind: "claimable", completionsLeft: null },
    ],
    [
      "an unlimited Mission with a pending claim",
      { limit: null, approvedCount: 4, pending: true },
      { kind: "pending" },
    ],
  ])("%s", (_, input, state) => {
    expect(teamClaimState(input)).toEqual(state);
  });
});

describe("claimBlock", () => {
  const team = { limit: 1, approvedCount: 0, pending: false };
  test.each<[string, Parameters<typeof claimBlock>[0], ReturnType<typeof claimBlock>]>([
    [
      "no live Team",
      { competitionStatus: "ended", missionStatus: "closed", team: undefined },
      "notOnTeam",
    ],
    [
      "an ended Competition",
      { competitionStatus: "ended", missionStatus: "closed", team },
      "competitionEnded",
    ],
    [
      "a Competition in registration",
      { competitionStatus: "registration", missionStatus: "closed", team },
      "competitionNotActive",
    ],
    [
      "a closed Mission",
      { competitionStatus: "active", missionStatus: "closed", team: { ...team, pending: true } },
      "invalidTransition",
    ],
    [
      "a pending claim on a used-up limit",
      {
        competitionStatus: "active",
        missionStatus: "open",
        team: { limit: 1, approvedCount: 1, pending: true },
      },
      "claimPending",
    ],
    [
      "a used-up limit",
      {
        competitionStatus: "active",
        missionStatus: "open",
        team: { limit: 2, approvedCount: 2, pending: false },
      },
      "completionLimitReached",
    ],
    [
      "an Unlimited Mission claimed often",
      {
        competitionStatus: "active",
        missionStatus: "open",
        team: { limit: null, approvedCount: 9, pending: false },
      },
      undefined,
    ],
  ])("%s", (_, input, block) => {
    expect(claimBlock(input)).toBe(block);
  });
});

describe("teamClaimStateText", () => {
  test.each<[string, Parameters<typeof teamClaimState>[0], string]>([
    [
      "a repeatable Mission says how many are left",
      { limit: 3, approvedCount: 0, pending: false },
      "3 left",
    ],
    ["down to its last completion", { limit: 2, approvedCount: 1, pending: false }, "1 left"],
    ["a single-completion Mission", { limit: 1, approvedCount: 0, pending: false }, "Claimable"],
    ["an Unlimited Mission", { limit: null, approvedCount: 5, pending: false }, "Claimable"],
    ["a pending claim", { limit: 3, approvedCount: 0, pending: true }, "Pending"],
    ["a used-up limit", { limit: 2, approvedCount: 2, pending: false }, "Completed"],
  ])("%s", (_, input, text) => {
    expect(teamClaimStateText(teamClaimState(input), "en")).toBe(text);
  });
});

describe("claimChanges", () => {
  const before = { note: "Found it", linkedEntryIds: ["E1", "E2"] };
  const exact = { ignoreNoteWhitespace: false };
  const trimmed = { ignoreNoteWhitespace: true };

  test("an untouched claim sends nothing", () => {
    expect(claimChanges(before, { note: "Found it", linkedEntryIds: ["E1", "E2"] }, exact)).toEqual(
      {},
    );
    expect(claimChanges({ linkedEntryIds: [] }, { note: "", linkedEntryIds: [] }, exact)).toEqual(
      {},
    );
  });

  test("a changed note is sent as typed", () => {
    expect(
      claimChanges(before, { note: "Found two ", linkedEntryIds: ["E1", "E2"] }, exact),
    ).toEqual({
      note: "Found two ",
    });
  });

  test("whitespace around the note counts as a change only when the caller says so", () => {
    const padded = { note: " Found it ", linkedEntryIds: ["E1", "E2"] };
    expect(claimChanges(before, padded, exact)).toEqual({ note: " Found it " });
    expect(claimChanges(before, padded, trimmed)).toEqual({});
    expect(
      claimChanges(before, { note: "Found two ", linkedEntryIds: ["E1", "E2"] }, trimmed),
    ).toEqual({
      note: "Found two ",
    });
  });

  test("links are sent whole when the set changed, in any order counting as the same", () => {
    expect(claimChanges(before, { note: "Found it", linkedEntryIds: ["E2", "E1"] }, exact)).toEqual(
      {},
    );
    expect(claimChanges(before, { note: "Found it", linkedEntryIds: ["E1"] }, exact)).toEqual({
      linkedEntryIds: ["E1"],
    });
    expect(claimChanges(before, { note: "Found it", linkedEntryIds: ["E1", "E3"] }, exact)).toEqual(
      {
        linkedEntryIds: ["E1", "E3"],
      },
    );
  });

  test("Evidence is sent only when given, as the whole set", () => {
    const after = { note: "Found it", linkedEntryIds: ["E1", "E2"], storageIds: ["S1", "S3"] };
    expect(claimChanges(before, after, exact)).toEqual({ storageIds: ["S1", "S3"] });
  });
});
