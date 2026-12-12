// The rule-test harness: one `testRule` call per contract rule, with valid and invalid fixtures.
// Runs oxlint's own RuleTester under `node --test` (RuleTester needs Node's raw transfer; Bun lacks it), and checks the contract every rule keeps: each
// message names the docs/design clause it enforces (docs/design/enforcement.md#lint).
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { RuleTester } from "oxlint/plugins-dev";

RuleTester.describe = (text, fn) => void describe(text, fn);
RuleTester.it = (text, fn) => void it(text, fn);
RuleTester.itOnly = (text, fn) => void it.only(text, fn);

export type Rule = Parameters<RuleTester["run"]>[1];
type Cases = Parameters<RuleTester["run"]>[2];

const CLAUSE = /docs\/design\/[\w-]+\.md#[\w-]+/;

/** Every way `rule`'s messages fail to name a docs/design clause; empty when they all do. */
export function clauseProblems(rule: Rule): string[] {
  const messages = rule.meta?.messages;
  if (messages === undefined) return ["no meta.messages: report by messageId"];
  return Object.entries(messages)
    .filter(([, text]) => !CLAUSE.test(text))
    .map(([id]) => `message "${id}" names no docs/design/<file>.md#<clause>`);
}

/** Tests one contract rule against its fixtures. Files parse as TSX unless a case names a filename. */
export function testRule(name: string, rule: Rule, cases: Cases): void {
  describe(name, () => {
    it("names the docs/design clause it enforces in every message", () => {
      assert.deepEqual(clauseProblems(rule), []);
    });
    it("has valid and invalid fixtures", () => {
      assert.ok(cases.valid.length > 0, "no valid fixture");
      assert.ok(cases.invalid.length > 0, "no invalid fixture");
    });
  });
  new RuleTester({ languageOptions: { parserOptions: { lang: "tsx" } } }).run(name, rule, cases);
}
