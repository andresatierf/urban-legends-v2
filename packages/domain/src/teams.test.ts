import { describe, expect, test } from "bun:test";
import { leaveOutcome, membersNeeded } from "./teams";

const team = (memberCount: number) => ({ memberCount, teamSize: { min: 3 } });

describe("membersNeeded", () => {
  test("counts the members a Team still needs to reach its minimum size", () => {
    expect(membersNeeded(team(1))).toBe(2);
  });

  test("is zero at or above the minimum", () => {
    expect(membersNeeded(team(3))).toBe(0);
    expect(membersNeeded(team(5))).toBe(0);
  });
});

describe("leaveOutcome", () => {
  test("a Player leaves at any size", () => {
    expect(leaveOutcome("player", 1)).toBe("leave");
    expect(leaveOutcome("player", 4)).toBe("leave");
  });

  test("a Captain alone on the Team disbands it by leaving", () => {
    expect(leaveOutcome("captain", 1)).toBe("disband");
  });

  test("a Captain with others on the Team must transfer captaincy first", () => {
    expect(leaveOutcome("captain", 2)).toBe("transferFirst");
  });
});
