import { describe, expect, test } from "bun:test";
import { m } from "@urban-legends/i18n";
import {
  claimIssue,
  claimRefusalText,
  entryRefusalText,
  REFUSAL_CODES,
  refusalKind,
} from "./refusals";

// A Refusal as a client receives it: a `ConvexError` carries it as `data`.
const refused = (data: object) => Object.assign(new Error("refused"), { data });

describe("entryRefusalText", () => {
  const breach = {
    cap: { scope: "user", window: "day", max: 1, counts: "all" },
    userId: "u1",
    windowStart: Date.UTC(2026, 2, 12),
  } as const;
  const options = (name?: string) => ({
    timeZone: "Europe/Lisbon",
    memberName: () => name,
    locale: "en" as const,
  });

  test("names the member and day of a capReached refusal", () => {
    const error = refused({ code: "capReached", ...breach });
    expect(entryRefusalText(error, options("Ana"))).toBe(
      "Ana already has 1 entry on Mar 12 (limit: 1 per person per day).",
    );
  });

  test("falls back to the bare capReached message when the member is unknown", () => {
    const error = refused({ code: "capReached", ...breach });
    expect(entryRefusalText(error, options())).toBe(m["error.capReached"]({}, { locale: "en" }));
  });

  test("gives invalidEvidenceCount its range", () => {
    const error = refused({ code: "invalidEvidenceCount", min: 1, max: 5 });
    expect(entryRefusalText(error, options())).toBe("Add 1 to 5 images.");
  });

  test("words invalidTransition as an Entry that moved on", () => {
    expect(entryRefusalText(refused({ code: "invalidTransition" }), options())).toBe(
      "This entry changed in the meantime. Check it and try again.",
    );
  });

  test("renders any other refusal as refusalMessage does", () => {
    const error = refused({ code: "occurredOutsideWindow" });
    expect(entryRefusalText(error, options())).toBe(
      "That time is outside the scoring window, or still in the future.",
    );
  });

  test("renders in the locale asked for", () => {
    const error = refused({ code: "occurredOutsideWindow" });
    expect(entryRefusalText(error, { ...options(), locale: "pt" })).toBe(
      m["error.occurredOutsideWindow"]({}, { locale: "pt" }),
    );
  });
});

describe("claimRefusalText", () => {
  test("words invalidTransition as a Mission no longer open when claiming, and a claim that moved on when editing", () => {
    const error = refused({ code: "invalidTransition" });
    expect(claimRefusalText(error, "create", "en")).toBe("This mission isn't open for claims.");
    expect(claimRefusalText(error, "edit", "en")).toBe(
      "This claim changed in the meantime. Check it and try again.",
    );
  });

  test("reads the claim-blocking refusals as Claim's disabled reasons", () => {
    expect(claimRefusalText(refused({ code: "claimPending" }), "create", "en")).toBe(
      "Your team already has a claim awaiting review.",
    );
  });

  test("gives invalidEvidenceCount the allowance the refusal carries", () => {
    const error = refused({ code: "invalidEvidenceCount", min: 0, max: 10 });
    expect(claimRefusalText(error, "edit", "en")).toBe("Add at most 10 images.");
  });

  test("speaks of the note for invalidDescription", () => {
    expect(claimRefusalText(refused({ code: "invalidDescription" }), "create", "en")).toBe(
      "Keep the note to 280 characters.",
    );
  });
});

describe("claimIssue", () => {
  test("passes a short note and up to the allowance of images", () => {
    expect(claimIssue("At dawn.", 10, { locale: "en" })).toBeNull();
  });

  test("refuses a long note before counting images", () => {
    expect(claimIssue("x".repeat(281), 11, { locale: "en" })).toBe(
      "Keep the note to 280 characters.",
    );
  });

  test("refuses more images than the allowance", () => {
    expect(claimIssue("", 11, { locale: "en" })).toBe("Add at most 10 images.");
    expect(claimIssue("", 11, { locale: "en", max: 11 })).toBeNull();
  });
});

describe("refusalKind", () => {
  test.each(["unauthenticated", "notProvisioned", "userDeleted", "forbidden", "notFound"] as const)(
    "%s is an auth refusal",
    (code) => {
      expect(refusalKind(code)).toBe("auth");
    },
  );

  test("every other code has a kind, and it is domain", () => {
    const kinds = REFUSAL_CODES.map((code) => [code, refusalKind(code)] as const);
    expect(kinds.filter(([, kind]) => kind !== "auth" && kind !== "domain")).toEqual([]);
    expect(kinds.filter(([, kind]) => kind === "auth")).toHaveLength(5);
  });
});
