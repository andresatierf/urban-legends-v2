/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import { entryChanges } from "./edits";

const entry = { tier: "gold", occurredAt: 1_000, description: "At the pier" };

describe("entryChanges", () => {
  test("is nothing when the draft is the Entry as loaded", () => {
    expect(
      entryChanges(entry, { tier: "gold", occurredAt: 1_000, description: "At the pier" }),
    ).toBeUndefined();
  });

  test("holds only the fields the viewer changed", () => {
    expect(
      entryChanges(entry, { tier: "silver", occurredAt: 1_000, description: "At the pier" }),
    ).toEqual({
      tier: "silver",
    });
    expect(
      entryChanges(entry, { tier: "gold", occurredAt: 2_000, description: "On the beach" }),
    ).toEqual({
      occurredAt: 2_000,
      description: "On the beach",
    });
  });

  test("ignores whitespace around an unchanged description, and sends a description added to an Entry without one", () => {
    expect(
      entryChanges(entry, { tier: "gold", occurredAt: 1_000, description: " At the pier " }),
    ).toBeUndefined();
    const bare = { tier: "gold", occurredAt: 1_000 };
    expect(
      entryChanges(bare, { tier: "gold", occurredAt: 1_000, description: "" }),
    ).toBeUndefined();
    expect(entryChanges(bare, { tier: "gold", occurredAt: 1_000, description: "New" })).toEqual({
      description: "New",
    });
  });
});
