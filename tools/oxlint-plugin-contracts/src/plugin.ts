import type { Rule } from "./harness.ts";

/** One rule set: loaded through `jsPlugins` in .oxlintrc.json and switched on for its app only. */
export type ContractsPlugin = {
  meta: { name: `contracts-${"web" | "mobile"}` };
  rules: Record<string, Rule>;
};
