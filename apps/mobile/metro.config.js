const { getSentryExpoConfig } = require("@sentry/react-native/metro");
const { withUniwindConfig } = require("uniwind/metro");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

// Expo's default config, plus the Debug IDs that match a bundle to its source map in Sentry.
const config = getSentryExpoConfig(projectRoot);

// Watch the whole monorepo so edits in packages/* hot-reload.
config.watchFolders = [workspaceRoot];
// Resolve from the app first, then the hoisted root node_modules.
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];
// Workspace packages write TypeScript-style relative imports (`./resolveLocale.js` for
// resolveLocale.ts), which tsc, Vite and Bun resolve but Metro does not. When a
// relative `.js` import has no file, retry it without the extension.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  try {
    return context.resolveRequest(context, moduleName, platform);
  } catch (error) {
    if (!moduleName.startsWith(".") || !moduleName.endsWith(".js")) throw error;
    return context.resolveRequest(context, moduleName.slice(0, -".js".length), platform);
  }
};

module.exports = withUniwindConfig(config, {
  // Must be relative to the project root: the transformer compares
  // path.join(process.cwd(), cssEntryFile) against the module path.
  cssEntryFile: "./global.css",
});
