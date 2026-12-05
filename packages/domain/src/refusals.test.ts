import { describe, expect, test } from "bun:test";
import { m } from "@urban-legends/i18n";
import { entryRefusalText } from "./refusals";

// A Refusal as a client receives it: a `ConvexError` carries it as `data`.
const refused = (data: object) => Object.assign(new Error("refused"), { data });

describe("entryRefusalText", () => {
  const breach = {
    cap: { scope: "user", window: "day", max: 1, counts: "all" },
    userId: "u1",
    windowStart: Date.UTC(2026, 2, 12),
  } as const;
  const options = (name?: string) => ({ timeZone: "Europe/Lisbon", memberName: () => name, locale: "en" as const });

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
