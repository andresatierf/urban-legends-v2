/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import { answersJoinRequests, canManageMember } from "./roster";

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
