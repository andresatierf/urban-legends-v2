import { describe, expect, test } from "bun:test";
import {
  canTransition,
  displayName,
  isTimezone,
  JOIN_MESSAGE_MAX,
  JOIN_REQUEST_TTL_MS,
  nextLifecycleStep,
  REFUSAL_CODES,
  TEAM_NAME_MAX,
  TIMEZONES,
  UNNAMED_USER_NAME,
} from "./index";

describe("canTransition", () => {
  test("follows the competition lifecycle in order", () => {
    expect(canTransition("draft", "registration")).toBe(true);
    expect(canTransition("registration", "active")).toBe(true);
    expect(canTransition("active", "ended")).toBe(true);
  });

  test("never moves backwards or skips a phase", () => {
    expect(canTransition("draft", "active")).toBe(false);
    expect(canTransition("ended", "draft")).toBe(false);
  });
});

describe("nextLifecycleStep", () => {
  test.each([
    ["draft", "registration"],
    ["registration", "active"],
    ["active", "ended"],
    ["ended", null],
  ] as const)("%s steps to %s", (from, to) => {
    expect(nextLifecycleStep(from)).toBe(to);
  });
});

describe("REFUSAL_CODES", () => {
  test("lists the forty-four refusal codes in order", () => {
    expect(REFUSAL_CODES).toEqual([
      "unauthenticated",
      "notProvisioned",
      "userDeleted",
      "forbidden",
      "notFound",
      "invalidTimezone",
      "nameTaken",
      "invalidDates",
      "invalidTransition",
      "invalidConfiguration",
      "tierInUse",
      "configurationConflict",
      "timezoneLocked",
      "competitionEnded",
      "registrationClosed",
      "alreadyOnTeam",
      "teamFull",
      "teamClosed",
      "requestPending",
      "requestRejected",
      "requestExpired",
      "requestResolved",
      "captainMustTransfer",
      "invalidName",
      "invalidMessage",
      "invalidAmount",
      "invalidReason",
      "notOnTeam",
      "alreadyReversed",
      "competitionNotActive",
      "occurredOutsideWindow",
      "unknownTier",
      "invalidDescription",
      "invalidUpload",
      "invalidEvidenceCount",
      "capReached",
      "invalidMissionTitle",
      "invalidMissionDescription",
      "invalidMissionPoints",
      "invalidCompletionLimit",
      "invalidMissionWindow",
      "completionLimitReached",
      "claimPending",
      "invalidLinkedEntry",
    ]);
  });
});

describe("Team constants", () => {
  test("a JoinRequest lasts seven days, a Team name 40 characters and a message 280", () => {
    expect(JOIN_REQUEST_TTL_MS).toBe(604_800_000);
    expect(TEAM_NAME_MAX).toBe(40);
    expect(JOIN_MESSAGE_MAX).toBe(280);
  });
});

describe("displayName", () => {
  test("joins first and last name", () => {
    expect(displayName({ firstName: "Ana", lastName: "Silva", email: "ana@x.com" })).toBe(
      "Ana Silva",
    );
  });

  test("uses whichever name part is present", () => {
    expect(displayName({ firstName: "Ana" })).toBe("Ana");
    expect(displayName({ lastName: "Silva" })).toBe("Silva");
  });

  test("trims surrounding whitespace", () => {
    expect(displayName({ firstName: "  Ana ", lastName: " Silva  " })).toBe("Ana Silva");
  });

  test("falls back to the email local part", () => {
    expect(displayName({ email: "ana@x.com" })).toBe("ana");
    expect(displayName({ firstName: "  ", lastName: "", email: "ana@x.com" })).toBe("ana");
  });

  test("is the unnamed placeholder with nothing to show", () => {
    expect(displayName({})).toBe(UNNAMED_USER_NAME);
    expect(displayName({ email: "@x.com" })).toBe(UNNAMED_USER_NAME);
  });

  test("is the deleted marker whatever fields remain", () => {
    expect(
      displayName({ firstName: "Ana", lastName: "Silva", email: "ana@x.com", deletedAt: 1 }),
    ).toEqual({ deleted: true });
    expect(displayName({ deletedAt: 1 })).toEqual({ deleted: true });
  });
});

describe("TIMEZONES", () => {
  test("every entry is a zone Intl accepts", () => {
    for (const timeZone of TIMEZONES) {
      expect(() => new Intl.DateTimeFormat("en-US", { timeZone })).not.toThrow();
    }
  });

  test("has no duplicates", () => {
    expect(new Set(TIMEZONES).size).toBe(TIMEZONES.length);
  });

  test("lists canonical Zone names", () => {
    expect(TIMEZONES).toContain("Europe/Lisbon");
    expect(TIMEZONES).toContain("America/New_York");
    expect(TIMEZONES).toContain("Etc/UTC");
  });

  test("leaves out links, legacy aliases and inverted-sign zones", () => {
    for (const zone of [
      "US/Eastern",
      "UTC",
      "Asia/Calcutta",
      "Europe/Kiev",
      "Factory",
      "Etc/GMT+1",
    ]) {
      expect(TIMEZONES).not.toContain(zone);
    }
  });
});

describe("isTimezone", () => {
  test("accepts a listed zone", () => {
    expect(isTimezone("Europe/Lisbon")).toBe(true);
  });

  test.each(["US/Eastern", "+01:00", ""])("refuses %j", (zone) => {
    expect(isTimezone(zone)).toBe(false);
  });
});
