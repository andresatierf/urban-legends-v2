import { describe, expect, test } from "bun:test";
import { REFUSAL_CODES } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { ConvexError } from "convex/values";
import { entryRefusalText, refusalMessage } from "./refusal";

test.each([...REFUSAL_CODES])("the %s refusal renders its own message", (code) => {
  expect(refusalMessage(new ConvexError({ code }))).toBe(m[`error.${code}`]());
});

test.each([
  ["a plain Error", new Error("boom")],
  ["a ConvexError with an unknown code", new ConvexError({ code: "nope" })],
  ["a ConvexError with string data", new ConvexError("text")],
  ["undefined", undefined],
  ["a bare string", "x"],
])("%s renders the unknown-error message", (_, error) => {
  expect(refusalMessage(error)).toBe(m["error.unknown"]());
});

describe("entryRefusalText", () => {
  const breach = {
    cap: { scope: "user", window: "day", max: 1, counts: "all" },
    userId: "u1",
    windowStart: Date.UTC(2026, 2, 12),
  } as const;
  const options = (name?: string) => ({ timeZone: "Europe/Lisbon", memberName: () => name });

  test("names the member and day of a capReached refusal", () => {
    const error = new ConvexError({ code: "capReached", ...breach });
    expect(entryRefusalText(error, options("Ana"))).toBe(
      "Ana already has 1 entry on Mar 12 (limit: 1 per person per day).",
    );
  });

  test("falls back to the bare capReached message when the member is unknown", () => {
    const error = new ConvexError({ code: "capReached", ...breach });
    expect(entryRefusalText(error, options())).toBe(m["error.capReached"]());
  });

  test("gives invalidEvidenceCount its range", () => {
    const error = new ConvexError({ code: "invalidEvidenceCount", min: 1, max: 5 });
    expect(entryRefusalText(error, options())).toBe("Add 1 to 5 images.");
  });

  test("renders any other refusal as refusalMessage does", () => {
    const error = new ConvexError({ code: "occurredOutsideWindow" });
    expect(entryRefusalText(error, options())).toBe(m["error.occurredOutsideWindow"]());
  });
});
