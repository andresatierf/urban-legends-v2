/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import type { Id } from "@urban-legends/backend/dataModel";
import { claimChanges, claimFormStart } from "./claimEdits";

const entryA = "entryA" as Id<"entries">;
const entryB = "entryB" as Id<"entries">;
const evidence1 = "evidence1" as Id<"evidence">;
const storage1 = "storage1" as Id<"_storage">;

describe("claimFormStart", () => {
  test("starts from the claim's note, links and Evidence", () => {
    const claim = {
      note: "Found it",
      linkedEntries: [{ entryId: entryA }, { entryId: entryB }],
      evidence: [{ evidenceId: evidence1 }],
    };
    expect(claimFormStart(claim)).toEqual({
      initial: { note: "Found it", linkedEntryIds: [entryA, entryB] },
      currentEvidenceIds: [evidence1],
    });
  });

  test("an empty note, and no Evidence when the viewer may not see it", () => {
    expect(claimFormStart({ linkedEntries: [] })).toEqual({
      initial: { note: "", linkedEntryIds: [] },
      currentEvidenceIds: [],
    });
  });
});

describe("claimChanges", () => {
  const initial = { note: "Found it", linkedEntryIds: [entryA, entryB] };

  test("nothing changed sends nothing", () => {
    expect(claimChanges(initial, { note: "Found it", linkedEntryIds: [entryB, entryA] })).toEqual({});
  });

  test("sends a changed note and a changed set of links", () => {
    expect(claimChanges(initial, { note: "Found both", linkedEntryIds: [entryA] })).toEqual({
      note: "Found both",
      linkedEntryIds: [entryA],
    });
  });

  test("sends a new Evidence set only when one was picked", () => {
    expect(
      claimChanges(initial, { note: "Found it", linkedEntryIds: [entryA, entryB], storageIds: [storage1] }),
    ).toEqual({ storageIds: [storage1] });
  });
});
