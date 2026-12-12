import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";

import mobile from "../src/mobile.ts";
import web from "../src/web.ts";

const sets = { web, mobile };
const oxlint = join(
  dirname(createRequire(import.meta.url).resolve("oxlint/package.json")),
  "bin/oxlint",
);

// Lints a clean file with only that rule set loaded through jsPlugins, as .oxlintrc.json loads it.
function lintWith(set: keyof typeof sets, rules: Record<string, string> = {}) {
  const dir = mkdtempSync(join(tmpdir(), "contracts-"));
  writeFileSync(
    join(dir, ".oxlintrc.json"),
    JSON.stringify({
      jsPlugins: [
        { name: `contracts-${set}`, specifier: join(import.meta.dirname, `../src/${set}.ts`) },
      ],
      rules,
    }),
  );
  writeFileSync(join(dir, "screen.tsx"), "export const ok = 1;\n");
  const run = spawnSync(process.execPath, [oxlint, "-c", ".oxlintrc.json", "screen.tsx"], {
    cwd: dir,
    encoding: "utf8",
  });
  rmSync(dir, { recursive: true });
  return { status: run.status, output: run.stdout + run.stderr };
}

for (const [set, plugin] of Object.entries(sets) as [
  keyof typeof sets,
  (typeof sets)[keyof typeof sets],
][]) {
  describe(`the ${set} rule set`, () => {
    test(`is the contracts-${set} plugin`, () => {
      assert.equal(plugin.meta.name, `contracts-${set}`);
    });

    test("loads in oxlint through jsPlugins", () => {
      assert.equal(lintWith(set).status, 0);
      // oxlint only knows which rules a plugin lacks once it has loaded it.
      const unknown = lintWith(set, {
        [`contracts-${set}/no-such-rule`]: "error",
      });
      assert.match(
        unknown.output,
        new RegExp(`Rule 'no-such-rule' not found in plugin 'contracts-${set}'`),
      );
    });

    test("has a rule test for every rule", () => {
      const untested = Object.keys(plugin.rules).filter(
        (rule) => !existsSync(join(import.meta.dirname, set, `${rule}.test.ts`)),
      );
      assert.deepEqual(untested, []);
    });
  });
}
