---
status: accepted
---

# No shared UI package until a cross-platform rendering layer is chosen

The web app renders DOM through TanStack Start; the mobile app renders native primitives through React Native. Components cannot be shared between the two without committing to `react-native-web` or a universal UI kit such as Tamagui, and that commitment shapes styling, routing and bundle size for both apps. v2 therefore shares hooks, Convex queries and domain logic (`packages/domain`, `packages/backend`) but keeps rendered components inside each app. A `packages/ui` package is created only when a universal rendering layer is adopted deliberately, recorded in a superseding ADR.

## Considered options

- **`packages/ui` on `react-native-web` from day one**: one component tree, but web pays for React Native's layout model and every web-only library needs a shim.
- **Tamagui or similar universal kit**: strong sharing story, but it locks both apps into one styling system before the product surface is known.
- **Share only types and hooks** (chosen): cheap, reversible, and every screen still gets the idiomatic toolkit of its platform.
