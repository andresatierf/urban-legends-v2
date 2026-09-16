---
status: accepted
---

# Points live in an append-only ledger; standings are derived

v1 stored a running `teams.points` total and per-Activity `pointsEarned`, so every scoring path had to update the same document and any correction meant rewriting a stored score. v2 records every point award as an immutable row in a single `ledger` table, attributed to a Team and optionally a User, and derives standings from it (cached by `@convex-dev/aggregate`, rebuildable at any time). Corrections are compensating negative rows with `reversalOf`, never edits or deletions, so the history of a score is always readable and approved Entries and MissionClaims can be immutable. Configuration edits therefore never rescore: rows carry the amounts and a `basis` snapshot as of approval.

Decided in [Points ledger row design and reversal](https://github.com/andresatierf/urban-legends-v2/issues/8) on the findings of [Research: Convex patterns for ledger sums and standings](https://github.com/andresatierf/urban-legends-v2/issues/6).

## Considered options

- **Denormalised counters** (v1): cheapest read, but reintroduces a stored total as truth, serialises every award on one document, and is prone to read-then-patch lost updates.
- **Voiding rows** (a `voided` flag): cheaper to reason about locally, but the sum of the table stops being the truth and reversal history is lost.
- **One Team row per Entry**: kills per-User standings; Entry awards are instead split per fulfilled Participation by largest remainder in roster order, so every row is an integer somebody earned.
