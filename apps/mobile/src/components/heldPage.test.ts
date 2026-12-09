/// <reference types="bun" />
import { expect, test } from "bun:test";
import { heldFor } from "./heldPage";

test("keeps the last page up for the same read", () => {
  expect(heldFor({ key: "team1", page: ["row"] }, "team1")).toEqual(["row"]);
  expect(heldFor({ key: undefined, page: ["row"] }, undefined)).toEqual(["row"]);
});

test("never shows another read's page", () => {
  expect(heldFor({ key: "team1", page: ["row"] }, "team2")).toBeUndefined();
});

test("has nothing before the first page arrives", () => {
  expect(heldFor(undefined, "team1")).toBeUndefined();
  expect(heldFor(undefined, undefined)).toBeUndefined();
});
