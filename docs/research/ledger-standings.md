# Research: Convex patterns for ledger sums and standings

Resolves [#6](https://github.com/andresatierf/urban-legends-v2/issues/6), part of the
[v2 data model map](https://github.com/andresatierf/urban-legends-v2/issues/1).

## Question

How should a Convex app keep an append-only points ledger as the source of truth while
serving standings (ranked sum per team, per user, gap-to-next) efficiently and
reactively?

Scale target: tens of teams, low hundreds of users, thousands of ledger rows per
competition.

## TL;DR

- At this scale the naive approach (index range on `competitionId`, `collect()`, sum in
  JS) is well within Convex's hard limits (32,000 documents scanned, 16 MiB read per
  function), but it makes the standings query depend on every ledger row, so it re-runs
  on every award and its cost grows linearly with the ledger.
- Recommended: **ledger as truth + `@convex-dev/aggregate` `TableAggregate` over the
  ledger, namespaced by competition, keyed by team (and a second one keyed by
  `[teamId, userId]`), with `sumValue` = points, updated in the same mutation via
  convex-helpers Triggers.** Standings = for each team in the competition, one
  `sum(prefix: [teamId])` call; rank and gap-to-next computed in JS over tens of teams.
- Hand-rolled denormalised counters (v1's `teams.points`) are cheaper to read but
  reintroduce a stored total that can drift, and the aggregate component solves the
  same problem with a backfillable, transactional structure. Scheduled recomputation
  is only useful as a **reconciliation check**, not as the read path, because it
  gives up reactivity and consistency.
- Ledger row design: index `["competitionId", "teamId"]`, `["competitionId", "userId"]`
  and `["competitionId", "entryId"]` (or the equivalent source id). A per-competition
  monotonic sequence is **not** needed for standings; the built-in `_creationTime` plus
  a `sourceRef` uniqueness index is enough. Do not key any aggregate on
  `_creationTime` alone (write hot-spot).

## Convex facts the decision rests on

### Transaction limits

Per function (query or mutation): 32,000 documents scanned, 16 MiB read, 16,000
documents written, 16 MiB written, 1 second of user-code execution time. "Documents not
returned due to a `filter` count as scanned." Indexes: 32 per table, 16 fields per index.
Source: [Convex Limits](https://docs.convex.dev/production/state/limits).

Best-practice guidance: "if there's a chance the number of results is large (say 1000+
documents), you should use an index to filter the results further before calling
`.collect`", and "The aggregate component or database triggers can be helpful patterns
for denormalizing data." Source:
[Best practices](https://docs.convex.dev/understanding/best-practices/).

### Indexes

An index is an ordered list of fields; `_creationTime` is always appended as the final
tiebreaker. `withIndex` ranges must be zero or more `.eq` on leading fields, optionally
followed by `.gt/.gte/.lt/.lte` on the next field, stepping through fields in order.
Results come out sorted by the index columns, so `withIndex(...).order("desc").take(n)`
is the efficient "top n" pattern. Source:
[Indexes](https://docs.convex.dev/database/reading-data/indexes/).

Consequence for us: an index can sort ledger rows, but it cannot sort _teams by the sum
of their rows_. A ranked-by-total query always needs either a stored total or an
aggregate structure.

### Reactivity and read sets

"Convex tracks the dependencies to your query functions, including database changes,
and triggers the subscription", and "Convex automatically caches the result of your
query functions". Source: [Realtime](https://docs.convex.dev/realtime).

A query whose read set is "all ledger rows of competition X" reruns whenever any row in
that index range is inserted. The Stack article on scaling queries recommends putting
frequently-updated data in separate documents so "queries that don't explicitly fetch
[it] won't be invalidated when that document is updated". Source:
[Queries that scale](https://stack.convex.dev/queries-that-scale).

### OCC and contention

Mutations are serializable transactions; writes commit only "if every version in the
read set is still the latest version of that record", otherwise Convex re-runs the
mutation automatically. Source: [OCC](https://docs.convex.dev/database/advanced/occ).
A document that every scoring mutation reads and writes (a single counter) is therefore
a serialisation point for all scoring in that competition.

### Scheduling

`ctx.scheduler.runAfter/runAt` from a mutation is transactional: "if the mutation
succeeds, the scheduled function is guaranteed to be scheduled... if the mutation fails,
no function will be scheduled." Scheduled mutations "are guaranteed to be executed
exactly once." Source:
[Scheduled functions](https://docs.convex.dev/scheduling/scheduled-functions).
Cron jobs: "At most one run of each cron job can be executing at any moment", and
runs may be skipped if a previous run overruns. Source:
[Cron jobs](https://docs.convex.dev/scheduling/cron-jobs).

### Pagination

`.paginate()` is cursor based and "completely reactive"; `maximumRowsRead` and
`maximumBytesRead` can cap a page. Source:
[Paginated queries](https://docs.convex.dev/database/pagination). Pagination is the
right tool for _listing_ ledger rows (a team's history), not for computing totals.

## The `@convex-dev/aggregate` component

Source: [README](https://github.com/get-convex/aggregate/blob/main/README.md) and
[component page](https://www.convex.dev/components/aggregate).

Capabilities: `count`, `sum`, `min`, `max`, `at(offset)`, `indexOf(key)`, `offsetOf`,
`paginate`, all in `O(log(n))` instead of the `O(n)` "that would result from naive usage
of `.collect()`". Bounds (`lower`/`upper`/`prefix`) restrict any call to a key range.

Two flavours:

- `TableAggregate` mirrors a table: `sortKey(doc)`, optional `sumValue(doc)`, optional
  `namespace(doc)`. Sum queries sum `sumValue` over the key range.
- `DirectAggregate` for values not backed by one table row (manual insert/delete).

Consistency: "updating them is transactional", "No query or mutation can observe a race
condition where the data exists in the table but not in the aggregate. And if two
mutations insert data into an aggregate, the count will go up by two, even if the
mutations are running in parallel." The README also notes that component operations are
atomic within the mutation, which fixes the classic read-then-patch lost-update bug of a
hand-written counter when two increments run in the same mutation.

Maintenance: "It's important that _every_ modification to the table also updates the
associated aggregate." The recommended mechanism is convex-helpers Triggers:
`triggers.register("ledger", aggregate.trigger())` and export a wrapped `mutation`.
Triggers "run within the same mutation that changes the data, so they run atomically",
but only "if the mutation is wrapped in the custom function"; dashboard edits and
`npx convex import` bypass them. Source:
[Triggers](https://stack.convex.dev/triggers). Backfill for existing data uses
`insertIfDoesNotExist` plus a paginated migration.

Cost of maintaining on insert: the structure is a B-tree with `maxNodeSize` default 16,
so each insert touches roughly `log_16(n)` internal documents, plus the leaf. The
trade-off the README documents:

- Nearby keys share internal nodes: "when Lauren gets a new high score, Laura's query
  reruns (but its result doesn't change)". With a lazy root (default) "each write will
  intersect with 1/16th of all other writes, and reads may spuriously rerun 1/16th of
  the time."
- "if a table's aggregate uses a key on `_creationTime`, each new data point will be
  added to the same part of the data structure (the end)... all inserts will wait for
  each other and no mutations can run in parallel."
- Namespaces have separate structures with "no overlap in internal nodes", so
  `Namespace: competitionId` isolates competitions from each other.
- `rootLazy: false` makes global `count/sum` a single read but makes every write
  conflict with every read of the root. Queued mode (`{ async: true }` writes,
  `{ stale: true }` reads) trades consistency for throughput; modes cannot be mixed.

## Patterns compared

### A. Collect and sum in the query

Query: `withIndex("by_competition", q => q.eq("competitionId", id)).collect()`, group by
team in JS, sort, compute gaps.

- Pro: zero extra tables or components; the ledger is trivially the only truth.
- Con: read set = whole competition ledger; the standings query reruns on every award
  and reads every row each time. Bandwidth grows linearly. Thousands of rows is fine for
  the limits (32k documents / 16 MiB) but per-user standings for many users compounds it.
- Con: a mutation that needs a team's current total (e.g. to enforce a cap) must also
  read all of the team's rows, widening its OCC read set.
- Verdict: acceptable MVP fallback; not the target design.

### B. Denormalised counters in the same mutation

A `teamTotals` (and `userTotals`) table patched in the same mutation that inserts the
ledger row, as v1 did with `teams.points` + `by_tournament_and_points`.

- Pro: cheapest reads; `withIndex("by_competition_and_points").order("desc")` gives
  ranked standings directly from the index with `take(n)`.
- Con: every award in a competition writes the same total document; hand-written
  read-then-patch code is vulnerable to the lost-update pattern within one mutation
  (README `addTwo` example) and is a serialisation point across mutations (OCC).
- Con: it is a second source of truth by construction. The map fixes "No stored running
  totals as truth", so it would need reconciliation tooling and discipline on every
  write path (voids, corrections, imports).
- Verdict: only if the aggregate component were unavailable.

### C. `@convex-dev/aggregate` over the ledger (recommended)

- Pro: totals are derived, backfillable from the ledger (`clear` + migration), and
  transactionally consistent with the insert. `sum(prefix: [teamId])` and
  `sum(prefix: [teamId, userId])` are `O(log n)` and bounded reads only rerun when a row
  in that team's range changes.
- Pro: a mutation that needs "team total so far" reads a bounded aggregate range, not
  the raw rows.
- Con: an extra component and a wrapped `mutation` export that every scoring path must
  use; a plain `ctx.db.insert` in an unwrapped mutation silently desyncs the aggregate.
- Con: shared internal nodes mean some spurious reruns/conflicts between teams within
  one competition. At tens of teams and a few awards per minute this is noise.
- Con: the component ranks by _key_, not by _sum_. It does not give "teams ordered by
  total" directly; we compute that in JS over tens of teams, which is trivial.

### D. Scheduled recomputation

A cron or `runAfter` job recomputes a `standingsSnapshot` document from the ledger.

- Pro: read path is one document; recomputation code is simple and reads the ledger
  with pagination, never hitting limits.
- Con: standings lag the ledger; not reactive to the award itself; cron "may be skipped"
  if runs overrun; still a stored total.
- Verdict: use as a **reconciler** (nightly job that recomputes totals from the ledger and
  reports drift versus the aggregate), and for expensive historical read-models
  (v1-style "standings timelines"), not for live standings.

## Recommendation

1. `ledger` table is the only truth. Rows are immutable; corrections are new rows with a
   negative or compensating `points` value and a `reason`/`kind` discriminator.
2. Two `TableAggregate`s over `ledger`, both `namespace: doc.competitionId`,
   `sumValue: doc.points`:
   - `ledgerByTeam`: `sortKey: doc.teamId` (or `[doc.teamId, doc._creationTime]` if a
     per-team timeline range is wanted). Team total = `sum({ namespace, prefix: [teamId] })`.
   - `ledgerByTeamUser`: `sortKey: [doc.teamId, doc.userId ?? ""]`. Per-user total inside a
     team = `sum({ namespace, prefix: [teamId, userId] })`.
     Do **not** use `_creationTime` as the leading key.
3. Attach via convex-helpers Triggers so that every write to `ledger` updates both
   aggregates in the same transaction; export the wrapped `mutation` from a single
   `functions.ts` and lint against importing `mutation` from `_generated/server`.
4. Standings query: read the competition's teams (tens), call `sum` per team (batch
   variant exists), sort in JS, compute `gapToNext`. Result stays reactive and reruns
   only when a row in that competition changes.
5. Keep a scheduled reconciliation (`crons.ts`, daily) that paginates the ledger and
   compares sums against the aggregate, logging drift. Backfill/repair uses
   `aggregate.clear` + migration with `insertIfDoesNotExist`.
6. Fallback if the component is rejected: pattern A with `collect()` is safe at this
   scale; revisit before ledger rows per competition approach ~10k.

## Constraints for the ledger row design

- Fields: `competitionId`, `teamId`, `userId?` (optional per the ledger principle),
  `points` (number, may be negative for compensations), `kind` (e.g. `entry`, `mission`,
  `bonus`, `adjustment`), `sourceRef` (the Entry/Mission-claim/adjustment id that caused
  the award), `awardedAt` if it should differ from `_creationTime` (e.g. backdated
  reviews); otherwise rely on `_creationTime`.
- Indexes (well under the 32/table limit):
  - `by_competition_team: ["competitionId", "teamId"]` for team history and
    paginated lists (`_creationTime` is appended automatically for ordering).
  - `by_competition_user: ["competitionId", "userId"]` for per-user history.
  - `by_source: ["kind", "sourceRef"]` (or `["sourceRef"]`) so that revoking/re-scoring an
    Entry can find its rows and so that idempotent scoring can check "already awarded".
  - Optionally `by_competition_kind: ["competitionId", "kind"]` for mission/bonus
    breakdowns.
- Per-competition sequence: not required. Standings and history need only
  `_creationTime` ordering, which every index provides. A sequence would add a
  read-then-write on a competition counter document in every award mutation, i.e. the
  exact contention hot-spot OCC and the aggregate README warn about. Only add one if a
  future requirement needs gap-free, externally quoted row numbers (audit export), and
  then generate it in a single serialised path.
- Never key an aggregate on `_creationTime` as the leading key (README corollary);
  namespace by `competitionId`.
- Immutability: no `patch`/`delete` on ledger rows in application code; if the schema
  allows deletes for admin repair, they must go through the wrapped mutation so the
  aggregate's `delete` trigger fires.

## Sources

- Convex Limits: https://docs.convex.dev/production/state/limits
- Convex Indexes: https://docs.convex.dev/database/reading-data/indexes/
- Convex Reading data: https://docs.convex.dev/database/reading-data/
- Convex Pagination: https://docs.convex.dev/database/pagination
- Convex Best practices: https://docs.convex.dev/understanding/best-practices/
- Convex Realtime / query dependency tracking: https://docs.convex.dev/realtime
- Convex OCC: https://docs.convex.dev/database/advanced/occ
- Convex Scheduled functions: https://docs.convex.dev/scheduling/scheduled-functions
- Convex Cron jobs: https://docs.convex.dev/scheduling/cron-jobs
- Aggregate component README: https://github.com/get-convex/aggregate/blob/main/README.md
- Aggregate component page: https://www.convex.dev/components/aggregate
- Sharded counter component (contention alternative for pure counts): https://www.convex.dev/components/sharded-counter
- convex-helpers Triggers: https://stack.convex.dev/triggers
- Queries that scale: https://stack.convex.dev/queries-that-scale
