// Jest's stand-in for `@convex-dev/aggregate/test`, which ships as raw
// TypeScript over `import.meta.glob` and so only loads under Vite.
// apps/mobile/jest.config.js maps that subpath here. Same `register` and default
// export, over the package's built dist/component files. The paths go through
// this package's own node_modules link, which sidesteps the package's exports
// map; modules.test.ts checks the key list against the real entry's.
import type { TestConvex } from "convex-test";
import type { GenericSchema, SchemaDefinition } from "convex/server";

import schema from "../node_modules/@convex-dev/aggregate/dist/component/schema.js";

const modules: Record<string, () => Promise<unknown>> = {
  "../node_modules/@convex-dev/aggregate/dist/component/_generated/api.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/_generated/api.js"),
  "../node_modules/@convex-dev/aggregate/dist/component/_generated/component.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/_generated/component.js"),
  "../node_modules/@convex-dev/aggregate/dist/component/_generated/dataModel.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/_generated/dataModel.js"),
  "../node_modules/@convex-dev/aggregate/dist/component/_generated/server.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/_generated/server.js"),
  "../node_modules/@convex-dev/aggregate/dist/component/arbitrary.helpers.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/arbitrary.helpers.js"),
  "../node_modules/@convex-dev/aggregate/dist/component/btree.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/btree.js"),
  "../node_modules/@convex-dev/aggregate/dist/component/compare.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/compare.js"),
  "../node_modules/@convex-dev/aggregate/dist/component/convex.config.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/convex.config.js"),
  "../node_modules/@convex-dev/aggregate/dist/component/deadLetter.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/deadLetter.js"),
  "../node_modules/@convex-dev/aggregate/dist/component/inspect.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/inspect.js"),
  "../node_modules/@convex-dev/aggregate/dist/component/public.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/public.js"),
  "../node_modules/@convex-dev/aggregate/dist/component/schema.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/schema.js"),
  "../node_modules/@convex-dev/aggregate/dist/component/worker.js": async () =>
    require("../node_modules/@convex-dev/aggregate/dist/component/worker.js"),
};

export function register(
  t: TestConvex<SchemaDefinition<GenericSchema, boolean>>,
  name: string = "aggregate",
) {
  t.registerComponent(name, schema, modules);
}

export default { register, schema, modules };
