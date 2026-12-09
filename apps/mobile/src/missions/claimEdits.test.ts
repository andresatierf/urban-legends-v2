/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import type { Id } from "@urban-legends/backend/dataModel";
import { claimFormStart } from "./claimEdits";

const entryA = "entryA" as Id<"entries">;
const entryB = "entryB" as Id<"entries">;
const evidence1 = "evidence1" as Id<"evidence">;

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
