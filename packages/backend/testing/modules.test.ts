import { expect, test } from "vitest";

import { modules as jestModules } from "./modules.jest";
import { modules as viteModules } from "./modules.vite";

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
