---
status: accepted
---

# Entry awards are one integer row per fulfilled Participation, split by largest remainder

An approved Entry's points belong to the Team, but per-User standings need per-User attribution. v2 writes one ledger row per fulfilled Participation, `userId` set, splitting the Entry's points by the largest-remainder method in roster declaration order (creator first), so 100 points across three members becomes 34, 33, 33. All ledger amounts are non-zero integers; tier and Mission points are validated as such. The Team total is the sum of its rows and no Team-only remainder row exists.

Decided in [Points ledger row design and reversal](https://github.com/andresatierf/urban-legends-v2/issues/8).

## Considered options

- **Fractional even split** (v1): floating drift and non-integer standings.
- **Single Team row**: no per-User standings, which both the map's principle and the second aggregate presuppose.
- **Team-only remainder row**: a phantom award nobody earned; roster order is a deterministic tiebreak instead.
