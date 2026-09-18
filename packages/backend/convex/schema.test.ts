import { convexTest } from "convex-test";
import { expect, test } from "vitest";

import schema from "./schema";

// Vite provides `import.meta.glob`; typing it here keeps the Convex tsconfig
// untouched.
declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

// convex-test's default module glob is relative to its own dist directory, which
// does not resolve under Bun's package store, so hand it this directory instead.
const modules = import.meta.glob("./**/*.*s");

test("a competition round-trips through the schema", async () => {
  const t = convexTest(schema, modules);

  const id = await t.run((ctx) =>
    ctx.db.insert("competitions", { name: "Urban Legends 2026", status: "draft" }),
  );

  const competition = await t.run((ctx) => ctx.db.get(id));

  expect(competition?.name).toBe("Urban Legends 2026");
  expect(competition?.status).toBe("draft");
});

test("a status outside the union is rejected", async () => {
  const t = convexTest(schema, modules);

  await expect(
    t.run((ctx) =>
      ctx.db.insert("competitions", {
        name: "Urban Legends 2026",
        // @ts-expect-error -- deliberately outside the v.union of status literals
        status: "not-a-real-status",
      }),
    ),
  ).rejects.toThrow(/Validator error/);
});
