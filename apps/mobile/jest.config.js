// Screen tests only: the pure modules under src/ run under `bun test`.
/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",
  testMatch: ["<rootDir>/test/**/*.test.tsx"],
  setupFilesAfterEnv: ["<rootDir>/test/setup.ts"],
  // A cold first render while turbo runs every workspace's tests at once can
  // take several seconds; the default 5 s cut off tests that pass in one.
  testTimeout: 15_000,
  // Retries relative `.js` imports without the extension, as metro.config.js does.
  resolver: "<rootDir>/test/resolver.js",
  moduleNameMapper: {
    // Babel's helpers are injected into every transformed file, including
    // packages/backend's, and Bun's isolated install only links @babel/runtime into
    // packages that depend on it directly, so pin every import to this app's copy.
    "^@babel/runtime/(.*)$": "<rootDir>/node_modules/@babel/runtime/$1",
    // Bun's isolated install keeps one copy of `expo` per peer set, so expo-router
    // loads a different copy from jest-expo, and jest-expo's mocks (such as
    // expo/src/async-require/messageSocket) miss it. Pin every import to this app's copy.
    "^expo$": "<rootDir>/node_modules/expo",
    "^expo/(.*)$": "<rootDir>/node_modules/expo/$1",
    // The push component's `/test` entry is raw TypeScript over `import.meta.glob`,
    // which only Vite provides; testConvex registers the component through it.
    "^@convex-dev/expo-push-notifications/test$":
      "<rootDir>/../../packages/backend/testing/pushNotifications.jest.ts",
    // The aggregate component's `/test` entry is the same raw TypeScript; the
    // Standings cache testConvex registers through it.
    "^@convex-dev/aggregate/test$": "<rootDir>/../../packages/backend/testing/aggregate.jest.ts",
    // Jest resolves lucide's `react-native` condition to its ESM `.mjs` build, which
    // Babel's transform pattern skips; its CommonJS build is the same icons.
    "^lucide-react-native$":
      "<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js",
  },
  // jest-expo's pattern, plus the optional `.bun/<pkg>@<version>/node_modules/` prefix:
  // Bun's isolated install keeps real package paths there, so the untranspiled React
  // Native, Expo, React Navigation, Clerk, Uniwind and Convex sources would otherwise
  // skip Babel.
  transformIgnorePatterns: [
    "node_modules/(?!(\\.bun/[^/]+/node_modules/)?((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|expo-router|react-navigation|@react-navigation/.*|standard-navigation|@clerk/.*|uniwind|convex|convex-test|@sentry/react-native|@convex-dev/.*))",
  ],
};
