import aggregateVite from "@convex-dev/aggregate/test";
import pushVite from "@convex-dev/expo-push-notifications/test";
import { expect, test } from "vitest";

import aggregateJest from "./aggregate.jest";
import { modules as jestModules } from "./modules.jest";
import { modules as viteModules } from "./modules.vite";
import pushJest from "./pushNotifications.jest";

// modules.jest.ts is generated and committed; this fails when a Convex file is
// added or removed without re-running `bun run codegen`.
test("the committed Jest module map lists exactly the files the Vite glob finds", () => {
  expect(Object.keys(jestModules).sort()).toEqual(Object.keys(viteModules).sort());
});

test.each([
  ["Jest", jestModules],
  ["Vite", viteModules],
])("the %s module map holds the Convex functions and nothing else", (_, modules) => {
  const keys = Object.keys(modules);

  expect(keys).toContain("../convex/users.ts");
  expect(keys).toContain("../convex/_generated/api.js");
  expect(keys.filter((key) => key.endsWith(".test.ts") || key.endsWith(".d.ts"))).toEqual([]);
});

// A component module key, relative to its `component/` directory and without
// its extension, so a dist `.js` key and a src `.ts` key compare equal.
const normalise = (modules: Record<string, unknown>) =>
  Object.keys(modules)
    .map((key) =>
      key.slice(key.indexOf("component/") + "component/".length).replace(/\.(ts|js)$/, ""),
    )
    .sort();

// testing/pushNotifications.jest.ts spells out the component's files by hand;
// this fails when a version bump adds, removes or renames one.
test("the Jest push component stand-in lists the files the package's /test entry globs", () => {
  expect(normalise(pushJest.modules)).toEqual(normalise(pushVite.modules));
});

// The same for testing/aggregate.jest.ts. The package's glob also picks up its
// own `*.test.ts` files, which dist does not ship and nothing registers.
test("the Jest aggregate component stand-in lists the files the package's /test entry globs", () => {
  const withoutTests = (modules: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(modules).filter(([key]) => !key.includes(".test")));

  expect(normalise(aggregateJest.modules)).toEqual(normalise(withoutTests(aggregateVite.modules)));
});
