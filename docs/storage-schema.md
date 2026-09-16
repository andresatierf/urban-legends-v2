# v2 storage schema

Specification of every Convex table in Urban Legends v2, assembled from the decisions on the [v2 data model map](https://github.com/andresatierf/urban-legends-v2/issues/1). Vocabulary is defined in [`CONTEXT.md`](../CONTEXT.md). This document is a spec; no schema code exists yet.

Decision tickets referenced throughout:

| Ref | Ticket |
|---|---|
| [T2](https://github.com/andresatierf/urban-legends-v2/issues/2) | Entry and Evidence model |
| [T3](https://github.com/andresatierf/urban-legends-v2/issues/3) | Mission completion model |
| [T4](https://github.com/andresatierf/urban-legends-v2/issues/4) | Roles and authorization storage |
| [T5](https://github.com/andresatierf/urban-legends-v2/issues/5) | Team, membership and JoinRequest rules carry-over |
| [T6](https://github.com/andresatierf/urban-legends-v2/issues/6) | Research: Convex patterns for ledger sums and standings |
| [T7](https://github.com/andresatierf/urban-legends-v2/issues/7) | Caps and rate-limit shape |
| [T8](https://github.com/andresatierf/urban-legends-v2/issues/8) | Points ledger row design and reversal |
| [T9](https://github.com/andresatierf/urban-legends-v2/issues/9) | Format configuration shape and presets |
| [T10](https://github.com/andresatierf/urban-legends-v2/issues/10) | Assemble the v2 storage schema document and CONTEXT.md |

## Conventions

These apply to every table unless a table says otherwise.

- **Instants are `v.number()`** (ms since epoch). Day and week bucketing converts at the edge using the Competition's IANA `config.timezone`; Temporal is the implementation vehicle. Convex's `_creationTime` is the "created at" instant; **no table stores `createdAt`**. [T2, T10]
- **Audit fields**: `createdBy: v.id("users")` and `updatedAt: v.number()` on every mutable row. Append-only rows (`ledger`) omit `updatedAt`. [T2, T8, T10]
- **Soft delete**: where a table has a state machine, deletion is a `status` literal plus `deletedAt`/`deletedBy` for audit; where it has none, `deletedAt`/`deletedBy` alone. [T2, T5, T10]
- **Denormalised `competitionId`** on every Competition-scoped row, so per-Competition indexes and invariant checks are single lookups. [T5, T7, T10]
- **Discriminated unions with a `kind` field** wherever a shape varies (`groupRule`, `caps[]`, ledger `source`, evidence `owner`). No optional feature flags; an inapplicable section is an empty list, never an absent field. [T9, T10]
- **Literal unions instead of lookup tables** for roles and statuses; display names live in code. [T4]
- **Cross-field invariants** (`min ≤ max`, unique tier keys, one live award-set per source) are enforced in lifecycle modules, not validators. [T9]
- **Reconciled naming**: the ledger amount field is `amount` and its origin is `source` (T8 supersedes the `points`/`kind`/`sourceRef` sketch in T6). [T10]
- **Nothing stores a point total.** Standings derive from `ledger`; see [Aggregates](#aggregates). [map principle, T6, T8]

Column legend: **S** stored, **D** derived (never stored; computed from other rows). "Derived" entries are listed per table so nobody adds them back.

---

## `users`

**Provisional.** Identity mapping from Clerk and stored profile data are in the map's *Not yet specified*. Carried from v1 as the minimal row the other tables need to reference. [T10]

| Field | Type | S/D | Notes |
|---|---|---|---|
| `externalId` | `string` | S | Clerk user id |
| `email` | `string` | S | |
| `name` | `string` | S | |
| `imageUrl` | `string?` | S | |

Indexes: `by_external_id [externalId]`, `by_email [email]`.

Derived: Player status (from `teamMembers`), any standings.

---

## `competitions`

One row per Competition: instance fields plus one embedded `config`. [T9, T5]

| Field | Type | S/D | Notes |
|---|---|---|---|
| `name` | `string` | S | |
| `description` | `string` | S | |
| `status` | `"draft" \| "registration" \| "active" \| "ended"` | S | Organizer-set lifecycle; the gate for registration acts. [T5] |
| `startsAt`, `endsAt` | `number` | S | Scoring window; bounds `entries.occurredAt` |
| `registrationOpensAt`, `registrationClosesAt` | `number` | S | Published dates; `status` is the gate, dates are information. [T5] |
| `presetKey` | `string?` | S | Provenance and display only; nothing reads it for behaviour. Absent when built from scratch. [T9] |
| `config` | object, below | S | Copied from a preset or authored; owned by the row. [T9] |
| `createdBy`, `updatedAt` | audit | S | |

Dropped from v1: `winnerId` (a stored standing), `completedAt` (replaced by `status: ended`), `teamMinSize`/`teamMaxSize`/`maxActivitiesPerDay`/`scoringConfig` (folded into `config`). [T9]

### `config` validator

```
config: {
  timezone: string                                  // IANA, e.g. "Europe/Lisbon"
  scoring: {
    tiers: Array<{ key: string, label: string,
                   points: { individual: number, group: number } }>   // ordered, keys unique, points non-zero integers
    groupRule: { kind: "ratio", min: number }        // fraction of team size, 0 < min ≤ 1
              | { kind: "count", min: number }       // head count, min ≥ 1
  }
  entry: {
    evidencePerParticipation: { min: number, max: number }   // min 0 = Evidence optional
  }
  review: {
    entries:       "manual" | "auto"
    missionClaims: "manual" | "auto"
  }
  caps: Array<{
    scope:  "team" | "user"
    window: "day" | "week"                           // ISO week, Monday start, fixed
    max:    number                                   // ≥ 1
    counts: "all" | "group"                          // group = satisfies scoring.groupRule
  }>
  teamSize: { min: number, max: number }
}
```

Sources: `timezone`, `tiers`, `groupRule`, `evidencePerParticipation` [T2, T9]; `review` [T9]; `caps` [T7]; `teamSize` [T5, T9]; non-zero integer points [T8].

**Presets** are a TypeScript constant `Record<presetKey, { label, description, config }>` typed against the same validator, keyed `"2025"` and `"2026"`. Creating a Competition copies `config` onto the row. No `presets` table. [T9]

Indexes: `by_status [status]`, `by_name [name]`.

Invariants:
- `registrationOpensAt < registrationClosesAt`; `startsAt < endsAt`. Registration may overlap the scoring window. [T5]
- Tier keys unique and non-empty; `min ≤ max` on `evidencePerParticipation` and `teamSize`; `groupRule.min` in range; every `caps[].max ≥ 1`. [T9]
- A tier `key` referenced by any non-deleted Entry cannot be removed; its label and points may change. [T9]
- `config` is editable at any `status`; edits never rescore (ledger rows hold amounts at approval). [T9]
- `registration → active` cancels every pending JoinRequest in the Competition with `resolutionReason: "registrationClosed"` in the same mutation. [T5]
- `teamSize.max` is enforced; `teamSize.min` is reported only. [T5]

Derived: standings, winner, whether registration is open (from `status`), day/week buckets.

Authority: create requires Organizer or Admin (creator becomes Competition manager); edit `config`, change `status` require Competition manager. [T4]

---

## `systemRoles`

Platform-wide grants. [T4]

| Field | Type | S/D |
|---|---|---|
| `userId` | `id("users")` | S |
| `role` | `"admin" \| "organizer"` | S |
| `createdBy`, `updatedAt` | audit | S |

Indexes: `by_user [userId]`, `by_role [role]`.

Invariants: at most one row per (`userId`, `role`). Revocation is a hard delete. Only Admin grants system roles. `dev` no longer exists.

---

## `competitionRoles`

Competition-scoped grants. [T4]

| Field | Type | S/D |
|---|---|---|
| `userId` | `id("users")` | S |
| `competitionId` | `id("competitions")` | S |
| `role` | `"competition_manager" \| "reviewer"` | S |
| `createdBy`, `updatedAt` | audit | S |

Indexes: `by_competition_and_user [competitionId, userId]` (uniqueness), `by_user [userId]`, `by_competition_and_role [competitionId, role]`.

Invariants:
- At most one row per (User, Competition), holding the highest role; promotion and demotion update the row, revocation deletes it.
- Creating a Competition inserts a `competition_manager` row for the creator.
- A Competition manager grants and revokes both roles within their Competition; Admin grants anything; nobody else grants.
- A role holder may also be a Player in the same Competition. Authority (not storage) forbids reviewing their own Team's Entries or MissionClaims; Admin exempt.

Derived: Captain (from `teamMembers.role`), Player (from `teamMembers`).

---

## `teams`

Per-Competition Team. [T5]

| Field | Type | S/D | Notes |
|---|---|---|---|
| `competitionId` | `id("competitions")` | S | |
| `name` | `string` | S | Unique within the Competition |
| `joinPolicy` | `"open" \| "closed"` | S | ADR-0003 semantics (v1); default `open`; gates user-initiated JoinRequests only |
| `deletedAt`, `deletedBy` | `number?`, `id("users")?` | S | Soft delete |
| `createdBy`, `updatedAt` | audit | S | |

Dropped from v1: `points`, `lastActivityAt`, `recentActivity` (ledger principle), `maxMembers` (never needed). [T5]

Indexes: `by_competition [competitionId]`, `by_competition_and_name [competitionId, name]`.

Invariants:
- Exactly one Captain (a `teamMembers` row with `role: captain` and no `leftAt`) per non-deleted Team.
- Zero current members ⇒ soft-deleted. A solo Captain leaving disbands the Team.
- Creation only while the Competition is in `registration` (user path); creator becomes Captain.
- Competition managers may soft-delete any Team. Deletion never touches the Team's ledger rows.

Derived: member count, points, rank, recent activity.

---

## `teamMembers`

Membership history, one row per stint. [T5, T4]

| Field | Type | S/D | Notes |
|---|---|---|---|
| `teamId` | `id("teams")` | S | |
| `userId` | `id("users")` | S | |
| `competitionId` | `id("competitions")` | S | Denormalised for the one-Team-per-Competition check |
| `role` | `"captain" \| "member"` | S | Captain is derived from this, never a role row |
| `joinedAt` | `number` | S | |
| `leftAt` | `number?` | S | Set on leave or removal; row is kept |
| `createdBy`, `updatedAt` | audit | S | |

Indexes: `by_team [teamId]` (callers filter `leftAt` absent for the live roster), `by_user [userId]`, `by_team_and_user [teamId, userId]`, `by_user_and_competition [userId, competitionId]`.

Invariants:
- At most one row with `leftAt` absent per (`userId`, `competitionId`). Rejoining creates a new row.
- Any member may leave; the Captain may remove a member; captaincy transfers by a Captain act. All allowed until the Competition is `ended`; none gated on registration.
- A Captain leaves only after transferring captaincy (or disbanding when solo).
- Leaving never rewrites history: Participations and User-attributed ledger rows stay.

Derived: Player, Captain, team size at any instant (rows with `joinedAt ≤ t` and `leftAt` absent or `> t`).

---

## `joinRequests`

Unified request/invite row, carried from v1 with one addition. [T5]

| Field | Type | S/D | Notes |
|---|---|---|---|
| `teamId` | `id("teams")` | S | |
| `userId` | `id("users")` | S | The prospective member |
| `competitionId` | `id("competitions")` | S | Denormalised for cascade and registration-close bulk cancel |
| `initiator` | `"user" \| "team"` | S | |
| `status` | `"pending" \| "accepted" \| "rejected" \| "cancelled" \| "expired"` | S | |
| `message` | `string?` | S | |
| `expiresAt` | `number` | S | Creation + 7 days; the 7 days is a code constant |
| `respondedAt`, `respondedBy` | `number?`, `id("users")?` | S | Absent on system-initiated resolutions |
| `resolutionReason` | `"registrationClosed" \| "acceptedElsewhere"?` | S | Present only on system-initiated cancellations [T5, T10] |
| `createdBy`, `updatedAt` | audit | S | |

Indexes: `by_team [teamId]`, `by_user [userId]`, `by_team_and_user_and_status [teamId, userId, status]`, `by_user_and_status [userId, status]`, `by_competition_and_status [competitionId, status]`, `by_createdBy_and_status [createdBy, status]`.

Invariants (the five v1 rules plus registration gating):
1. A `rejected` row blocks further `initiator: user` requests for the same (User, Team); `initiator: team` invites are not blocked.
2. A `pending` row past `expiresAt` becomes `expired` on next observation.
3. Accept refuses if the Team would exceed `config.teamSize.max`.
4. Accept refuses if the User already has a live `teamMembers` row in the Competition.
5. Accept cancels every other `pending` row for that User in the Competition with `resolutionReason: "acceptedElsewhere"`.
6. Create (either direction) and accept only while the Competition is in `registration` on the user path; `registration → active` cancels all `pending` rows with `resolutionReason: "registrationClosed"`.
7. `joinPolicy: closed` refuses `initiator: user` creation only.

---

## `entries`

Aggregate root of a scoring effort; ADR-0009 (v1) carried whole and renamed. [T2]

| Field | Type | S/D | Notes |
|---|---|---|---|
| `teamId` | `id("teams")` | S | |
| `competitionId` | `id("competitions")` | S | |
| `tier` | `string` | S | Must match a `config.scoring.tiers[].key` at write time |
| `occurredAt` | `number` | S | When the effort happened, chosen by the member; within the Competition window; editable while `incomplete`/`pending` |
| `description` | `string?` | S | Free text; the only label. No sport or time-of-day field |
| `status` | `"incomplete" \| "pending" \| "approved" \| "rejected" \| "deleted"` | S | |
| `reviewedAt`, `reviewedBy` | `number?`, `id("users")?` | S | `reviewedBy` absent when approved by `review.entries: auto` [T9] |
| `rejectionReason` | `string?` | S | Copied into ledger reversals' `reason` |
| `deletedAt`, `deletedBy` | `number?`, `id("users")?` | S | Audit for `status: deleted` |
| `createdBy`, `updatedAt` | audit | S | `createdBy` is the declaring member |

Dropped from v1 `activities`: `type`, `pointsEarned`, `participantCount`, `totalTeamMembers`, `participationRate`, `isTeamExercise`, `date`, `managedBy`. [T2]

Indexes: `by_team [teamId]`, `by_team_and_status [teamId, status]`, `by_competition_and_status [competitionId, status]` (reviewer queue on `pending`), `by_team_and_occurredAt [teamId, occurredAt]` (team caps), `by_competition_and_occurredAt [competitionId, occurredAt]`, `by_creator [createdBy]`.

State machine: `incomplete → pending` when the last Participation is fulfilled (or a roster removal leaves everyone fulfilled); `pending → approved | rejected`; `deleted` from any non-terminal state. With `review.entries: auto`, `incomplete → pending → approved` happens in one mutation. [T2, T9]

Invariants:
- Roster (the Entry's Participations) has 1..n members, all current TeamMembers at roster-edit time; a member who later leaves keeps their Participation.
- Roster and `occurredAt` editable by creator or Captain while `incomplete`/`pending`; frozen once `approved`.
- Approval requires every Participation fulfilled. Approved Entries are immutable; corrections go reject → fix → re-approve.
- Every Cap is re-checked at creation, roster add and `occurredAt` edit; refusal is whole and names the Cap and member. `rejected` and `deleted` never count. No role bypasses Caps. [T7]
- The same User may appear in several Entries on the same day; Caps decide how many.
- Approval writes ledger rows (one per fulfilled Participation) and nothing on the Entry. [T8]

Derived: group or individual (from `groupRule` over fulfilled Participations vs team size at approval, recorded in ledger `basis`), points, participant count, day and week buckets.

Authority: any current TeamMember creates; Reviewer or above reviews, except their own Team.

---

## `participations`

One per declared roster member. [T2]

| Field | Type | S/D | Notes |
|---|---|---|---|
| `entryId` | `id("entries")` | S | |
| `userId` | `id("users")` | S | |
| `teamId`, `competitionId` | ids | S | Denormalised for user-scope Caps and per-User queries |
| `fulfilledAt` | `number?` | S | Set when the member confirms; the confirmation must carry ≥ `evidencePerParticipation.min` Evidence |
| `createdBy`, `updatedAt` | audit | S | `_creationTime` order is the roster declaration order used for the largest-remainder split [T8] |

Dropped from v1: `evidenceStorageIds[]` (now `evidence` rows), `pointsEarned` (ledger). [T2]

Indexes: `by_entry [entryId]`, `by_entry_and_user [entryId, userId]`, `by_user [userId]`, `by_user_and_competition [userId, competitionId]`.

Invariants: one row per (Entry, User); Evidence count within `evidencePerParticipation` at fulfilment; rows deleted only through roster removal while the Entry is `incomplete`/`pending`.

Derived: fulfilled (from `fulfilledAt`), share of points (ledger).

---

## `evidence`

One row per item of proof, owned by a Participation or a MissionClaim. [T2, T3, T10]

| Field | Type | S/D | Notes |
|---|---|---|---|
| `owner` | `{ kind: "participation", participationId } \| { kind: "missionClaim", missionClaimId }` | S | Discriminated union; exactly one parent by construction |
| `competitionId` | `id("competitions")` | S | |
| `kind` | `"image"` | S | Sole value today; the union grows when a non-image format is grounded |
| `storageId` | `id("_storage")` | S | Payload for `kind: image` |
| `createdBy`, `updatedAt` | audit | S | |

Indexes: `by_participation [owner.participationId]`, `by_mission_claim [owner.missionClaimId]`, `by_storage [storageId]`.

Invariants: Participation-owned count within `config.entry.evidencePerParticipation` at fulfilment; MissionClaim-owned Evidence is uncapped. Removing Evidence follows the owner's editability (frozen once approved).

---

## `missions`

Competition-wide scoring opportunity. [T3]

| Field | Type | S/D | Notes |
|---|---|---|---|
| `competitionId` | `id("competitions")` | S | |
| `title` | `string` | S | |
| `description` | `string` | S | The judging criterion, free text |
| `startsAt`, `endsAt` | `number` | S | Window; information, not the gate |
| `points` | `number` | S | Non-zero integer, Team-level, set by the Competition manager [T8] |
| `maxCompletionsPerTeam` | `number \| null` | S | `null` = unlimited; this year all `1` |
| `status` | `"draft" \| "open" \| "closed"` | S | Manager-set; Teams see and claim only in `open` |
| `createdBy`, `updatedAt` | audit | S | |

No `kind` (observable / judged / external), no individual amount, no participation threshold; v1 `challengeRosterEntries` has no successor. [T3]

Indexes: `by_competition [competitionId]`, `by_competition_and_status [competitionId, status]`.

Derived: completion count per Team (from approved `missionClaims`), whether a Team may still claim.

Authority: Competition manager creates and changes status.

---

## `missionClaims`

A Team's assertion of completion. [T3, T10]

| Field | Type | S/D | Notes |
|---|---|---|---|
| `missionId` | `id("missions")` | S | |
| `teamId`, `competitionId` | ids | S | |
| `initiator` | `"team" \| "reviewer"` | S | `team`: any current TeamMember, born `pending`; `reviewer`: Reviewer or above records it, born `approved` (renamed from `organizer` in T3, see T10) |
| `status` | `"pending" \| "approved" \| "rejected" \| "withdrawn"` | S | No `incomplete`: one member's act, no roster |
| `note` | `string?` | S | |
| `linkedEntryIds` | `id("entries")[]` | S | 0..n non-deleted Entries of the same Team; their approval is judged, not enforced |
| `reviewedAt`, `reviewedBy` | `number?`, `id("users")?` | S | `reviewedBy` absent under `review.missionClaims: auto` |
| `rejectionReason` | `string?` | S | Copied into the ledger reversal's `reason` |
| `createdBy`, `updatedAt` | audit | S | |

Indexes: `by_mission_and_team [missionId, teamId]`, `by_mission_and_status [missionId, status]`, `by_competition_and_status [competitionId, status]`, `by_team [teamId]`.

State machine: `pending → approved | rejected`; `pending → withdrawn` by the claiming Team. `initiator: reviewer` claims, and `initiator: team` claims under `auto` review, are inserted as `approved`.

Invariants:
- Approved claims per (Mission, Team) ≤ `maxCompletionsPerTeam`.
- At most one `pending` claim per (Mission, Team).
- Team-initiated claims only while the Mission is `open`; Reviewer-initiated claims and review decisions are unrestricted by window or status.
- Approved claims are immutable; approval writes exactly one Team-level ledger row with `amount = mission.points`; rejection after approval writes its reversal. [T8]
- MissionClaims are not Entries and are never capped. [T7]

Authority: any current TeamMember claims; Reviewer or above reviews and records Reviewer-initiated claims, except for their own Team.

---

## `ledger`

Append-only. The sole truth for points. [T8, T6]

| Field | Type | S/D | Notes |
|---|---|---|---|
| `competitionId` | `id("competitions")` | S | |
| `teamId` | `id("teams")` | S | Always attributed to a Team |
| `userId` | `id("users")?` | S | Set on per-Participation awards and User-targeted adjustments; absent on Team-level awards |
| `amount` | `number` | S | Non-zero integer; negative on reversals and penalty adjustments |
| `source` | `{ kind: "entry", entryId, participationId } \| { kind: "missionClaim", missionClaimId } \| { kind: "adjustment", reason: string }` | S | |
| `reversalOf` | `id("ledger")?` | S | Present ⇔ the row is a reversal; copies `source`, `teamId`, `userId`, `occurredAt` from the reversed row and negates `amount` |
| `reason` | `string?` | S | Required on reversals (copied `rejectionReason`, or typed by the manager) |
| `basis` | object | S | Snapshot, never read for scoring. Entry: `{ tierKey, tierPoints, groupQualified, fulfilledCount, teamSize, shareIndex }`. MissionClaim: `{ missionPoints }`. Adjustment: none |
| `occurredAt` | `number` | S | Entry rows copy `entries.occurredAt`; MissionClaim rows the approval instant; reversals the reversed row's value |
| `createdBy` | `id("users")` | S | Required. The User whose act caused the write: the reviewer who approved or rejected, the manager who adjusted, or under `auto` review the member whose fulfilment or claim triggered approval [T8, T9, T10] |

No `updatedAt`: rows never change.

Indexes: `by_competition_and_team [competitionId, teamId]`, `by_competition_and_user [competitionId, userId]`, `by_entry [source.entryId]`, `by_mission_claim [source.missionClaimId]`, `by_reversal_of [reversalOf]`.

Writers: Entry approval and rejection, MissionClaim approval and rejection, manual adjustment and its reversal. Nothing else inserts. All go through the single Trigger-wrapped `mutation` so aggregates stay in sync. [T6, T8]

Invariants:
- Entry approval writes **one row per fulfilled Participation**, `userId` set, splitting the Entry's points (tier × individual/group per `groupRule`) by largest remainder in roster declaration order (creator first). No Team-only remainder row. [T8]
- MissionClaim approval writes exactly one row, `userId` absent. [T3, T8]
- Zero-amount rows are never written; a 0-point award is an approval with no rows.
- **Reversal, never voiding**: undoing a source appends one negative row per original row; original rows are untouched; a row is reversed at most once; a reversal's `amount` is the exact negation.
- At most one live award-set per source (sum of a source's rows is either the full award or zero).
- Adjustments: Competition manager or above, signed non-zero integer, `reason` mandatory, Team required, User optional, reversible like any row.
- Team soft-delete and TeamMember departure never touch ledger rows; filtering deleted Teams out of standings is a read-model concern.

Derived (from this table only): team total, per-User total within a Team, rank, gap to next, sliced standings by `occurredAt` bucket, whether a source is live.

### Aggregates

Standings are served by two `@convex-dev/aggregate` `TableAggregate`s over `ledger`, `namespace: competitionId`, `sumValue: amount`, keyed `[teamId]` and `[teamId, userId]`, maintained by convex-helpers Triggers inside the same mutation as every insert. Rank and gap-to-next are computed in JS over tens of teams. The aggregate is a cache of the ledger, rebuildable via `clear` + backfill; it is never the truth. No per-Competition sequence counter; never lead an aggregate key with `_creationTime`. `collect()`-and-sum is a safe fallback at thousands of rows. [T6]

---

## `pendingUploads`

Housekeeping, carried from v1 unchanged: tracks storage ids uploaded but not yet attached as Evidence so an orphan sweep can delete them. [T10]

| Field | Type | S/D |
|---|---|---|
| `storageId` | `id("_storage")` | S |
| `userId` | `id("users")` | S |

Indexes: `by_user [userId]`. Sweep by `_creationTime`.

---

## Not modelled here

Listed so the inventory reads as complete. Each is on the map as *Not yet specified* and gets its own decision before any schema code touches it.

- **Notifications and notification preferences** (v1 `notifications`, `notificationPreferences`; stringly typed).
- **User identity and profile**: how Clerk identities map to `users` rows, what profile data is stored (the `users` table above is provisional).
- **Config edit history** and a cross-entity audit trail of transitions; only current values and the audit fields above are stored.
- **Timeline structure** beyond the registration period and one scoring window.
- **Non-image Evidence kinds** and numeric self-reported Entries.
- **Auto-detecting observable Missions** from Entries (would insert the same `missionClaims` row).

Out of scope for v2's data model (see the map): v1 data migration, UI read-models (`convex/views/`), alternative persistence, implementation.

## Grounding check

| | 2025 preset | 2026 preset |
|---|---|---|
| `timezone` | Europe/Lisbon | Europe/Lisbon |
| `scoring.tiers` | base, advanced | same points |
| `scoring.groupRule` | `{ ratio, min: 0.5 }` | `{ count, min: 2 }` |
| `entry.evidencePerParticipation` | `{ 1, 5 }` | `{ 1, 5 }` |
| `review` | manual / manual | manual / manual |
| `caps` | `[{ team, day, N, all }]` | `[{ user, day, 1, all }, { team, week, 2, group }]` |
| `teamSize` | 2025 bounds | 2026 bounds |
| `missions` | none | six rows, `maxCompletionsPerTeam: 1`, created on the Competition |

Every table and field above is used by at least one of the two; no field exists for a hypothetical format.
