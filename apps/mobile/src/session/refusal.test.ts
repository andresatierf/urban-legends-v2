/// <reference types="bun" />
import { expect, test } from "bun:test";
import { REFUSAL_CODES } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { ConvexError } from "convex/values";
import { refusalMessage } from "./refusal";

test.each([...REFUSAL_CODES])("the %s refusal renders its own message", (code) => {
  expect(refusalMessage(new ConvexError({ code }))).toBe(m[`error.${code}`]());
});

test.each([
  ["a plain Error", new Error("boom")],
  ["a ConvexError with an unknown code", new ConvexError({ code: "nope" })],
  ["a ConvexError with string data", new ConvexError("text")],
  ["undefined", undefined],
  ["a bare string", "x"],
])("%s renders the unknown-error message", (_, error) => {
  expect(refusalMessage(error)).toBe(m["error.unknown"]());
});
