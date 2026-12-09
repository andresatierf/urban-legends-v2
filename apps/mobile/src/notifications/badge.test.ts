/// <reference types="bun" />
import { expect, test } from "bun:test";
import { unreadBadge } from "./badge";

test("no badge while the count loads or at zero", () => {
  expect(unreadBadge(undefined)).toBeUndefined();
  expect(unreadBadge({ count: 0, capped: false })).toBeUndefined();
});

test("the unread count", () => {
  expect(unreadBadge({ count: 7, capped: false })).toBe("7");
});

test("a capped count is only a floor", () => {
  expect(unreadBadge({ count: 99, capped: true })).toBe("99+");
});
