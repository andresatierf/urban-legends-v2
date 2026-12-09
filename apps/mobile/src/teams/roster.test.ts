/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import { answersJoinRequests, canManageMember, leaving, missingMembers } from "./roster";

const team = (memberCount: number) => ({ memberCount, teamSize: { min: 3 } });

describe("missingMembers", () => {
  test("counts the members a Team still needs to reach its minimum", () => {
    expect(missingMembers(team(1))).toBe(2);
  });

  test("is zero at or above the minimum", () => {
    expect(missingMembers(team(3))).toBe(0);
    expect(missingMembers(team(5))).toBe(0);
  });
});

describe("leaving", () => {
  test("a Player leaves at any size", () => {
    expect(leaving(team(1), "player")).toEqual({ disbands: false, mustTransferFirst: false });
    expect(leaving(team(4), "player")).toEqual({ disbands: false, mustTransferFirst: false });
  });

  test("a Captain alone on the Team disbands it by leaving", () => {
    expect(leaving(team(1), "captain")).toEqual({ disbands: true, mustTransferFirst: false });
  });

  test("a Captain with others on the Team must transfer captaincy first", () => {
    expect(leaving(team(2), "captain")).toEqual({ disbands: false, mustTransferFirst: true });
  });
});

describe("answersJoinRequests", () => {
  test("the Captain does while registration is open", () => {
    expect(answersJoinRequests("captain", "registration")).toBe(true);
  });

  test("not once it has closed, and never a Player or Spectator", () => {
    expect(answersJoinRequests("captain", "active")).toBe(false);
    expect(answersJoinRequests("player", "registration")).toBe(false);
    expect(answersJoinRequests("spectator", "registration")).toBe(false);
    expect(answersJoinRequests(undefined, "registration")).toBe(false);
  });
});

describe("canManageMember", () => {
  test("a Captain manages the other members until the Competition ends", () => {
    expect(canManageMember("captain", "registration", "member")).toBe(true);
    expect(canManageMember("captain", "active", "member")).toBe(true);
  });

  test("not once it has ended, not themselves, and never for a Player", () => {
    expect(canManageMember("captain", "ended", "member")).toBe(false);
    expect(canManageMember("captain", "active", "captain")).toBe(false);
    expect(canManageMember("player", "active", "member")).toBe(false);
  });
});
