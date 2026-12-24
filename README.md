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

`bun run seed` loads the 2025 and 2026 season fixtures (a Competition each, with its Team, Entry, Evidence, ledger and notifications) into the deployment. On top of each fixture it posts four Adjustments and reverses one of them, through the same code as `ledger.postAdjustment` and `ledger.reverseAdjustment`, so the seeded Users also get `adjustmentPosted` notifications. The 2026 fixture also gains six placeholder Missions (two each `draft`, `open` and `closed`) with claims in every status, placeholder Evidence included. It is a destructive dev tool, so the deployment has to opt in first. From `packages/backend`, on the dev deployment only, run:

```sh
bunx convex env set ALLOW_DESTRUCTIVE_DEV_TOOLS true
```

Never set it with `--prod` or on a production deployment. While the variable is unset, or set to anything other than exactly `true`, the seed is refused with `forbidden` and writes nothing. A rerun skips any Preset that is already loaded.

The fixture users have fake Clerk ids, so none of them is you. To see the data as yourself, sign in once, then make yourself the first Admin by running `bunx convex run systemRoles:bootstrapAdmin '{"clerkUserId":"user_..."}'` from `packages/backend` with your own Clerk id. It is refused once a live Admin exists; the seed never grants Admin, so it does not get in the way.

## E2E

Playwright drives the web app in Chromium against a throwaway local backend. Once, from `apps/web`:

```sh
bunx playwright install chromium
```

Then put these in `apps/web/.env.local` (see `apps/web/.env.example`):

- `VITE_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`, both from the same Clerk development instance (the secret key must start with `sk_test_`).
- `E2E_ADMIN_EMAIL`, `E2E_PLAYER_EMAIL` and `E2E_TEAMMATE_EMAIL`, each containing `+clerk_test` (e.g. `admin+clerk_test@example.com`). The first run creates the users in Clerk; they sign in with Clerk's fixed test code `424242`.

Run `bun run e2e` from the repo root. It starts an anonymous local Convex backend from `packages/backend/e2e` on ports 3310/3311, and Vite on 3100, then signs in the Admin, the Player and the Teammate and saves their sessions. The local backend is wiped (`testing:clearAll`) at the start of every run. The harness never targets the cloud deployment and never edits any `.env.local` outside `packages/backend/e2e`. Two worktrees cannot run it at the same time: the second fails on the taken ports. Why it is built this way: [ADR-0011](docs/adr/0011-e2e-on-an-anonymous-local-convex-deployment.md).

Besides a signed-in smoke test, the suite runs the MVP lifecycle journey (`apps/web/e2e/lifecycle.e2e.ts`): a Competition from the 2026 Preset through registration, an Entry recorded, fulfilled and approved, a Mission claimed and approved, to the Final standings. It seeds nothing beyond `bootstrapAdmin`. To run it alone: `bun run e2e -- e2e/lifecycle.e2e.ts`.

Two accessibility specs follow [`docs/design/enforcement.md`](docs/design/enforcement.md). `e2e/axe.e2e.ts` builds the same journey and scans every route, each role's view and one open overlay of each type with axe at WCAG 2.2 AA, in light and dark. Its findings are checked against `e2e/axe-baseline.json`, which maps each scan to the rules it violates today. A rule the baseline doesn't list fails the spec, and so does a listed rule that no longer fires: when you fix one, delete its entry. Never add an entry. `AXE_BASELINE=record bun run e2e -- e2e/axe.e2e.ts` rewrites the file from a run; it exists only to record the first baseline. `e2e/keyboard.e2e.ts` checks the keyboard contract with the helpers in `e2e/keyboard.ts`. A case the app doesn't pass yet is `fixme` and names the ticket that fixes it.

`testing:clearAll` deletes every row of the deployment it runs on. Never run it from `packages/backend`, where the CLI targets the shared dev deployment.

## Release and environment

Web, mobile and the backend each expose their build's `release` and `environment` through one accessor: `webBuildInfo` (`apps/web/src/lib/buildInfo.ts`), `mobileBuildInfo` (`apps/mobile/src/buildInfo.ts`, plus the build number and app version) and `backendBuildInfo()` (`packages/backend/convex/buildInfo.ts`). The rules are `buildInfo` in `packages/domain/src/release.ts`.

`release` is the first 12 characters of the commit, or `local` for any build CI didn't make:

- **Web**: `bun run build` bakes in `RELEASE_SHA` when `CI` is set.
- **Mobile**: `app.config.ts` takes `EAS_BUILD_GIT_COMMIT_HASH`, which EAS sets on its cloud builds.
- **Backend**: `bun run --filter @urban-legends/backend deploy` writes `RELEASE_SHA` into `convex/release.ts`, then runs `convex deploy`. In CI it fails without a valid `RELEASE_SHA`. Don't commit a stamped `convex/release.ts`.

`environment` is `prod` when the build points at the deployment named by `PRODUCTION_DEPLOYMENT` in `packages/domain/src/release.ts`, and `dev` otherwise. The constant is `null` until the production deployment exists, so **set it to that deployment's name before the first production deploy**: the deploy command refuses a production deploy key for any other name. Builds must use the deployment's `*.convex.cloud` URL, since a custom domain doesn't contain the name.

## Web telemetry

The web app reports errors to Sentry EU, and page views and product events to PostHog EU, each only when its key is set: `VITE_SENTRY_DSN` and `VITE_POSTHOG_KEY` in `apps/web/.env.example`. Leave both empty locally. Vite bakes them in, so a deployed build needs them set when it runs `bun run build`.

App code reaches both through the `Telemetry` port (`packages/domain/src/telemetry.ts`), in the router's context: `useRouter().options.context.telemetry`. The real one is `apps/web/src/lib/telemetry.ts`; screen tests get a recording one back from `renderAt`.

Convex mutations and actions go through `useMutation` and `useAction` from `~/lib/calls`, not `convex/react`: they send the PostHog session with each call and report a failed one before rethrowing it. The file POST of an Evidence upload is no Convex call, so `uploadEvidence` (`packages/domain/src/uploads.ts`) reports that one. oxlint refuses the Convex ones, and `useConvex`, whose client skips both (`.oxlintrc.json`). The part both apps share is `observedCall` (`packages/domain/src/observability/observedCall.ts`).

The person is only ever their Clerk user id. Two project settings finish the job and can't be set from code: turn on "Prevent Storing of IP Addresses" in Sentry and "Discard client IP data" in PostHog.

## Mobile telemetry

The mobile app reports errors to Sentry EU, and screen views and product events to PostHog EU (`apps/mobile/src/telemetry`). Each starts only when its key in `apps/mobile/.env.example` is set. App code reaches both through `useTelemetry()`; screen tests get a recording one back from `renderAt`. `SelectedCompetitionProvider` tells it the selected Competition, which every event and error then names until sign-out.

Convex mutations and actions go through `useMutation` and `useAction` from `apps/mobile/src/lib/calls.ts`, which do what the web ones above do, under the same oxlint rule.

Native crash capture needs a **development or release build**: Expo Go doesn't contain Sentry's native SDK, so it reports JavaScript errors only. After changing `app.json`'s plugins, rebuild the dev build.

A native crash skips the JavaScript filters (`beforeSend`), so what must stay out of it is kept out at the source: `enableNetworkBreadcrumbs: false` stops iOS from recording requests, whose queries can hold an upload URL's token, and `beforeBreadcrumb` cleans the JavaScript breadcrumbs both platforms receive. Its `competition_id` and `posthog_session_id` tags come from the native scope; the session is the one at the app's last event or call. None of this has been checked on a device yet.

## Source maps and hosting

Only trusted builds upload to Sentry, and only when they have both `SENTRY_AUTH_TOKEN` and `SENTRY_ORG`. Every other build skips the upload and still succeeds, so local release builds need no setting. Never put the token in a `.env` file.

| Name                | Kind                                     | GitHub (Settings → Secrets and variables → Actions) | EAS (`preview` and `production` environments) |
| ------------------- | ---------------------------------------- | --------------------------------------------------- | --------------------------------------------- |
| `SENTRY_AUTH_TOKEN` | Sentry organization auth token           | Repository secret                                   | Environment variable, visibility Secret       |
| `SENTRY_ORG`        | The organization's slug in Sentry's URLs | Repository variable                                 | Environment variable, plain text              |

The Sentry projects must be named `web` and `mobile`. EAS also needs the `EXPO_PUBLIC_*` values from `apps/mobile/.env.example` in both environments.

- **Web**: CI builds emit source maps. `bun run --filter @urban-legends/web source-maps` uploads them under the 12-character release, then deletes them from `apps/web/dist`. CI runs it on every build, but only pushes to `main` get the token, and then fails if a `.map` file is left.
- **Mobile**: `apps/mobile/eas.json` has the `preview` and `production` profiles. On EAS cloud builds with both variables, `app.config.ts` adds `@sentry/react-native/expo`, which uploads JavaScript source maps, iOS dSYMs and Android mapping files. The post-install hook sets the release and `dist` (the build number) to what the app reports. Android writes a mapping file only once R8 minification is on, which it isn't today.

The web host is not chosen yet. Whichever it is, its deploy must:

- **Expose the release id**: set `CI` and `RELEASE_SHA` (the full commit) when it runs `bun run build`.
- **Never serve `.map` files**: run the `source-maps` command and CI's "No source maps" check between the build and the deploy.
- **Deploy the files it uploaded maps for.** The upload stamps an id into each script, so maps uploaded for another build, even of the same commit, don't match. CI's own build uses placeholder settings and is never deployed, so its maps don't cover a deployed build.

## Commands

```sh
bun run dev:web            # http://localhost:3000
bun run dev:mobile         # Expo dev server
bun run dev:backend        # convex dev, watches packages/backend/convex
bun run seed               # load the season fixtures into a dev deployment (see Dev data)
bun run typecheck          # turbo: codegen -> typecheck in every package
bun run test               # turbo: vitest in packages/backend; bun test in packages/domain; apps/web runs bun test plus Vitest screen tests (test/**); apps/mobile runs bun test plus jest-expo screen tests (test/**)
bun run build              # turbo: web production build to apps/web/dist
bun run e2e                # Playwright against a local backend (see E2E)
```

Generated Convex types (`packages/backend/convex/_generated/`) are committed; `bun run codegen` refreshes them.

Convex functions are made with the builders in `packages/backend/convex/functions.ts`, not the generated ones; lint refuses an import of a generated builder anywhere else. Every mutation, action and HTTP action then prints one wide event as a JSON console line, whatever its outcome; queries print nothing. With `POSTHOG_PROJECT_TOKEN` set on the deployment, the event also goes to PostHog EU, sampled by `POSTHOG_SUCCESS_SAMPLE_RATE` (both in `packages/backend/.env.example`); a mutation that is refused or fails sends nothing, because its rollback cancels the send. A cron passes `{ _trigger: "cron" }` in its arguments, and an HTTP action passes `_trigger: "http"` to each function it runs, because Convex does not tell either apart from a client call. `requireUser`, `require` and `callerGrants` fill in the caller and scope, and a handler adds its own fields with `ctx.event.set({...})`. `ctx.event.queue("entry_created", {...})` adds a product event from the catalogue in `packages/domain/src/observability/events.ts`, sent unsampled along with the wide event. Its `release` is always the backend's, while its `platform` is the client's that made the call, or `backend` when none did.

A scheduled run has a `request_id` of its own. To trace it, find the call whose `scheduled_job_ids` contains the run's `scheduled_job_id`: that call's `request_id` leads on to the client. The console line always has it; the PostHog event may have been sampled out.

Send ids, enums, numbers and instants only, never a name, an email or anything a User typed.

The convex-test module map for Jest (`packages/backend/testing/modules.jest.ts`) is committed too. `bun run codegen` regenerates it after `convex codegen`. If you add or remove a Convex file, rerun that, or run `bun run codegen:jest-modules` in `packages/backend` when there is no deployment access. Otherwise `testing/modules.test.ts` fails because the map no longer matches the Vite glob.

The push component (`@convex-dev/expo-push-notifications`, pinned exactly) is registered in every convex-test backend by `testConvex` in `packages/backend/testing/client.ts`. Its `/test` entry only loads under Vite, so Jest maps it to `packages/backend/testing/pushNotifications.jest.ts`, which lists the component's built `dist/component` files by hand. When you bump the package version, update that list if its files changed: `testing/modules.test.ts` fails until it matches the package's own `/test` entry. A test whose mutation can queue a push needs `vi.useFakeTimers()`, cleared in `afterEach`, and a stubbed global `fetch`. Every send schedules the component's coordinator 250 ms out, even for a User with no token. `convex/notifications.test.ts` shows the setup.

The Standings aggregate component (`@convex-dev/aggregate`, pinned exactly) is wired up the same way. `testConvex` registers it, Jest maps its `/test` entry to `packages/backend/testing/aggregate.jest.ts`, and `testing/modules.test.ts` checks that list against the package's entry, leaving out the package's own `.test.ts` files. A backend test that writes the ledger must build its backend with `testConvex`; bare `convexTest(schema, modules)` fails on the missing `aggregate` component. Write ledger rows only through `convex/ledger.ts`, which keeps the aggregate in step; `testing/ledgerWriters.test.ts` fails on a ledger insert anywhere else under `convex/`. Aggregate writes stay synchronous: the component's batch worker is not registered in convex-test, so `{ async: true }` breaks the tests.

App screen tests follow the same rule. `@urban-legends/backend/testing` re-exports `writeAdjustment` from the ledger module, and `seedAdjustment` in `apps/web/test/seed.ts` calls it inside `t.run`. That run re-runs every live query, so a write after the first render shows whether a page re-ranks without a reload. The season fixtures already put ledger rows on their Teams. Compare a Team's shown total against `ledgerTotal`, which sums its raw ledger rows by hand, and never against a hard-coded number.

## Standings aggregate repair

The aggregate is a cache of the `ledger` table ([storage schema §Aggregates](docs/storage-schema.md#aggregates)). If a Competition's Standings disagree with its ledger rows, rebuild that Competition's totals from `packages/backend`:

```sh
bunx convex run ledger:rebuildAggregate '{"competitionId":"<competitionId>"}'
```

It clears the Competition's namespace, then re-inserts its ledger rows 100 at a time, each page scheduling the next. Until the last page lands, that Competition's totals read low. Other Competitions are untouched. Ledger writes during the rebuild are counted once.
