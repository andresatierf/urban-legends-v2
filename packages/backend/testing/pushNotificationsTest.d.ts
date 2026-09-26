// The types of `@convex-dev/expo-push-notifications/test`, which convex/tsconfig.json
// maps here. The package ships that entry as raw TypeScript referencing
// `vite/client`, whose global `ImportMeta.glob` clashes with the one each
// convex/*.test.ts declares. Runtime resolution is untouched.
import type { TestConvex } from "convex-test";
import type { GenericSchema, SchemaDefinition } from "convex/server";

export declare function register(
  t: TestConvex<SchemaDefinition<GenericSchema, boolean>>,
  name?: string,
): void;

declare const _default: {
  register: typeof register;
  schema: SchemaDefinition<GenericSchema, boolean>;
  modules: Record<string, () => Promise<unknown>>;
};
export default _default;
