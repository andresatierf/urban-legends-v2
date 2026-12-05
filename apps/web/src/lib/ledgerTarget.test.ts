import { expect, test } from "bun:test";
import { ledgerTarget } from "./ledgerTarget";

test("an Entry row opens the Entry", () => {
  expect(ledgerTarget("C", "entries/E")).toBe("/c/C/entries/E");
});

test("a MissionClaim row opens the claim", () => {
  expect(ledgerTarget("C", "missions/M/claims/K")).toBe("/c/C/missions/M/claims/K");
});

test("no href, or one naming no known target, links nowhere", () => {
  expect(ledgerTarget("C", undefined)).toBeUndefined();
  expect(ledgerTarget("C", "missions/M")).toBeUndefined();
  expect(ledgerTarget("C", "entries/E/extra")).toBeUndefined();
  expect(ledgerTarget("C", "teams/T")).toBeUndefined();
});
