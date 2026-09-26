import { describe, expect, test } from "bun:test";
import {
  type CompetitionStatus,
  type Grants,
  mobileDefaultCompetition,
  SECTION_KEYS,
  type SectionKey,
  sectionVisible,
  type ShellCompetition,
  webLandingCompetition,
} from "./index";

const STATUSES: readonly CompetitionStatus[] = ["draft", "registration", "active", "ended"];

function row(
  _id: string,
  status: CompetitionStatus,
  extra: Partial<Omit<ShellCompetition, "_id" | "status">> = {},
): ShellCompetition {
  return { _id, status, registrationOpensAt: 0, membership: "spectator", ...extra };
}

const player = { membership: "player" } as const;
const captain = { membership: "captain" } as const;
const reviewer = { competitionRole: "reviewer" } as const;
const manager = { competitionRole: "competition_manager" } as const;
const opens = (registrationOpensAt: number) => ({ registrationOpensAt });

describe("webLandingCompetition", () => {
  test.each<[string, ShellCompetition[], string | null | undefined, string | null]>([
    [
      "a remembered id in the rows wins over an earlier Membership row",
      [row("a", "active", player), row("b", "active")],
      "b",
      "b",
    ],
    [
      "a stale remembered id falls through to the first live TeamMember",
      [row("a", "active"), row("b", "ended", captain), row("c", "active", player)],
      "gone",
      "b",
    ],
    [
      "a stale remembered id falls through to the first competitionRole",
      [row("a", "active"), row("b", "registration", reviewer), row("c", "active", player)],
      "gone",
      "b",
    ],
    [
      "a remembered draft in the rows is returned",
      [row("a", "active", player), row("d", "draft", manager)],
      "d",
      "d",
    ],
    [
      "no remembered id and only Spectator rows is null",
      [row("a", "active"), row("b", "registration")],
      null,
      null,
    ],
    [
      "no remembered id falls to the first Membership row",
      [row("a", "active"), row("b", "ended", player)],
      undefined,
      "b",
    ],
    ["empty rows is null", [], "a", null],
    ["empty rows with nothing remembered is null", [], undefined, null],
  ])("%s", (_, rows, remembered, expected) => {
    expect(webLandingCompetition(rows, remembered)).toBe(expected);
  });
});

describe("mobileDefaultCompetition", () => {
  const cases: [string, ShellCompetition[], string | null | undefined, string | null][] = [
    [
      "a remembered non-draft id wins",
      [row("a", "active", player), row("b", "ended")],
      "b",
      "b",
    ],
    [
      "a remembered draft id is skipped",
      [row("d", "draft", manager), row("a", "active", player)],
      "d",
      "a",
    ],
    [
      "a stale remembered id falls through",
      [row("a", "ended"), row("b", "registration", captain)],
      "gone",
      "b",
    ],
    [
      "step 2 ignores an ended Membership row and picks an active one",
      [row("e", "ended", player), row("a", "active", player)],
      null,
      "a",
    ],
    [
      "step 2 picks a registration row with Membership",
      [row("e", "ended", captain), row("r", "registration", captain), row("a", "active")],
      null,
      "r",
    ],
    [
      "step 2 does not count a competitionRole alone",
      [row("a", "active", reviewer), row("r", "registration", opens(5))],
      null,
      "r",
    ],
    [
      "step 3 picks the registration row with the latest registrationOpensAt",
      [
        row("r1", "registration", opens(10)),
        row("a", "active"),
        row("r2", "registration", opens(30)),
        row("r3", "registration", opens(20)),
      ],
      undefined,
      "r2",
    ],
    [
      "step 3 breaks a tie with the earlier row",
      [row("r1", "registration", opens(30)), row("r2", "registration", opens(30))],
      undefined,
      "r1",
    ],
    [
      "step 3 never picks a draft with a later registrationOpensAt",
      [row("d", "draft", opens(99)), row("r", "registration", opens(1))],
      undefined,
      "r",
    ],
    [
      "only ended and draft rows is null",
      [row("e", "ended", player), row("d", "draft", { ...captain, ...manager })],
      "d",
      null,
    ],
    ["only Spectator rows is null", [row("a", "active"), row("b", "ended")], undefined, null],
    ["empty rows is null", [], "a", null],
  ];

  test.each(cases)("%s", (_, rows, remembered, expected) => {
    expect(mobileDefaultCompetition(rows, remembered)).toBe(expected);
  });

  test("never returns a draft, whatever is remembered", () => {
    for (const [, rows, remembered] of cases) {
      const drafts = rows.filter((r) => r.status === "draft").map((r) => r._id);
      for (const id of [remembered, ...rows.map((r) => r._id)]) {
        const picked = mobileDefaultCompetition(rows, id);
        expect(drafts).not.toContain(picked as string);
      }
    }
  });
});

describe("sectionVisible", () => {
  const PUBLIC: readonly SectionKey[] = ["overview", "standings", "teams", "missions"];
  const REVIEW: readonly SectionKey[] = ["review", "review/entries", "review/claims"];
  const MANAGE: readonly SectionKey[] = [
    "manage",
    "manage/configuration",
    "manage/missions",
    "manage/roles",
    "manage/ledger",
  ];

  test("SECTION_KEYS is exactly the public, entries, review and manage keys", () => {
    expect<string[]>([...SECTION_KEYS].sort()).toEqual(
      [...PUBLIC, "entries", ...REVIEW, ...MANAGE].sort(),
    );
  });

  const onTeam = (role: "member" | "captain") => ({ teamMember: { teamId: "t1", role } });

  const personas: [string, Grants, readonly SectionKey[]][] = [
    ["a Spectator", { systemRoles: [] }, PUBLIC],
    ["a Player", { systemRoles: [], ...onTeam("member") }, [...PUBLIC, "entries"]],
    ["a Captain", { systemRoles: [], ...onTeam("captain") }, [...PUBLIC, "entries"]],
    ["a Reviewer", { systemRoles: [], ...reviewer }, [...PUBLIC, ...REVIEW]],
    [
      "a Reviewer who is also a Player",
      { systemRoles: [], ...reviewer, ...onTeam("member") },
      [...PUBLIC, "entries", ...REVIEW],
    ],
    ["a Competition manager", { systemRoles: [], ...manager }, [...PUBLIC, ...REVIEW, ...MANAGE]],
    [
      "a Competition manager who is also a Captain",
      { systemRoles: [], ...manager, ...onTeam("captain") },
      [...PUBLIC, "entries", ...REVIEW, ...MANAGE],
    ],
    ["an Organizer", { systemRoles: ["organizer"] }, PUBLIC],
    ["an Admin", { systemRoles: ["admin"] }, [...PUBLIC, ...REVIEW, ...MANAGE]],
  ];

  test.each(personas)("%s sees exactly its sections, on every status", (_, grants, visible) => {
    for (const status of STATUSES) {
      for (const key of SECTION_KEYS) {
        expect({ status, key, visible: sectionVisible(key, grants, status) }).toEqual({
          status,
          key,
          visible: visible.includes(key),
        });
      }
    }
  });
});
