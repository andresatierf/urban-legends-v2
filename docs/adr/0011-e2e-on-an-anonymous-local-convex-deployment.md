---
status: accepted
---

# E2E runs against an anonymous local Convex deployment in its own project directory

The Playwright harness (`apps/web/e2e`) wipes its backend with `testing:clearAll` at the start of every run, so it must never reach the shared cloud dev deployment (`dev:usable-monitor-547`). It runs its own **anonymous local deployment** from a second Convex project directory, `packages/backend/e2e/`. That directory holds a `convex.json` pointing `functions` at `../convex`, a stub `package.json` (the CLI refuses to run without `convex` in the working directory's `package.json`; it is not a workspace member), and a committed `e2e.env` with `CONVEX_DEPLOYMENT=anonymous:anonymous-agent`. The CLI's `.env.local` and `.convex/` state land there and are git-ignored.

Every Convex CLI call the harness makes goes through `convexCommand` in `apps/web/e2e/localConvex.ts`: cwd `packages/backend/e2e`, `--env-file e2e.env`, and `CONVEX_AGENT_MODE=anonymous` (no prompts, fixed deployment name). The backend listens on 3310/3311, Vite on 3100, all strict, so they stay clear of `dev:web` and of a developer's own local deployment on 3210.

The Admin is made with `systemRoles:bootstrapAdmin` only after it has signed in through Clerk and `ensureCurrent` has written its `users` row, rather than in a reset step: `bootstrapAdmin` refuses `notFound` until that row exists, and provisioning goes through the real sign-in path, not a faked webhook.

Decided while building [#100](https://github.com/andresatierf/urban-legends-v2/issues/100).

## Considered options

- **An anonymous local deployment from `packages/backend/e2e`** (chosen): isolated per worktree, no Convex account, and nothing the developer's `dev:backend` reads is touched.
- **The shared cloud dev deployment**: no setup, but every run would wipe the data everyone develops against.
- **`convex dev --local` from `packages/backend`**: the spec's first choice, but in convex 1.46.0 it is deprecated and exits with an error.
- **`convex deployment select local` or `--configure`**: both rewrite `packages/backend/.env.local`, silently repointing `dev:backend` away from the cloud deployment.

## Consequences

- `convex dev` rewrites the `.env.local` of its working directory even when `--env-file` is passed. Any new harness call to the CLI must go through `convexCommand`; one run from `packages/backend` targets the cloud deployment, and `testing:clearAll` there deletes every row.
- `--env-file`, `--local-cloud-port` and `--local-site-port` are hidden CLI flags. After a convex upgrade, check that a run still leaves `packages/backend/.env.local` unchanged and never mentions `usable-monitor-547`.
- The first push fails until `CLERK_JWT_ISSUER_DOMAIN` is set, and `convex env set` needs the backend up. `apps/web/e2e/localBackend.ts` sets it (derived from `VITE_CLERK_PUBLISHABLE_KEY`) and `ALLOW_DESTRUCTIVE_DEV_TOOLS` once the backend answers, and relies on `convex dev` retrying the push when deployment env changes.
- Two worktrees cannot run E2E at once; the second fails on the taken ports rather than pointing Vite at the wrong backend.
- `clearAll` leaves `_storage` blobs in place. Orphans from the seed are harmless to the harness.
