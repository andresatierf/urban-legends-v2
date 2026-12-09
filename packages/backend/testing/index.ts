// The apps' test seam over this backend. No runtime import of React or
// `convex/react*` may reach this file, or an app loads this package's React
// beside its own ("Invalid hook call"). The module maps live on their own
// subpaths (`./testing/modules.vite`, `./testing/modules.jest`): each only
// parses under its own runner.
export { createTestClient, type TestBackend, testConvex } from "./client";
export { fakeUseAuth } from "./fakeUseAuth";
export { type PresetKey, type SeededRow, seedSeasonFixture } from "./seasonFixtures";
export { writeAdjustment } from "../convex/ledger";
export { ledgerTotal, seedAdjustment, seedEndedStint } from "./ledgerSeeds";
