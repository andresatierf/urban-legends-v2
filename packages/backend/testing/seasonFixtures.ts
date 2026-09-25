import type { TestConvex } from "convex-test";

import type schema from "../convex/schema";
import { type PresetKey, writeSeasonFixture } from "../convex/seasonFixtures";

// The season fixture seeded straight into a convex-test backend. The rows
// themselves live in convex/seasonFixtures.ts, which devTools:seed shares.

export type { PresetKey, SeededRow } from "../convex/seasonFixtures";

/** Seeds one grounded season for `presetKey` and returns every row it wrote. */
export async function seedSeasonFixture(t: TestConvex<typeof schema>, presetKey: PresetKey) {
  // `t.run` hands out action storage, so the blobs are stored inline.
  return t.run((ctx) =>
    writeSeasonFixture(ctx.db, presetKey, () => ctx.storage.store(new Blob(["proof"]))),
  );
}
