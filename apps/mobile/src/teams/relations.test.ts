/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import { isInvite, joinOption, pendingRelations, relationOf, type TeamRow } from "./relations";

const team = (teamId: string, relation?: Record<string, unknown>, rest: Record<string, unknown> = {}) =>
  ({ teamId, name: teamId, memberCount: 2, max: 4, joinPolicy: "open", relation, ...rest }) as unknown as TeamRow;

describe("pendingRelations", () => {
  test("splits the viewer's invites from their requests, in list order", () => {
    const rows = [
      team("a", { kind: "invited", joinRequestId: "j1", message: "Join us" }),
      team("b", { kind: "requested", joinRequestId: "j2" }),
      team("c", { kind: "rejected" }),
      team("d", { kind: "none" }),
      team("e"),
      team("f", { kind: "invited", joinRequestId: "j3" }),
    ];
    const { invites, requests } = pendingRelations(rows);
    expect(invites.map((row) => `${row.teamId}:${row.relation.joinRequestId}`)).toEqual(["a:j1", "f:j3"]);
    expect(invites[0]?.relation.message).toBe("Join us");
    expect(requests.map((row) => `${row.teamId}:${row.relation.joinRequestId}`)).toEqual(["b:j2"]);
  });

  test("is empty while the list loads", () => {
    expect(pendingRelations(undefined)).toEqual({ invites: [], requests: [] });
  });
});

describe("relationOf", () => {
  test("is the row's relation, or none when it has none", () => {
    expect(relationOf(team("a", { kind: "rejected" }))).toEqual({ kind: "rejected" });
    expect(relationOf(team("a"))).toEqual({ kind: "none" });
  });
});

describe("isInvite", () => {
  test("matches the Team's pending invite by its join request", () => {
    const invited = team("a", { kind: "invited", joinRequestId: "j1" });
    expect(isInvite(invited, "j1")).toBe(true);
    expect(isInvite(invited, "j2")).toBe(false);
    expect(isInvite(invited, undefined)).toBe(false);
  });

  test("never matches a request the viewer made", () => {
    expect(isInvite(team("a", { kind: "requested", joinRequestId: "j1" }), "j1")).toBe(false);
    expect(isInvite(team("a"), undefined)).toBe(false);
  });
});

describe("joinOption", () => {
  test("a full Team can't be joined, whatever its policy", () => {
    expect(joinOption(team("a", undefined, { memberCount: 4 }))).toBe("full");
    expect(joinOption(team("a", undefined, { memberCount: 4, joinPolicy: "closed" }))).toBe("full");
  });

  test("a closed Team with room offers nothing: its Invite only label says so", () => {
    expect(joinOption(team("a", undefined, { joinPolicy: "closed" }))).toBe("none");
  });

  test("any other Team with room takes a request", () => {
    expect(joinOption(team("a"))).toBe("request");
  });
});
