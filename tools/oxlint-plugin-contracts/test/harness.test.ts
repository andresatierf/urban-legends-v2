import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { clauseProblems, testRule, type Rule } from "../src/harness.ts";

// A stand-in contract rule: flags any identifier named `forbidden`.
const forbidden: Rule = {
  meta: {
    messages: {
      forbidden: "No `forbidden` (docs/design/enforcement.md#lint).",
    },
  },
  create(context) {
    return {
      Identifier(node) {
        if (node.name === "forbidden") context.report({ node, messageId: "forbidden" });
      },
    };
  },
};

testRule("forbidden", forbidden, {
  valid: ["const allowed = 1;", "<Button label='ok' />"],
  invalid: [{ code: "const forbidden = 1;", errors: [{ messageId: "forbidden" }] }],
});

describe("clauseProblems", () => {
  test("accepts a rule whose every message names a docs/design clause", () => {
    assert.deepEqual(clauseProblems(forbidden), []);
  });

  test("names each message that cites no docs/design clause", () => {
    const vague: Rule = {
      meta: { messages: { cited: "See docs/design/components.md#field.", bare: "Don't." } },
      create: () => ({}),
    };
    assert.deepEqual(clauseProblems(vague), [
      'message "bare" names no docs/design/<file>.md#<clause>',
    ]);
  });

  test("rejects a rule with no messages, since an inline message can't be checked", () => {
    const silent: Rule = { create: () => ({}) };
    assert.deepEqual(clauseProblems(silent), ["no meta.messages: report by messageId"]);
  });
});
