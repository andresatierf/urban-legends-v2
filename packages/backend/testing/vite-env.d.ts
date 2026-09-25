// Vite provides `import.meta.glob`. Only testing/tsconfig.json includes this
// file, so it never meets the web app's `vite/client` types.
interface ImportMeta {
  glob: (pattern: string | string[]) => Record<string, () => Promise<unknown>>;
}
