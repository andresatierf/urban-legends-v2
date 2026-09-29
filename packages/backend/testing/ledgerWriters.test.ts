import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";

// convex/ledger.ts is the ledger's one writer: its private insert is what keeps
// the Standings aggregate in step, so a ledger insert anywhere else would leave
// the aggregate silently short. Tests are outside the scan; they seed raw rows.
const convexDir = join(import.meta.dirname, "../convex");

const LEDGER_WRITE = [/\binsert\(\s*["']ledger["']/, /ledgerAggregate\.(insert|delete|replace)/];

test("only convex/ledger.ts inserts ledger rows or writes the aggregate", () => {
  const writers = readdirSync(convexDir, { recursive: true, encoding: "utf8" })
    .map((file) => file.split("\\").join("/"))
    .filter((file) => /\.(ts|js)$/.test(file))
    .filter((file) => !file.startsWith("_generated/") && !file.endsWith(".test.ts"))
    .filter((file) => {
      const source = readFileSync(join(convexDir, file), "utf8");
      return LEDGER_WRITE.some((pattern) => pattern.test(source));
    })
    .sort();

  // Finding ledger.ts itself is what shows the patterns match a real write.
  expect(writers).toEqual(["ledger.ts"]);
});

// The aggregate's batch worker is not registered under convex-test, so an
// asynchronous write would work deployed and break every test.
test("convex/ledger.ts writes the aggregate synchronously", () => {
  const source = readFileSync(join(convexDir, "ledger.ts"), "utf8");

  expect(source).not.toMatch(/async:\s*true|enqueueBatch/);
});
