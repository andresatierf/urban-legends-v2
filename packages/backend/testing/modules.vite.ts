// Spelled out from this directory, not left to convex-test's default glob, which
// is relative to its own dist directory and does not resolve under Bun's store.
export const modules = import.meta.glob([
  "../convex/**/*.{ts,js}",
  "!../convex/**/*.d.ts",
  "!../convex/**/*.test.ts",
]);
