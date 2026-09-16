---
status: accepted
---

# The Convex backend is a shared workspace package, consumed by both apps

v2 ships a web app (TanStack Start) and a mobile app (Expo) against one Convex deployment. If the `convex/` directory lived inside the web app, the mobile app would have to reach across app boundaries for the generated API and data model types, and deploys would be coupled to the web build. Instead the schema, functions and `_generated/` output live in `packages/backend`, published inside the workspace as `@urban-legends/backend` with `./api` and `./dataModel` exports. Both apps depend on it with `workspace:*`; `convex dev`, `convex codegen` and `convex deploy` run from that package. Pure scoring and lifecycle rules that need no Convex runtime live one layer down in `packages/domain`, so the backend, both apps and the test runner can call the same functions.

The repo is a Bun workspace (`apps/*`, `packages/*`) with a `catalog` pinning React, TypeScript and Convex to one version, and Turborepo orders `codegen` ahead of `typecheck` and `build` so a fresh clone typechecks.

## Considered options

- **`convex/` inside `apps/web`**: the Convex default and the fewest moving parts, but mobile imports would cross an app boundary and deploys would ride the web build.
- **Separate repository for the backend**: clean ownership, but every schema change would need a publish step before either app could see it; premature for one team.
- **pnpm instead of Bun**: stricter dependency isolation, but Metro tolerates Bun's hoisted layout with less configuration, and the author prefers Bun.
