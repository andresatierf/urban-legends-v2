import { describe, expect, test } from "bun:test";
import { BLANK_CONFIGURATION, type Configuration, PRESETS } from "./configuration";
import { m } from "@urban-legends/i18n";
import {
  type CapEntry,
  capBreach,
  capReachedText,
  capWindow,
  ENTRY_DESCRIPTION_MAX,
  EVIDENCE_MAX_BYTES,
  isEvidenceContentType,
  scoreEntry,
  tightestCap,
} from "./entries";

// 2025: ratio 0.5, 2026: count 2. Both: regular 2/20, urbanSports 3/30.
const RATIO = PRESETS["2025"].config;
const COUNT = PRESETS["2026"].config;

describe("scoreEntry", () => {
  test.each([
    ["below the ratio", 1, 4, false, 2],
    ["exactly at the ratio", 2, 4, true, 20],
    ["above the ratio", 3, 4, true, 20],
    ["on a solo Team", 1, 1, true, 20],
  ])("a ratio rule %s", (_, fulfilledCount, teamSize, groupQualified, points) => {
    expect(scoreEntry(RATIO, { tierKey: "regular", fulfilledCount, teamSize })).toEqual({
      groupQualified,
      tierPoints: points,
      points,
    });
  });

  test.each([
    ["below the count", 1, false, 3],
    ["exactly at the count", 2, true, 30],
    ["above the count", 3, true, 30],
  ])("a count rule %s", (_, fulfilledCount, groupQualified, points) => {
    expect(scoreEntry(COUNT, { tierKey: "urbanSports", fulfilledCount, teamSize: 5 })).toEqual({
      groupQualified,
      tierPoints: points,
      points,
    });
  });

  test("a ratio that lands exactly on a decimal minimum qualifies", () => {
    const config: Configuration = {
      ...RATIO,
      scoring: { ...RATIO.scoring, groupRule: { kind: "ratio", min: 0.6 } },
    };
    expect(
      scoreEntry(config, { tierKey: "regular", fulfilledCount: 3, teamSize: 5 }).groupQualified,
    ).toBe(true);
    expect(
      scoreEntry(config, { tierKey: "regular", fulfilledCount: 2, teamSize: 5 }).groupQualified,
    ).toBe(false);
  });

  test("an unknown Tier throws", () => {
    expect(() =>
      scoreEntry(BLANK_CONFIGURATION("Europe/Lisbon"), {
        tierKey: "nope",
        fulfilledCount: 1,
        teamSize: 1,
      }),
    ).toThrow();
  });
});

const LISBON = "Europe/Lisbon";
const DAY_CAP = { scope: "user", window: "day", max: 1, counts: "all" } as const;
const WEEK_GROUP_CAP = { scope: "team", window: "week", max: 2, counts: "group" } as const;

const at = (iso: string) => Date.parse(iso);
const entry = (
  occurredAt: string,
  roster: string[],
  { groupQualified = false, teamId = "t1" } = {},
): CapEntry => ({
  teamId,
  roster,
  occurredAt: at(occurredAt),
  groupQualified,
});

describe("capBreach", () => {
  test("a user Cap catches a roster member who already has an Entry that day", () => {
    expect(
      capBreach({
        caps: [DAY_CAP],
        timeZone: LISBON,
        candidate: entry("2026-03-12T18:00:00Z", ["ana", "bea"]),
        counted: [entry("2026-03-12T08:00:00Z", ["bea"])],
      }),
    ).toEqual({ cap: DAY_CAP, userId: "bea", windowStart: at("2026-03-12T00:00:00Z"), count: 1 });
  });

  test("nothing is breached under the limit or with no Caps", () => {
    const candidate = entry("2026-03-12T18:00:00Z", ["ana"]);
    const counted = [entry("2026-03-12T08:00:00Z", ["ana"])];
    expect(capBreach({ caps: [], timeZone: LISBON, candidate, counted })).toBeNull();
    expect(
      capBreach({ caps: [{ ...DAY_CAP, max: 2 }], timeZone: LISBON, candidate, counted }),
    ).toBeNull();
  });

  test("a user Cap counts the member's Entries on any Team", () => {
    expect(
      capBreach({
        caps: [DAY_CAP],
        timeZone: LISBON,
        candidate: entry("2026-03-12T18:00:00Z", ["ana"]),
        counted: [entry("2026-03-12T08:00:00Z", ["ana"], { teamId: "t2" })],
      })?.userId,
    ).toBe("ana");
  });

  test("the day is the Competition's, not UTC's", () => {
    // Lisbon is UTC+1 in summer: 23:30Z on 11 Jun is already 12 Jun there.
    const candidate = entry("2026-06-12T10:00:00Z", ["ana"]);
    expect(
      capBreach({
        caps: [DAY_CAP],
        timeZone: LISBON,
        candidate,
        counted: [entry("2026-06-11T23:30:00Z", ["ana"])],
      }),
    ).toEqual({ cap: DAY_CAP, userId: "ana", windowStart: at("2026-06-11T23:00:00Z"), count: 1 });
    expect(
      capBreach({
        caps: [DAY_CAP],
        timeZone: LISBON,
        candidate,
        counted: [entry("2026-06-11T22:30:00Z", ["ana"])],
      }),
    ).toBeNull();
  });

  test.each([
    // Spring forward on 29 Mar: a 23-hour day from 00:00Z to 23:00Z.
    [
      "the short spring day",
      "2026-03-29T00:10:00Z",
      "2026-03-29T22:50:00Z",
      "2026-03-29T23:10:00Z",
      "2026-03-29T00:00:00Z",
    ],
    // Fall back on 25 Oct: a 25-hour day from 23:00Z the day before to 00:00Z the day after.
    [
      "the long autumn day",
      "2026-10-24T23:10:00Z",
      "2026-10-25T23:50:00Z",
      "2026-10-26T00:10:00Z",
      "2026-10-24T23:00:00Z",
    ],
  ])("a DST day spans %s", (_, first, last, nextDay, windowStart) => {
    const counted = [entry(first, ["ana"])];
    expect(
      capBreach({ caps: [DAY_CAP], timeZone: LISBON, candidate: entry(last, ["ana"]), counted }),
    ).toEqual({
      cap: DAY_CAP,
      userId: "ana",
      windowStart: at(windowStart),
      count: 1,
    });
    expect(
      capBreach({ caps: [DAY_CAP], timeZone: LISBON, candidate: entry(nextDay, ["ana"]), counted }),
    ).toBeNull();
  });

  describe("a team week Cap on group Entries", () => {
    // Mon 9 Mar to Sun 15 Mar 2026, Lisbon on UTC+0.
    const twoGroups = [
      entry("2026-03-09T00:00:00Z", ["ana", "bea"], { groupQualified: true }),
      entry("2026-03-15T23:59:00Z", ["ana", "bea"], { groupQualified: true }),
    ];

    test("catches a third group Entry in the same ISO week", () => {
      expect(
        capBreach({
          caps: [WEEK_GROUP_CAP],
          timeZone: LISBON,
          candidate: entry("2026-03-12T12:00:00Z", ["ana", "bea"], { groupQualified: true }),
          counted: twoGroups,
        }),
      ).toEqual({ cap: WEEK_GROUP_CAP, windowStart: at("2026-03-09T00:00:00Z"), count: 2 });
    });

    test("leaves out a candidate that isn't group", () => {
      expect(
        capBreach({
          caps: [WEEK_GROUP_CAP],
          timeZone: LISBON,
          candidate: entry("2026-03-12T12:00:00Z", ["ana"]),
          counted: twoGroups,
        }),
      ).toBeNull();
    });

    test("counts neither individual Entries nor another Team's", () => {
      expect(
        capBreach({
          caps: [WEEK_GROUP_CAP],
          timeZone: LISBON,
          candidate: entry("2026-03-12T12:00:00Z", ["ana", "bea"], { groupQualified: true }),
          counted: [
            twoGroups[0]!,
            entry("2026-03-10T12:00:00Z", ["ana"]),
            entry("2026-03-10T12:00:00Z", ["x", "y"], { groupQualified: true, teamId: "t2" }),
          ],
        }),
      ).toBeNull();
    });

    test("starts each week on Monday", () => {
      expect(
        capBreach({
          caps: [WEEK_GROUP_CAP],
          timeZone: LISBON,
          candidate: entry("2026-03-16T00:00:00Z", ["ana", "bea"], { groupQualified: true }),
          counted: twoGroups,
        }),
      ).toBeNull();
    });
  });

  test("a counts-all team Cap counts every Entry", () => {
    const cap = { scope: "team", window: "day", max: 1, counts: "all" } as const;
    expect(
      capBreach({
        caps: [cap],
        timeZone: LISBON,
        candidate: entry("2026-03-12T18:00:00Z", ["ana"]),
        counted: [entry("2026-03-12T08:00:00Z", ["bea"])],
      }),
    ).toEqual({ cap, windowStart: at("2026-03-12T00:00:00Z"), count: 1 });
  });

  test("an ISO week runs across the new year in a non-UTC zone", () => {
    const zone = "America/New_York";
    const cap = { scope: "user", window: "week", max: 1, counts: "all" } as const;
    // Mon 29 Dec 2025 00:00 in New York is 05:00Z; Sun 4 Jan 2026 23:00 there is 5 Jan 04:00Z.
    const counted = [entry("2025-12-29T05:00:00Z", ["ana"])];
    expect(
      capBreach({
        caps: [cap],
        timeZone: zone,
        candidate: entry("2026-01-05T04:00:00Z", ["ana"]),
        counted,
      }),
    ).toEqual({ cap, userId: "ana", windowStart: at("2025-12-29T05:00:00Z"), count: 1 });
    expect(
      capBreach({
        caps: [cap],
        timeZone: zone,
        candidate: entry("2026-01-05T05:00:00Z", ["ana"]),
        counted,
      }),
    ).toBeNull();
    // Sun 28 Dec 23:59 in New York belongs to the week before.
    expect(
      capBreach({
        caps: [cap],
        timeZone: zone,
        candidate: entry("2025-12-29T04:59:00Z", ["ana"]),
        counted,
      }),
    ).toBeNull();
  });

  test("a week after a DST change starts at its Monday's local midnight", () => {
    // Mon 30 Mar 2026 in Lisbon (now UTC+1) starts at 29 Mar 23:00Z.
    const cap = { scope: "user", window: "week", max: 1, counts: "all" } as const;
    const candidate = entry("2026-04-05T12:00:00Z", ["ana"]);
    expect(
      capBreach({
        caps: [cap],
        timeZone: LISBON,
        candidate,
        counted: [entry("2026-03-29T23:00:00Z", ["ana"])],
      }),
    ).toEqual({ cap, userId: "ana", windowStart: at("2026-03-29T23:00:00Z"), count: 1 });
    expect(
      capBreach({
        caps: [cap],
        timeZone: LISBON,
        candidate,
        counted: [entry("2026-03-29T22:59:00Z", ["ana"])],
      }),
    ).toBeNull();
  });

  test("reports the first Cap in configured order, then the first member in roster order", () => {
    const candidate = entry("2026-03-12T18:00:00Z", ["ana", "bea", "caio"], {
      groupQualified: true,
    });
    const counted = [
      entry("2026-03-10T08:00:00Z", ["bea", "caio"], { groupQualified: true }),
      entry("2026-03-11T08:00:00Z", ["bea", "caio"], { groupQualified: true }),
      entry("2026-03-12T08:00:00Z", ["caio"]),
      entry("2026-03-12T09:00:00Z", ["bea"]),
    ];
    expect(
      capBreach({ caps: [DAY_CAP, WEEK_GROUP_CAP], timeZone: LISBON, candidate, counted }),
    ).toEqual({
      cap: DAY_CAP,
      userId: "bea",
      windowStart: at("2026-03-12T00:00:00Z"),
      count: 1,
    });
    expect(
      capBreach({ caps: [WEEK_GROUP_CAP, DAY_CAP], timeZone: LISBON, candidate, counted }),
    ).toEqual({
      cap: WEEK_GROUP_CAP,
      windowStart: at("2026-03-09T00:00:00Z"),
      count: 2,
    });
  });
});

describe("tightestCap", () => {
  const check = (counted: CapEntry[], caps = [DAY_CAP, WEEK_GROUP_CAP].map(roomy)) =>
    tightestCap({
      caps,
      timeZone: LISBON,
      candidate: entry("2026-03-12T18:00:00Z", ["ana", "bea"], { groupQualified: true }),
      counted,
    });
  // Three Entries more than the Cap allows.
  function roomy<C extends { max: number }>(cap: C) {
    return { ...cap, max: cap.max + 3 };
  }

  test("is the Cap and member with the least room left", () => {
    const beas = (hour: string) => entry(`2026-03-12T${hour}:00:00Z`, ["bea"]);
    expect(check([beas("08"), beas("09")])).toEqual({
      cap: { ...DAY_CAP, max: 4 },
      userId: "bea",
      windowStart: at("2026-03-12T00:00:00Z"),
      count: 2,
    });
  });

  test("takes the first in configured order when they are level", () => {
    expect(check([])).toEqual({
      cap: { ...DAY_CAP, max: 4 },
      userId: "ana",
      windowStart: at("2026-03-12T00:00:00Z"),
      count: 0,
    });
  });

  test("is null when no Cap applies", () => {
    expect(check([], [])).toBeNull();
  });
});

describe("capReachedText", () => {
  test.each([
    [
      "en",
      { cap: DAY_CAP, userId: "ana", windowStart: at("2026-03-12T00:00:00Z") },
      "Ana already has 1 entry on Mar 12 (limit: 1 per person per day).",
    ],
    [
      "pt",
      { cap: DAY_CAP, userId: "ana", windowStart: at("2026-03-12T00:00:00Z") },
      "Ana já tem 1 registo a 12 de mar. (limite: 1 por pessoa por dia).",
    ],
    [
      "en",
      { cap: WEEK_GROUP_CAP, windowStart: at("2026-03-09T00:00:00Z") },
      "Your team already has 2 group entries in the week of Mar 9 (limit: 2 per team per week).",
    ],
    [
      "pt",
      { cap: WEEK_GROUP_CAP, windowStart: at("2026-03-09T00:00:00Z") },
      "A tua equipa já tem 2 registos de grupo na semana de 9 de mar. (limite: 2 por equipa por semana).",
    ],
    [
      "en",
      {
        cap: { scope: "user", window: "week", max: 3, counts: "all" },
        userId: "ana",
        windowStart: at("2026-06-07T23:00:00Z"),
      },
      "Ana already has 3 entries in the week of Jun 8 (limit: 3 per person per week).",
    ],
    [
      "en",
      {
        cap: { scope: "team", window: "day", max: 1, counts: "group" },
        windowStart: at("2026-03-12T00:00:00Z"),
      },
      "Your team already has 1 group entry on Mar 12 (limit: 1 per team per day).",
    ],
  ] as const)("in %s: %p", (locale, breach, text) => {
    expect(capReachedText(breach, { member: "Ana", timeZone: LISBON, locale })).toBe(text);
  });

  test("names a Deleted User by the placeholder", () => {
    expect(
      capReachedText(
        { cap: DAY_CAP, userId: "ana", windowStart: at("2026-03-12T00:00:00Z") },
        { member: { deleted: true }, timeZone: LISBON, locale: "en" },
      ),
    ).toStartWith(`${m["user.deleted"]({}, { locale: "en" })} already has`);
  });
});

describe("Entry constants", () => {
  test("a description holds 280 characters and an upload 10 MB", () => {
    expect(ENTRY_DESCRIPTION_MAX).toBe(280);
    expect(EVIDENCE_MAX_BYTES).toBe(10_485_760);
  });

  test.each([
    ["image/jpeg", true],
    ["image/png", true],
    ["image/webp", true],
    ["image/heic", false],
    ["application/pdf", false],
  ])("%s is accepted as Evidence: %p", (type, accepted) => {
    expect(isEvidenceContentType(type)).toBe(accepted);
  });
});

describe("capWindow", () => {
  test("bounds the day or ISO week an instant falls in", () => {
    expect(capWindow("day", at("2026-03-29T12:00:00Z"), LISBON)).toEqual({
      start: at("2026-03-29T00:00:00Z"),
      end: at("2026-03-29T23:00:00Z"),
    });
    expect(capWindow("week", at("2026-03-29T12:00:00Z"), LISBON)).toEqual({
      start: at("2026-03-23T00:00:00Z"),
      end: at("2026-03-29T23:00:00Z"),
    });
  });
});
