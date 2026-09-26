# Urban Legends v2

Bun workspace. Domain vocabulary in [`CONTEXT.md`](CONTEXT.md), decisions in [`docs/adr/`](docs/adr).

```
apps/web           TanStack Start (Vite)        @urban-legends/web
apps/mobile        Expo / React Native          @urban-legends/mobile
packages/backend   Convex schema + functions    @urban-legends/backend
packages/domain    pure TS rules, bun:test      @urban-legends/domain
```

## Setup

```sh
bun install
bun run dev:backend        # first run: `convex dev` logs in / creates the deployment
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env.local
```

Put the deployment URL from `packages/backend/.env.local` into both app env files.

Put the Clerk publishable key into `apps/web/.env.local` as `VITE_CLERK_PUBLISHABLE_KEY`, and into `apps/mobile/.env.local` as `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`. On the Clerk instance, enable email verification code as the only sign-in and sign-up method.

Set `EXPO_PUBLIC_WEB_URL` in `apps/mobile/.env.local` to the web app's URL. Mobile Home links role holders to `<EXPO_PUBLIC_WEB_URL>/c/<competitionId>`. On a device, use your machine's LAN address instead of `localhost`.

Before a deployment's first push or `bun run codegen`, run `bunx convex env set CLERK_JWT_ISSUER_DOMAIN <Clerk Frontend API URL>` once from `packages/backend`: Convex evaluates `auth.config.ts` against the deployment and fails while it is unset.

To sync Clerk users, run `bunx convex env set CLERK_WEBHOOK_SIGNING_SECRET <whsec_…>` from `packages/backend`, and register `https://<deployment>.convex.site/clerk-webhook` in the Clerk dashboard for `user.created`, `user.updated` and `user.deleted`.

## Dev data

`bun run seed` loads the 2025 and 2026 season fixtures (a Competition each, with its Team, Entry, Evidence, ledger and notifications) into the deployment. It is a destructive dev tool, so the deployment has to opt in first. From `packages/backend`, on the dev deployment only, run:

```sh
bunx convex env set ALLOW_DESTRUCTIVE_DEV_TOOLS true
```

Never set it with `--prod` or on a production deployment. While the variable is unset, or set to anything other than exactly `true`, the seed is refused with `forbidden` and writes nothing. A rerun skips any Preset that is already loaded.

The fixture users have fake Clerk ids, so none of them is you. To see the data as yourself, sign in once, then make yourself the first Admin by running `bunx convex run systemRoles:bootstrapAdmin '{"clerkUserId":"user_..."}'` from `packages/backend` with your own Clerk id. It is refused once a live Admin exists; the seed never grants Admin, so it does not get in the way.

## Commands

```sh
bun run dev:web            # http://localhost:3000
bun run dev:mobile         # Expo dev server
bun run dev:backend        # convex dev, watches packages/backend/convex
bun run seed               # load the season fixtures into a dev deployment (see Dev data)
bun run typecheck          # turbo: codegen -> typecheck in every package
bun run test               # turbo: vitest in packages/backend; bun test in packages/domain; apps/web runs bun test plus Vitest screen tests (test/**); apps/mobile runs bun test plus jest-expo screen tests (test/**)
bun run build              # turbo: web production build to apps/web/dist
```

Generated Convex types (`packages/backend/convex/_generated/`) are committed; `bun run codegen` refreshes them.

The convex-test module map for Jest (`packages/backend/testing/modules.jest.ts`) is committed too. `bun run codegen` regenerates it after `convex codegen`. If you add or remove a Convex file, rerun that, or run `bun run codegen:jest-modules` in `packages/backend` when there is no deployment access. Otherwise `testing/modules.test.ts` fails because the map no longer matches the Vite glob.
