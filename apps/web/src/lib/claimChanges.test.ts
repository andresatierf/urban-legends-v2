import { expect, test } from "bun:test";
import { claimChanges } from "./claimChanges";

const before = { note: "Found it", linkedEntryIds: ["E1", "E2"] };

test("an untouched claim sends nothing", () => {
  expect(claimChanges(before, { note: "Found it", linkedEntryIds: ["E1", "E2"] })).toEqual({});
});

test("a note changed past whitespace is sent as typed", () => {
  expect(claimChanges(before, { note: " Found it ", linkedEntryIds: ["E1", "E2"] })).toEqual({});
  expect(claimChanges(before, { note: "Found two ", linkedEntryIds: ["E1", "E2"] })).toEqual({ note: "Found two " });
  expect(claimChanges({ linkedEntryIds: [] }, { note: "", linkedEntryIds: [] })).toEqual({});
});

test("links are sent whole when the set changed, in any order counting as the same", () => {
  expect(claimChanges(before, { note: "Found it", linkedEntryIds: ["E2", "E1"] })).toEqual({});
  expect(claimChanges(before, { note: "Found it", linkedEntryIds: ["E1"] })).toEqual({ linkedEntryIds: ["E1"] });
  expect(claimChanges(before, { note: "Found it", linkedEntryIds: ["E1", "E3"] })).toEqual({
    linkedEntryIds: ["E1", "E3"],
  });
});

test("Evidence is sent only when given, as the whole set", () => {
  expect(claimChanges(before, { note: "Found it", linkedEntryIds: ["E1", "E2"], storageIds: ["S1", "S3"] })).toEqual({
    storageIds: ["S1", "S3"],
  });
});
