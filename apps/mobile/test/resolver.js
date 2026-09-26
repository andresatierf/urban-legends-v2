// Workspace packages write TypeScript-style relative imports (`./resolveLocale.js` for
// resolveLocale.ts), which tsc, Vite and Bun resolve but Jest does not. As in
// metro.config.js, when a relative `.js` import has no file, retry it without the
// extension.
module.exports = (path, options) => {
  try {
    return options.defaultResolver(path, options);
  } catch (error) {
    if (!path.startsWith(".") || !path.endsWith(".js")) throw error;
    return options.defaultResolver(path.slice(0, -".js".length), options);
  }
};
