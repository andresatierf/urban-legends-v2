# v2 storage schema

Specification of every Convex table in Urban Legends v2, assembled from the decisions on the [v2 data model map](https://github.com/andresatierf/urban-legends-v2/issues/1) and the [v2 data model gaps map](https://github.com/andresatierf/urban-legends-v2/issues/11) (identity, notifications, history). Vocabulary is defined in [`CONTEXT.md`](../CONTEXT.md). This document is a spec; `packages/backend/convex/schema.ts` implements `users`, `systemRoles`, `competitionRoles`, `competitions`, `competitionConfigVersions`, `teams`, `teamMembers`, `joinRequests`, `entries`, `participations`, `pendingUploads`, `evidence`, `missions`, `missionClaims`, `ledger`, `notifications` and `notificationPreferences` so far, with the `config` validator itself in `packages/backend/convex/competitionConfig.ts`, the `event` and `categories` validators in `packages/backend/convex/notifications.ts` and the two presets in `packages/domain/src/configuration.ts` (re-exported by `packages/backend/convex/presets.ts`) — the rest of this document remains ahead of the code.

Decision tickets referenced throughout:

| Ref                                                               | Ticket                                                                                                   |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [T12](https://github.com/andresatierf/urban-legends-v2/issues/12) | Research: Convex Expo push notifications component ([notes](research/convex-expo-push-notifications.md)) |
| [T13](https://github.com/andresatierf/urban-legends-v2/issues/13) | Research: Clerk and Convex identity sync guidance ([notes](research/clerk-convex-identity-sync.md))      |
| [T14](https://github.com/andresatierf/urban-legends-v2/issues/14) | User identity, sync and deletion                                                                         |
| [T15](https://github.com/andresatierf/urban-legends-v2/issues/15) | Notification catalogue and payload shapes                                                                |
| [T16](https://github.com/andresatierf/urban-legends-v2/issues/16) | Delivery channels and device tokens                                                                      |
| [T17](https://github.com/andresatierf/urban-legends-v2/issues/17) | Notification preferences                                                                                 |
| [T18](https://github.com/andresatierf/urban-legends-v2/issues/18) | Competition config history                                                                               |
| [T19](https://github.com/andresatierf/urban-legends-v2/issues/19) | Role grant and revoke history                                                                            |
| [T20](https://github.com/andresatierf/urban-legends-v2/issues/20) | Amend the v2 spec with identity, notifications and history                                               |
| [T21](https://github.com/andresatierf/urban-legends-v2/issues/21) | User deletion cascade                                                                                    |
| [T2](https://github.com/andresatierf/urban-legends-v2/issues/2)   | Entry and Evidence model                                                                                 |
| [T3](https://github.com/andresatierf/urban-legends-v2/issues/3)   | Mission completion model                                                                                 |
| [T4](https://github.com/andresatierf/urban-legends-v2/issues/4)   | Roles and authorization storage                                                                          |
| [T5](https://github.com/andresatierf/urban-legends-v2/issues/5)   | Team, membership and JoinRequest rules carry-over                                                        |
| [T6](https://github.com/andresatierf/urban-legends-v2/issues/6)   | Research: Convex patterns for ledger sums and standings                                                  |
| [T7](https://github.com/andresatierf/urban-legends-v2/issues/7)   | Caps and rate-limit shape                                                                                |
| [T8](https://github.com/andresatierf/urban-legends-v2/issues/8)   | Points ledger row design and reversal                                                                    |
| [T9](https://github.com/andresatierf/urban-legends-v2/issues/9)   | Format configuration shape and presets                                                                   |
| [T10](https://github.com/andresatierf/urban-legends-v2/issues/10) | Assemble the v2 storage schema document and CONTEXT.md                                                   |

## Conventions

These apply to every table unless a table says otherwise.

- **Instants are `v.number()`** (ms since epoch). Day and week bucketing converts at the edge using the Competition's IANA `config.timezone`; Temporal is the implementation vehicle. Convex's `_creationTime` is the "created at" instant; **no table stores `createdAt`**. [T2, T10]
- **Audit fields**: `createdBy: v.id("users")` and `updatedAt: v.number()` on every mutable row. Append-only rows (`ledger`, `competitionConfigVersions`) omit `updatedAt`. Two tables omit `createdBy` because their only writer is the User the row is about, or the Clerk webhook: `users` and `notificationPreferences`; `notifications` carries `actorId` instead. Each exception is noted on its table. [T2, T8, T10, T14, T15, T17]
- **Soft delete**: where a table has a state machine, deletion is a `status` literal plus `deletedAt`/`deletedBy` for audit; where it has none, `deletedAt`/`deletedBy` alone. [T2, T5, T10]
- **Ended stints are not deletions**: a `teamMembers` row ends with `leftAt`, a role row with `revokedAt`/`revokedBy`. "Deleted" keeps meaning "gone from the product"; a stint that ended is a historical fact still in it. [T5, T19]
- **Absent actor = system**: `deletedBy`, `respondedBy`, `revokedBy`, `reviewedBy` and `actorId` absent mean the write was system-initiated (auto review, registration close, the User deletion cascade). There is no system User row. [T5, T9, T14, T19, T21]
- **Denormalised `competitionId`** on every Competition-scoped row, so per-Competition indexes and invariant checks are single lookups. [T5, T7, T10]
- **Discriminated unions with a `kind` field** wherever a shape varies (`groupRule`, `caps[]`, ledger `source`, evidence `owner`). No optional feature flags; an inapplicable section is an empty list, never an absent field. [T9, T10]
- **Literal unions instead of lookup tables** for roles and statuses; display names live in code. [T4]
- **Cross-field invariants** (`min ≤ max`, unique tier keys, one live award-set per source) are enforced in lifecycle modules, not validators. [T9]
- **Reconciled naming**: the ledger amount field is `amount` and its origin is `source` (T8 supersedes the `points`/`kind`/`sourceRef` sketch in T6). [T10]
- **Nothing stores a point total.** Standings derive from `ledger`; see [Aggregates](#aggregates). [map principle, T6, T8]

Column legend: **S** stored, **D** derived (never stored; computed from other rows). "Derived" entries are listed per table so nobody adds them back.

---

## `users`

One row per Clerk identity, keyed on the Clerk user id. Clerk fields are mirrored read-only; the app owns only `timezone` and `locale`. Deletion is a soft delete that keeps every reference ([ADR-0006](adr/0006-soft-delete-users-on-clerk-deletion.md)). [T13, T14, T21]

| Field                   | Type           | S/D | Owner            | Notes                                                                                                                                                                                                                                                               |
| ----------------------- | -------------- | --- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clerkUserId`           | `string`       | S   | Clerk            | `sub` / `identity.subject` / webhook `data.id`, identical across web and Expo. Never changes, survives deletion. Renamed from v1 `externalId`: Clerk's `external_id` means the reverse mapping. [T13]                                                               |
| `email`                 | `string?`      | S   | Clerk, read-only | Primary address. Optional: Clerk allows phone/OAuth-only users, and the phased scrub blanks it.                                                                                                                                                                     |
| `firstName`, `lastName` | `string?`      | S   | Clerk, read-only | Stored as Clerk sends them. Display name is composed in code (`first last` trimmed, then the email local part, then a placeholder); no stored `name`.                                                                                                               |
| `imageUrl`              | `string?`      | S   | Clerk, read-only |                                                                                                                                                                                                                                                                     |
| `timezone`              | `string?`      | S   | User             | IANA zone, display only; absent = device value. Written only by `users.updateProfile`; validated against the domain's canonical `TIMEZONES` list and cleared by `updateProfile({ timezone: null })`. Cap bucketing uses `competitions.config.timezone`, never this. |
| `locale`                | `string?`      | S   | User             | `en` \| `pt` ([ADR-0009](adr/0009-paraglide-i18n-and-locale-contract.md)); absent = device value. Written only by `users.updateProfile`. Notification text renders in it.                                                                                           |
| `clerkUpdatedAt`        | `number`       | S   | Clerk            | Mirror of `data.updated_at`. Out-of-order guard: a `user.*` event carrying an older value is ignored. `0` on a tombstone.                                                                                                                                           |
| `updatedAt`             | `number`       | S   | app              |                                                                                                                                                                                                                                                                     |
| `deletedAt`             | `number?`      | S   | app              | Set on `user.deleted`. Never unset, even by a late `user.updated`.                                                                                                                                                                                                  |
| `deletedBy`             | `id("users")?` | S   | app              | Absent = deleted via Clerk (today the only path). Exists so an Admin-initiated path has a home.                                                                                                                                                                     |

**Convention exceptions**: no `createdBy` (rows are created by the webhook or by the person themselves) and no `status` literal (`deletedAt` alone; there is no other state machine).

Not mirrored: `username`, `banned`/`locked`, `lastSignInAt`, `external_id`. No 2025/2026 flow reads them; a banned Clerk user gets no session anyway.

Indexes: `by_clerk_user_id [clerkUserId]` (unique). v1's `by_email` is dropped: no v2 flow finds a User by address; people search for invites is a read-model concern.

### Sync

- The Clerk webhook (`POST /clerk-webhook` in `http.ts`, checked by `verifyWebhook` over the raw body; `user.created`/`user.updated` → `users.upsertFromClerk`, `user.deleted` → `users.deleteFromClerk`) is the writer of record. A failed verification is a 400; every verified event, including an ignored type, is a 200. There is no `svix-id` dedupe table: the keyed upsert and the `deletedAt` transition guard already make a retry idempotent. [T13]
- The lazy upsert (`users.ensureCurrent`) is the same idempotent upsert fed from `identity`: `subject`, `email`, `givenName`, `familyName`, `pictureUrl`. It exists because webhook delivery is eventually consistent and unordered. It always passes `clerkUpdatedAt: 0` and never reads the JWT's `updated_at`, which is in seconds where the webhook's is in milliseconds, so a lazy write can create a row or fill one still at `0` but never overwrites a webhook write. [T13]
- Both key on `clerkUserId`. Both return a row with `deletedAt` set untouched, and they check this before comparing timestamps, because a tombstone's `clerkUpdatedAt` is `0`. Both skip when the stored `clerkUpdatedAt` is strictly newer; an equal value is applied. Neither touches `deletedAt`, `deletedBy`, `timezone` or `locale`. Only the User writes `timezone`/`locale`.
- Reads never insert. An identity with no row yet is _provisioning_: `viewer` reports it and returns no profile, and `requireUser` refuses it with `notProvisioned`. A row with `deletedAt` set is refused with `userDeleted`.
- `users.updateProfile` is the User's write: `requireUser` first, then a zone outside the domain's canonical `TIMEZONES` list, aliases such as `US/Eastern` or `Asia/Calcutta` included, is refused with `invalidTimezone` before anything is written. `locale` is checked by the arg validator, not a refusal. Only the fields passed are patched, with `updatedAt`: an absent arg leaves its field unchanged, `timezone: null` clears it, and an empty call writes nothing. The zone is stored exactly as given. Validation is a lookup in the list, never `Intl`: V8 (browsers, Node, the Convex runtime) reports some listed zones under CLDR legacy names (`Asia/Kolkata` as `Asia/Calcutta`, `Europe/Kyiv` as `Europe/Kiev`), so a client must not submit `resolvedOptions().timeZone` unmapped. Rows written before the list, holding an alias, stay readable; only new writes are checked.
- A Clerk-side re-signup is a new `clerkUserId` and a new row.

### Deletion and the phased scrub

`user.deleted` sets `deletedAt` and, in the first shipped handler, nothing else on the row. The decided scrub, implemented as a later change, blanks `email`, `firstName`, `lastName`, `imageUrl`, `timezone`, `locale` and keeps `clerkUserId`, `clerkUpdatedAt`, `deletedAt`, `deletedBy`. No email hash. The schema is identical either way (hence the optional fields); only handler behaviour differs. [T14]

A **Deleted User** renders as a fixed placeholder (a translated "Deleted user" label, no avatar) wherever a `userId`, `createdBy`, `reviewedBy` or `actorId` resolves to a row with `deletedAt` set. The domain's `displayName` returns the `{ deleted: true }` marker for such a row and the apps translate the label. The placeholder keys on `deletedAt`, not on whether data was blanked. `viewer` follows the same rule: a deleted session's `user` is exactly the `{ deleted: true }` marker, not `{ _id, displayName }`, and never a profile field, even while the row still holds them. Points stay attributed to the `_id`; Team totals never move.

### User deletion cascade

Runs **once**, on the `deletedAt` absent → set transition, inside the webhook mutation. It reuses the existing transitions with the actor absent (leave Team, roster removal, JoinRequest cancel, Team soft-delete, role revoke), adds no states and inserts no rows needing `createdBy`, except the ledger rows of an auto approval it triggers (credited to the Deleted User). [T21]

Shipped so far: `users.deleteFromClerk` takes the deletion instant once and calls `users.onUserDeleted`, which runs the Roles leg, then the Teams leg (`teams.leaveTeamsOnDeletion`), then the Entries leg, then the Notifications leg (`notifications.deleteNotificationData`). The instant is used for `deletedAt`, `updatedAt`, every revoked role's `revokedAt`/`updatedAt`, and every stint, Team and JoinRequest the Teams leg writes. The tombstone insert runs the same cascade, which does nothing for a User who never had a row. The Entries and Storage leg (`entries.leaveEntriesOnDeletion`) runs between the Teams and Notifications legs as an explicit awaited call. There is no handler registry. The Teams leg disbands a solo Captain's Team through `softDeleteTeam` in `convex/teams.ts`, passing no `deletedBy`. That is the same helper the manager's delete and a Captain's disband use: it ends the live stints, cancels the Team's pending JoinRequests and deletes the Team's open Entries, and it sends no Notification. The leg cancels the User's own pending JoinRequests only after the stints, so a solo Captain's own-Team rows keep `teamDeleted`. A Captain with other live members hands over and then leaves, so the successor is told both `captaincyTransferred` and `memberLeft`.

- **Idempotency**: a `user.deleted` for a row already carrying `deletedAt` (Svix retry, duplicate) is a no-op; a partially applied cascade cannot exist.
- **Tombstone**: `user.deleted` for a Clerk id with no row inserts `{ clerkUserId, clerkUpdatedAt: 0, deletedAt, updatedAt }` and nothing else, so a reordered `user.created` or a lazy upsert hits the tombstone and stops instead of creating a live User for a dead identity.
- **Competition status**: roster, Entry and JoinRequest parts apply in `registration` and `active` and are skipped in `ended` Competitions (history is frozen; the placeholder covers rendering). Role revocation runs in every status.
- **TeamMember**: the live `teamMembers` row gets `leftAt` = deletion instant; `memberLeft` fires to the Captain with `actorId` absent. A Captain with other live members hands captaincy to the longest-tenured live member (earliest `joinedAt`, tie on `_creationTime`), firing `captaincyTransferred` with `actorId` absent. A solo Captain's Team is soft-deleted, `deletedBy` absent.
- **JoinRequests**: every `pending` row with `userId` = the Deleted User, either direction, is cancelled with `resolutionReason: "userDeleted"`, `respondedBy` absent, silent. Pending invites they sent as Captain to other people are kept as the Team's intent.
- **Open Entries** (`entries.leaveEntriesOnDeletion`, after the Teams leg and before Notifications): the Teams leg has already ended their stints, so the leg keys off their Participations (`by_user`). In `registration` and `active` Competitions, every `incomplete`/`pending` Entry they created becomes `status: deleted`, `deletedBy` absent, even when others are on it, with every Participation's `evidence` rows and `_storage` objects deleted. On the others their _unfulfilled_ Participation is dropped via the roster-removal path: the `participations` row, its `evidence` rows and their `_storage` objects are deleted. If they were the last unfulfilled member the Entry moves to `pending`, and under `review.entries: auto` on to `approved` with `reviewedBy` absent; with no actor, the ledger rows' `createdBy` is the Deleted User. Fulfilled and approved Participations and their Evidence are untouched. The leg sends no Notification (an auto approval sends `entryApproved` as usual). `pending` MissionClaims they initiated are kept (a Team act with no roster).
- **Storage**: their `pendingUploads` rows and objects are deleted, in every Competition status. Evidence on their approved Participations and on MissionClaims is kept; its fate is decided with the phased scrub.
- **Roles**: every live `competitionRoles` and `systemRoles` row gets `revokedAt` = deletion instant, `revokedBy` absent, in every Competition status. No last-manager guard. `roleRevoked` has only the Deleted User as recipient, who is skipped, so nothing fires.
- **Notifications and push**: the same mutation calls the push component's `deleteNotificationsForUser`, then its `removeToken` (in that order, see §Push delivery), and deletes the `notificationPreferences` row. Their `notifications` rows stay (retention is not yet specified). No special-cased notifications: reused transitions emit what they emit with `actorId` absent.

Derived: display name, Player status (from `teamMembers`), any standings, Deleted User (from `deletedAt`).

---

## `competitions`

One row per Competition: instance fields plus one embedded `config`. [T9, T5]

| Field                                         | Type                                               | S/D | Notes                                                                                                                                   |
| --------------------------------------------- | -------------------------------------------------- | --- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                                        | `string`                                           | S   |                                                                                                                                         |
| `description`                                 | `string`                                           | S   |                                                                                                                                         |
| `status`                                      | `"draft" \| "registration" \| "active" \| "ended"` | S   | Organizer-set lifecycle; the gate for registration acts. [T5]                                                                           |
| `startsAt`, `endsAt`                          | `number`                                           | S   | Scoring window; bounds `entries.occurredAt`                                                                                             |
| `registrationOpensAt`, `registrationClosesAt` | `number`                                           | S   | Published dates; `status` is the gate, dates are information. [T5]                                                                      |
| `presetKey`                                   | `string?`                                          | S   | Provenance and display only; nothing reads it for behaviour. Absent when the Competition started Blank from `BLANK_CONFIGURATION`. [T9] |
| `config`                                      | object, below                                      | S   | Copied from a preset or authored; owned by the row. The live copy; every past value is a `competitionConfigVersions` row. [T9, T18]     |
| `configVersion`                               | `number`                                           | S   | Current version number; equals the highest `competitionConfigVersions.version` for this Competition. [T18]                              |
| `createdBy`, `updatedAt`                      | audit                                              | S   |                                                                                                                                         |

Dropped from v1: `winnerId` (a stored standing), `completedAt` (replaced by `status: ended`), `teamMinSize`/`teamMaxSize`/`maxActivitiesPerDay`/`scoringConfig` (folded into `config`). [T9]

### `config` validator

```
config: {
  timezone: string                                  // IANA, e.g. "Europe/Lisbon"
  scoring: {
    tiers: Array<{ key: string, label: string,
                   points: { individual: number, group: number } }>   // ordered, keys unique, points non-zero integers
    groupRule: { kind: "ratio", min: number }        // fraction of team size, 0 < min ≤ 1
              | { kind: "count", min: number }       // head count, integer min ≥ 1 and min ≤ teamSize.max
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

**Presets** are a TypeScript constant `PRESETS: Record<presetKey, { label, description, config }>` in `@urban-legends/domain`, typed against the same shape as the validator, keyed `"2025"` and `"2026"`. Creating a Competition copies `config` onto the row. No `presets` table. [T9]

Indexes: `by_status [status]`, `by_name [name]`.

Invariants:

- `registrationOpensAt < registrationClosesAt`; `startsAt < endsAt`. Registration may overlap the scoring window. [T5]
- Tier keys unique and non-empty; `min ≤ max` on `evidencePerParticipation` and `teamSize`; a `ratio` `groupRule.min` in range, a `count` one an integer `min ≥ 1` and `min ≤ teamSize.max`; every `caps[].max ≥ 1`. `configurationIssues` in `@urban-legends/domain` is the one check for all of these. [T9]
- A tier `key` referenced by any non-deleted Entry cannot be removed; its label and points may change. [T9]
- `config` is editable at every `status` except `ended`, the `timezone` only while `draft`; edits never rescore (ledger rows hold amounts at approval). [T9]
- Every `config` write also appends a `competitionConfigVersions` row in the same mutation and bumps `configVersion`; creation writes version 1. A save whose config deep-equals the current one writes nothing. The edit mutation takes the `expectedVersion` the client loaded and refuses when it differs from `configVersion`. Revert to version N is an ordinary edit that submits N's config as a new version. [T18]
- `registration → active` cancels every pending JoinRequest in the Competition with `resolutionReason: "registrationClosed"` in the same mutation. [T5]
- `teamSize.max` is enforced; `teamSize.min` is reported only. [T5]

Derived: standings, winner, whether registration is open (from `status`), day/week buckets, config history (from `competitionConfigVersions`).

Authority: create requires Organizer or Admin (creator becomes Competition manager); edit `config`, change `status` require Competition manager. [T4]

`competitions.create` starts from `{ preset: "2025" | "2026" }` or `{ blank: true }`. Authority is checked first, then the two date orders (a `NaN` date is refused too) with `invalidDates`. The name is trimmed. A name that trims to empty throws a plain error, not a Refusal, because clients check it before sending. A name equal to any existing Competition's, in any status, ignoring case and surrounding spaces, is refused with `nameTaken`; inner whitespace is not normalised. A Preset start copies `PRESETS[key].config` and sets `presetKey`. A Blank start writes `BLANK_CONFIGURATION` in the creator's `timezone`, or in `DEFAULT_TIMEZONE` (`Europe/Lisbon`) when the creator has none or holds a legacy alias. The mutation writes the `draft` row at `configVersion: 1`, its version-1 `competitionConfigVersions` row and the creator's `competition_manager` row together, returns the id, and sends no Notification. It does not run `configurationIssues`: the domain tests prove both Presets and the Blank Configuration valid.

Every write to a Competition's setup (`updateDetails`, the three transitions and `updateConfiguration`) checks `manageCompetition` first, then refuses `competitionEnded` on an `ended` Competition, before any other check. Competition role grants skip that freeze. `competitions.updateDetails` replaces the name, description and four dates together, with `create`'s rules and order: `invalidDates`, then the blank-name error, then `nameTaken`, where the Competition's own name does not count as taken, so a case or spacing change saves.

The lifecycle moves one step at a time and never backwards: `openRegistration`, `start` and `end` each take `{ competitionId, from }`. `from` is the status the caller saw. It must equal the stored `status`, and the mutation's target must be `nextLifecycleStep(from)` from `@urban-legends/domain`, or the call is refused with `invalidTransition`. So a stale screen cannot move a Competition twice, and no step is skipped. `start` and `end` have side effects. In the same mutation `start` cancels every pending JoinRequest as a system resolution (`respondedAt` and `respondedBy` stay absent), silently, and notifies `competitionStarted` to every live TeamMember of every live Team, apart from the actor. `end` sends each live Team's live roster, apart from the actor, `competitionEnded { teamId, rank, teamTotal }`, ranked with the totals and `rankStandings` that `standings.forCompetition` uses, and stores nothing else. `openRegistration` sends nothing. No transition checks dates, team sizes or pending reviews.

`competitions.lifecycleWarnings` (a query, `manageCompetition`, readable at any status) returns what a manager may want to settle first, as advice only: `teamsBelowMinimum` (`{ teamId, name, memberCount }` for each live Team whose live roster is under `config.teamSize.min`), `pendingEntries` and `pendingMissionClaims` (counts). `teamMembers` has no Competition index, so it and `start` read one roster per live Team.

`competitions.updateConfiguration` takes `{ competitionId, expectedVersion, config }`. After `manageCompetition`, `notFound` and `competitionEnded` it refuses, in order: `configurationConflict` with the stored `currentVersion` when `expectedVersion` differs from `configVersion`; `invalidConfiguration` with every `configurationIssues` result; `timezoneLocked` when the timezone changes on a Competition that is not a `draft`; and `tierInUse`, bare, when a Tier key the new config drops is still the `tier` of an `incomplete`, `pending`, `approved` or `rejected` Entry (a `deleted` Entry does not hold its Tier). A kept key may change its label and points. Only then does a config that deep-equals the stored one, key order aside and Tier order included, return without writing, so a stale unchanged save still conflicts. Otherwise the mutation patches `config`, `configVersion` and `updatedAt` and appends the `competitionConfigVersions` row at `max + 1` with `createdBy` the caller, and sends no Notification. It returns the `configVersion` the Competition holds afterwards: the new version after a write, the unchanged one on a no-op, so a client can use it as its next `expectedVersion`. Restoring an earlier version is the client resubmitting its snapshot. `configVersions.list` (every version, newest first, as `{ version, author, createdAt }`) and `configVersions.get` (one version with its `config`, or `notFound`) need `manageCompetition` at any status, an `ended` Competition included, and project the author as the `UserIdentity` shape, `{ displayName, imageUrl? }` or a Deleted User as `{ deleted: true }`.

---

## `competitionConfigVersions`

Append-only, full-snapshot history of a Competition's `config`. `competitions.config` stays the live copy; this table holds every Configuration the Competition ever had, so every ledger `basis.configVersion` resolves. [T18]

| Field           | Type                 | S/D | Notes                                                                                              |
| --------------- | -------------------- | --- | -------------------------------------------------------------------------------------------------- |
| `competitionId` | `id("competitions")` | S   |                                                                                                    |
| `version`       | `number`             | S   | Per-Competition integer sequence, 1-based; `max + 1` is safe under Convex's serialisable mutations |
| `config`        | config validator     | S   | Full snapshot of the whole `config` object, same validator as `competitions.config`                |
| `createdBy`     | `id("users")`        | S   | The Competition manager (or creator) whose write produced it                                       |

No `updatedAt`, no soft delete: rows never change; `_creationTime` is "when". No change-summary field.

Index: `by_competition_and_version [competitionId, version]`.

Invariants:

- Version 1 is written in the Competition's creation mutation (the preset copy or the authored config).
- `competitions.config` deep-equals the row `(competitionId, configVersion)`, and `configVersion` is the highest `version` for that Competition.
- Scope is `config` only. Instance fields (`name`, `description`, `status`, the four dates) are not versioned.
- History is linear: no branching, no first-class revert.
- Writers: Competition creation and the `config` edit mutation. Nothing else inserts.

Rejected: reading the latest row instead of `competitions.config` (one more read on every Entry, Cap check and JoinRequest accept); a `currentConfigVersionId` pointer (two-hop read); versioning dates (hypothetical need). [T18]

---

## `systemRoles`

Platform-wide grants, one row per stint like `teamMembers`. [T4, T19]

| Field                    | Type                      | S/D | Notes                                                                                                                                           |
| ------------------------ | ------------------------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `userId`                 | `id("users")`             | S   |                                                                                                                                                 |
| `role`                   | `"admin" \| "organizer"`  | S   |                                                                                                                                                 |
| `revokedAt`, `revokedBy` | `number?`, `id("users")?` | S   | Per-table exception to `deletedAt`/`deletedBy`: a revoked grant is history, not a deletion. `revokedBy` absent = system (User deletion cascade) |
| `createdBy`, `updatedAt` | audit                     | S   |                                                                                                                                                 |

Indexes: `by_user [userId]`, `by_role [role]`. Callers filter `revokedAt` absent for the live grant; a User holds a handful of rows over the platform's life, so no index change.

Invariants: at most one row with `revokedAt` absent per (`userId`, `role`). Re-grant is a new row; revocation is never a hard delete; rows mutate only when revoked. Only Admin grants and revokes, through `systemRoles.grant` and `systemRoles.revoke`; granting a live role or revoking an absent one writes nothing. An Admin revoking their own `admin` row is refused `forbidden`, but nothing else guards the last Admin: one Admin may revoke any other. The first Admin is written by `internal.systemRoles.bootstrapAdmin`, run by hand, with `createdBy` = that User, and it refuses `forbidden` once a live Admin exists. `dev` no longer exists. v1 hard-deleted on revoke, so "who held what when" was unrecoverable. [T19]

---

## `competitionRoles`

Competition-scoped grants, one row per stint like `teamMembers`. [T4, T19]

| Field                    | Type                                  | S/D | Notes                                                                                                                                |
| ------------------------ | ------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `userId`                 | `id("users")`                         | S   |                                                                                                                                      |
| `competitionId`          | `id("competitions")`                  | S   |                                                                                                                                      |
| `role`                   | `"competition_manager" \| "reviewer"` | S   | Never patched; a role change is a new row                                                                                            |
| `revokedAt`, `revokedBy` | `number?`, `id("users")?`             | S   | Per-table exception to `deletedAt`/`deletedBy`, as `leftAt` is on `teamMembers`. `revokedBy` absent = system (User deletion cascade) |
| `createdBy`, `updatedAt` | audit                                 | S   |                                                                                                                                      |

Indexes: `by_competition_and_user [competitionId, userId]`, `by_user [userId]`, `by_competition_and_role [competitionId, role]`. Callers filter `revokedAt` absent for the live grant, as `teamMembers.by_team` callers filter `leftAt`.

Invariants:

- At most one row with `revokedAt` absent per (User, Competition), holding the User's current role. Promotion, demotion and re-grant revoke the live row and insert a new one; rows mutate only when revoked.
- Creating a Competition inserts a `competition_manager` row for the creator, `createdBy` = the creator.
- A Competition manager grants and revokes both roles within their Competition; Admin grants anything; nobody else grants. Allowed in any Competition `status`: an ended Competition may still need a manager handed over.
- No last-manager guard: a manager may revoke or demote themselves and leave zero live managers; Admin is the backstop.
- A role holder may also be a Player in the same Competition. Authority (not storage) forbids reviewing their own Team's Entries or MissionClaims; Admin exempt.

Authority reads roles as live rows (`revokedAt` absent). "Who could review on day X" is answered by rows with `_creationTime ≤ X` and `revokedAt` absent or `> X`, the same derivation `teamMembers` uses for team size at an instant. Nothing stores a role history separately. [T19]

Derived: Captain (from `teamMembers.role`), Player (from `teamMembers`), role history (from the rows themselves).

---

## `teams`

Per-Competition Team. [T5]

| Field                    | Type                      | S/D | Notes                                                                                                    |
| ------------------------ | ------------------------- | --- | -------------------------------------------------------------------------------------------------------- |
| `competitionId`          | `id("competitions")`      | S   |                                                                                                          |
| `name`                   | `string`                  | S   | Trimmed, 1–`TEAM_NAME_MAX` (40) characters; unique case-insensitively among the Competition's live Teams |
| `joinPolicy`             | `"open" \| "closed"`      | S   | ADR-0003 semantics (v1); default `open`; gates user-initiated JoinRequests only                          |
| `deletedAt`, `deletedBy` | `number?`, `id("users")?` | S   | Soft delete                                                                                              |
| `createdBy`, `updatedAt` | audit                     | S   |                                                                                                          |

Dropped from v1: `points`, `lastActivityAt`, `recentActivity` (ledger principle), `maxMembers` (never needed). [T5]

Indexes: `by_competition [competitionId]`, `by_competition_and_name [competitionId, name]`.

Invariants:

- Exactly one Captain (a `teamMembers` row with `role: captain` and no `leftAt`) per non-deleted Team.
- Zero current members ⇒ soft-deleted. A solo Captain leaving disbands the Team.
- Creation only while the Competition is in `registration` (user path), else `registrationClosed`; a creator who already has a live `teamMembers` row in the Competition is refused `alreadyOnTeam`. The creator becomes Captain.
- The name is stored trimmed and must be 1–`TEAM_NAME_MAX` characters, else `invalidName`. It is unique among the Competition's live Teams ignoring case and surrounding spaces, else `nameTaken`; a soft-deleted Team's name is free. Internal whitespace is not normalised. Enforced in `convex/teams.ts`.
- Creating a Team cancels the creator's other `pending` JoinRequests in the Competition, both requests and invites, with `resolutionReason: "acceptedElsewhere"`, `respondedBy` absent, silently, in the same mutation.
- Competition managers may soft-delete any Team. Deletion never touches the Team's ledger rows.
- Team soft-delete, whether by a Competition manager, by disbanding or by the User deletion cascade, sets `leftAt` = the deletion instant on every live `teamMembers` stint of the Team, in the same mutation.
- Edit Team and soft-delete are allowed in `registration` and `active`, and refused `competitionEnded` once the Competition is `ended`.
- Team soft-delete, whether by a Competition manager or by disbanding, cancels every `pending` JoinRequest of that Team with `resolutionReason: "teamDeleted"`, `respondedBy` absent, silently, in the same mutation. [T21]
- A Team soft-deleted by the User deletion cascade (solo Captain deleted) has `deletedBy` absent. [T21]

Derived: member count, points, rank, recent activity.

Authority: `captainTeam` (Team-scoped, so `can` and `require` take `{ teamId }`) holds for that Team's live Captain and for an Admin only. A member, the Captain of another Team and a Competition manager are refused `forbidden`.

`teams.create` takes `{ competitionId, name, joinPolicy }` and refuses, in order: `unauthenticated` or `userDeleted`; `notFound` for a missing Competition, or a `draft` the caller lacks `viewDraft` on; `registrationClosed`; `alreadyOnTeam`; `invalidName`; `nameTaken`. A caller whose earlier stint in the Competition has `leftAt` set may create. It writes the Team and the creator's `captain` stint together, runs the `acceptedElsewhere` cascade, returns the id, and sends no Notification.

The roster mutations each return null. The Captain acts (`teams.update`, `teams.removeMember`, `teams.transferCaptaincy`) first refuse `unauthenticated` or `userDeleted`, then `notFound` for a missing Team or a `draft` the caller lacks `viewDraft` on, then `forbidden` without `captainTeam`, then `competitionEnded`, then `notFound` for a soft-deleted Team (only an Admin gets that far).

- `teams.update` takes `{ teamId, name, joinPolicy }`, then refuses `invalidName` and `nameTaken` as `teams.create` does; the Team's own name is not taken, so a case-only change saves. It replaces `name` and `joinPolicy` and sends no Notification.
- `teams.leave` takes `{ teamId }` and refuses, in order: `unauthenticated` or `userDeleted`; `notFound` for a missing Team or a caller with no live stint on it; `competitionEnded`; `captainMustTransfer` for a Captain with another live member. A member's stint gets `leftAt` and `memberLeft { teamId, userId }` goes to the Captain. A solo Captain disbands the Team: it is soft-deleted with `deletedBy` = them, silently.
- `teams.removeMember` takes `{ teamId, userId }`, then refuses `notFound` for a target with no live stint on the Team and `forbidden` for the Captain. The target's stint gets `leftAt` and `memberRemoved { teamId }` goes to them.
- `teams.transferCaptaincy` takes `{ teamId, userId }`, then refuses `notFound` unless the target holds a live `member` stint, which also refuses the Captain naming themselves. Every live `captain` stint becomes `member` and the target's becomes `captain` in one mutation, so an Admin's transfer leaves exactly one Captain. `captaincyTransferred { teamId }` goes to the new Captain.
- `teams.softDelete` takes `{ teamId }` and refuses, in order: `unauthenticated` or `userDeleted`; `notFound` for a missing Team or a `draft` the caller lacks `viewDraft` on; `forbidden` without `manageCompetition`; `competitionEnded`. An already-deleted Team writes nothing. Otherwise `teamDeleted { teamId }` goes to every live member but the actor, and then the Team is soft-deleted with `deletedBy` = the actor.

The Team reads refuse `notFound` rather than returning null, unlike `competitions.get`. Both treat a missing Competition, or a `draft` without `viewDraft`, as `notFound`, and both work signed out. `teams.listForViewer` returns `{ teams }`: the live Teams by name ignoring case, then creation order, each as `{ teamId, name, joinPolicy, memberCount, max, captain }`, where `memberCount` counts live stints, `max` is `config.teamSize.max` and `captain` is the `UserIdentity` shape. A signed-in viewer also gets a `relation` on every row, in this precedence: `member` (their own Team); `invited` (`joinRequestId`, `expiresAt`, `message?`) for a pending invite; `requested` (`joinRequestId`, `expiresAt`) for a pending request; `rejected` for a request the Team rejected; otherwise `none`, which covers a declined invite and any cancelled or expired row. With `manageCompetition` the result also has `deleted: [{ teamId, name, joinPolicy, deletedAt }]` in the same order. `teams.get` returns `{ teamId, competitionId, name, joinPolicy, memberCount, teamSize, roster, deletedAt? }`. `roster` holds live stints only, as `{ userId, user, role, joinedAt }`, Captain first and then by `joinedAt`. A soft-deleted Team is `notFound` without `manageCompetition`, a former member included.

JoinRequests live in `convex/joinRequests.ts`; every refusal list below runs in order, and none of them writes a row. `joinRequests.request` takes `{ teamId, message? }` and refuses `unauthenticated` or `userDeleted`; `notFound` for a missing or soft-deleted Team, or a `draft` the caller lacks `viewDraft` on; `registrationClosed`; `alreadyOnTeam`; `teamClosed`; `requestRejected`; `requestPending`; `teamFull`; `invalidMessage`. `joinRequests.invite` takes `{ teamId, userId, message? }` and refuses: `captainTeam`'s refusals (`forbidden` for anyone but the live Captain or an Admin); `notFound` for a soft-deleted Team; `registrationClosed`; `notFound` for a missing User, `userDeleted` for a Deleted User; `alreadyOnTeam`; `requestPending`; `teamFull`; `invalidMessage`. Neither `joinPolicy` nor a rejected request blocks an invite. Both insert a `pending` row with `expiresAt` = now + `JOIN_REQUEST_TTL_MS` and `createdBy` the caller, schedule its expiry, and return its id. A request sends `joinRequestReceived` to the live Captain, and an invite sends `inviteReceived` to the invitee. `joinRequests.accept` and `joinRequests.reject` take `{ joinRequestId }`. They refuse `notFound` for a missing row, then check who may act: the side that did not send the row. A request is answered under `captainTeam` on its Team. An invite is answered by the invited User alone, and anyone else, an Admin included, is `forbidden`. They then refuse `requestResolved` unless the row is `pending`. `accept` continues with `registrationClosed`, `requestExpired`, `alreadyOnTeam` and `teamFull`. It then sets the row `accepted` (`respondedAt`, `respondedBy` = the caller), inserts a `member` stint (`joinedAt` = now, `createdBy` = the caller) and runs the `acceptedElsewhere` cascade on the User's other rows. It sends `joinRequestAccepted` to the requester, or `inviteAccepted` to the live Captain, and then `memberJoined` to the live roster minus the joiner and the caller, so on an invite the Captain gets both. `reject` sets the row `rejected`. A rejected request sends `joinRequestRejected` to the requester; a declined invite is silent. `joinRequests.cancel` takes `{ joinRequestId }` and is acted on by the side that sent the row. A request can be cancelled only by its requester. An invite is cancelled under `captainTeam`, so a later Captain may withdraw an earlier Captain's invite. It refuses `notFound`, then `forbidden`, then `requestResolved`. It sets the row `cancelled` with `respondedBy` = the caller and no `resolutionReason`, and it is silent. Expiry, cancellation and the cascades send nothing.

`teams.requests` takes `{ teamId }` under `captainTeam` and is `notFound` for a soft-deleted Team. It returns `{ requests, invites }`: the Team's `pending` rows split by `initiator`, in creation order, each as `{ joinRequestId, userId, user, message?, expiresAt, createdBy }` with `user` the `UserIdentity` shape. `teams.searchInvitees` takes `{ teamId, query }` under `captainTeam` and returns up to 20 `{ userId, displayName }`, never an email. It lists Users who are not deleted, have no live stint in the Team's Competition, and match the trimmed query case-insensitively: as a substring of their display name, or as their whole email. A partial email matches nothing, and a blank query returns `[]`.

---

## `teamMembers`

Membership history, one row per stint. [T5, T4]

| Field                    | Type                    | S/D | Notes                                                  |
| ------------------------ | ----------------------- | --- | ------------------------------------------------------ |
| `teamId`                 | `id("teams")`           | S   |                                                        |
| `userId`                 | `id("users")`           | S   |                                                        |
| `competitionId`          | `id("competitions")`    | S   | Denormalised for the one-Team-per-Competition check    |
| `role`                   | `"captain" \| "member"` | S   | Captain is derived from this, never a role row         |
| `joinedAt`               | `number`                | S   |                                                        |
| `leftAt`                 | `number?`               | S   | Set on leave, removal or Team soft-delete; row is kept |
| `createdBy`, `updatedAt` | audit                   | S   |                                                        |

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

| Field                        | Type                                                                             | S/D | Notes                                                                                                              |
| ---------------------------- | -------------------------------------------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------ |
| `teamId`                     | `id("teams")`                                                                    | S   |                                                                                                                    |
| `userId`                     | `id("users")`                                                                    | S   | The prospective member                                                                                             |
| `competitionId`              | `id("competitions")`                                                             | S   | Denormalised for cascade and registration-close bulk cancel                                                        |
| `initiator`                  | `"user" \| "team"`                                                               | S   |                                                                                                                    |
| `status`                     | `"pending" \| "accepted" \| "rejected" \| "cancelled" \| "expired"`              | S   |                                                                                                                    |
| `message`                    | `string?`                                                                        | S   |                                                                                                                    |
| `expiresAt`                  | `number`                                                                         | S   | Creation + 7 days; the 7 days is a code constant                                                                   |
| `respondedAt`, `respondedBy` | `number?`, `id("users")?`                                                        | S   | Absent on system-initiated resolutions, except that an expiry sets `respondedAt` (and leaves `respondedBy` absent) |
| `resolutionReason`           | `"registrationClosed" \| "acceptedElsewhere" \| "teamDeleted" \| "userDeleted"?` | S   | Present only on system-initiated cancellations [T5, T10, T21]                                                      |
| `createdBy`, `updatedAt`     | audit                                                                            | S   |                                                                                                                    |

Indexes: `by_team [teamId]`, `by_user [userId]`, `by_team_and_user_and_status [teamId, userId, status]`, `by_user_and_status [userId, status]`, `by_competition_and_status [competitionId, status]`, `by_createdBy_and_status [createdBy, status]`.

Invariants (the five v1 rules plus registration gating):

1. A `rejected` row blocks further `initiator: user` requests for the same (User, Team); `initiator: team` invites are not blocked.
2. A `pending` row expires at `expiresAt` through `internal.joinRequests.expire`, which its creation schedules: it patches the row `expired` with `respondedAt` set and `respondedBy` absent, and leaves a row in any other status alone. Reads trust `status` and never compute expiry. `accept` refuses `requestExpired` from `expiresAt` on, even before the scheduled expiry has run.
3. Accept refuses if the Team would exceed `config.teamSize.max`.
4. Accept refuses if the User already has a live `teamMembers` row in the Competition.
5. Accept cancels every other `pending` row for that User in the Competition with `resolutionReason: "acceptedElsewhere"`. Creating a Team triggers the same cascade for its creator.
6. Create (either direction) and accept only while the Competition is in `registration` on the user path; `registration → active` cancels all `pending` rows with `resolutionReason: "registrationClosed"`.
   Creation in either direction also refuses `alreadyOnTeam` (the prospective member has a live stint in the Competition), `requestPending` (a `pending` row for the same (User, Team), either direction), `teamFull` (the live roster is at `config.teamSize.max`) and `invalidMessage` (the trimmed message is longer than `JOIN_MESSAGE_MAX`, 280; a blank one is stored absent). A request also refuses `teamClosed` (invariant 7) and `requestRejected` (invariant 1).
7. `joinPolicy: closed` refuses `initiator: user` creation only.
8. Team soft-delete cancels all `pending` rows of the Team with `resolutionReason: "teamDeleted"`; User deletion cancels all `pending` rows where `userId` is the Deleted User, either direction, with `resolutionReason: "userDeleted"`. Both silent, `respondedBy` absent. Pending invites a Deleted User sent as Captain (`createdBy` = them, `userId` = someone else) are kept. [T21]

---

## `entries`

Aggregate root of a scoring effort; ADR-0009 (v1) carried whole and renamed. [T2]

| Field                      | Type                                                                 | S/D | Notes                                                                                                                |
| -------------------------- | -------------------------------------------------------------------- | --- | -------------------------------------------------------------------------------------------------------------------- |
| `teamId`                   | `id("teams")`                                                        | S   |                                                                                                                      |
| `competitionId`            | `id("competitions")`                                                 | S   |                                                                                                                      |
| `tier`                     | `string`                                                             | S   | Must match a `config.scoring.tiers[].key` at write time                                                              |
| `occurredAt`               | `number`                                                             | S   | When the effort happened, chosen by the member; within the Competition window; editable while `incomplete`/`pending` |
| `description`              | `string?`                                                            | S   | Free text; the only label. No sport or time-of-day field                                                             |
| `status`                   | `"incomplete" \| "pending" \| "approved" \| "rejected" \| "deleted"` | S   |                                                                                                                      |
| `reviewableAt`             | `number?`                                                            | S   | When it last became `pending`; its review wait (`wait_ms`) is measured from it                                       |
| `reviewedAt`, `reviewedBy` | `number?`, `id("users")?`                                            | S   | `reviewedBy` absent when approved by `review.entries: auto` [T9]                                                     |
| `rejectionReason`          | `string?`                                                            | S   | Copied into ledger reversals' `reason`                                                                               |
| `deletedAt`, `deletedBy`   | `number?`, `id("users")?`                                            | S   | Audit for `status: deleted`                                                                                          |
| `createdBy`, `updatedAt`   | audit                                                                | S   | `createdBy` is the declaring member                                                                                  |

Dropped from v1 `activities`: `type`, `pointsEarned`, `participantCount`, `totalTeamMembers`, `participationRate`, `isTeamExercise`, `date`, `managedBy`. [T2]

Indexes: `by_team [teamId]`, `by_team_and_status [teamId, status]`, `by_competition_and_status [competitionId, status]` (reviewer queue on `pending`), `by_team_and_occurredAt [teamId, occurredAt]` (team caps), `by_competition_and_occurredAt [competitionId, occurredAt]`, `by_creator [createdBy]`.

State machine: `incomplete → pending` when the last Participation is fulfilled (or a roster removal leaves everyone fulfilled); `pending → incomplete` on a roster add, until the added members fulfil; `pending → approved | rejected`, `approved → rejected` (its Awards reversed) and `rejected → approved` (re-approval), by the review mutations only; `deleted` from `incomplete` or `pending`. With `review.entries: auto`, `incomplete → pending → approved` happens in one mutation. [T2, T9]

Invariants:

- The creator is always the first Participation, fulfilled by their own Evidence at creation, and can't be removed (`removeMember` refuses `forbidden`) or withdraw; their Entry is deleted instead when they leave the Team.
- Roster (the Entry's Participations) has 1..n members, all current TeamMembers at roster-edit time. A member who leaves or is removed keeps only their _fulfilled_ Participations: on every `incomplete`/`pending` Entry of the Team, an Entry they created becomes `deleted` (`deletedBy` the actor) and their unfulfilled Participation goes through roster removal, which can move the Entry to `pending` (and through auto approval, credited to the actor). `approved` and `rejected` Entries are untouched. One helper does this (`entries.departTeamEntries`), called by `teams.leave` and `teams.removeMember` after the stint ends. Silent.
- Soft-deleting a Team (`teams.softDeleteTeam`: the manager's delete, a solo Captain's disband, the User deletion cascade) marks every `incomplete`/`pending` Entry of the Team `deleted` and deletes every Participation's `evidence` rows and `_storage` objects; `deletedBy` is the actor, absent from the cascade. Silent.
- Roster and `occurredAt` editable by creator or Captain while `incomplete`/`pending`; frozen once `approved`.
- Approval requires every Participation fulfilled. Approved Entries are immutable; corrections go reject → fix → re-approve.
- Every Cap is re-checked at creation, roster add, `occurredAt` edit and re-approval (`rejected → approved`, judged as the Entry stands); refusal is whole and names the Cap and member. `rejected` and `deleted` never count. No role bypasses Caps. [T7]
- The same User may appear in several Entries on the same day; Caps decide how many.
- Approval writes ledger rows (one per fulfilled Participation) and nothing on the Entry. [T8]

Derived: group or individual (from `groupRule` over fulfilled Participations vs team size at approval, recorded in ledger `basis`), points, participant count, day and week buckets.

Authority: any current TeamMember creates; Reviewer or above reviews, except their own Team.

Refusal order: `entries.create` refuses Authority (`forbidden` without a live stint), then `notFound`, then `competitionEnded` on an `ended` Competition and `competitionNotActive` on any other status but `active`. Every write to an existing Entry (`fulfil`, `update`, `addMembers`, `removeMember`, `withdraw`, `remove`, `approve`, `reject`) first refuses `notFound` for an Entry the caller cannot read (`entries.get`'s rule: a deleted Entry, or an unapproved one to anyone off its Team without `review` on it), so an outsider learns nothing about an unapproved Entry, not even that it exists. Only then come Authority (`forbidden`), `notFound` for a soft-deleted Team, the two Competition-status refusals and `invalidTransition` for an Entry no longer in the status the write needs. `entries.get` serves `canEdit`, `canWithdraw`, `canFulfil`, `canApprove` and `canReject` on these same rules, so clients never restate them.

---

## `participations`

One per declared roster member. [T2]

| Field                     | Type            | S/D | Notes                                                                                               |
| ------------------------- | --------------- | --- | --------------------------------------------------------------------------------------------------- |
| `entryId`                 | `id("entries")` | S   |                                                                                                     |
| `userId`                  | `id("users")`   | S   |                                                                                                     |
| `teamId`, `competitionId` | ids             | S   | Denormalised for user-scope Caps and per-User queries                                               |
| `fulfilledAt`             | `number?`       | S   | Set when the member confirms; the confirmation must carry ≥ `evidencePerParticipation.min` Evidence |
| `createdBy`, `updatedAt`  | audit           | S   | `_creationTime` order is the roster declaration order used for the largest-remainder split [T8]     |

Dropped from v1: `evidenceStorageIds[]` (now `evidence` rows), `pointsEarned` (ledger). [T2]

Indexes: `by_entry [entryId]`, `by_entry_and_user [entryId, userId]`, `by_user [userId]`, `by_user_and_competition [userId, competitionId]`.

Invariants: one row per (Entry, User); Evidence count within `evidencePerParticipation` at fulfilment; rows deleted only through roster removal while the Entry is `incomplete`/`pending`.

Derived: fulfilled (from `fulfilledAt`), share of points (ledger).

---

## `evidence`

One row per item of proof, owned by a Participation or a MissionClaim. [T2, T3, T10]

| Field                    | Type                                                                                     | S/D | Notes                                                                 |
| ------------------------ | ---------------------------------------------------------------------------------------- | --- | --------------------------------------------------------------------- |
| `owner`                  | `{ kind: "participation", participationId } \| { kind: "missionClaim", missionClaimId }` | S   | Discriminated union; exactly one parent by construction               |
| `competitionId`          | `id("competitions")`                                                                     | S   |                                                                       |
| `kind`                   | `"image"`                                                                                | S   | Sole value today; the union grows when a non-image format is grounded |
| `storageId`              | `id("_storage")`                                                                         | S   | Payload for `kind: image`                                             |
| `createdBy`, `updatedAt` | audit                                                                                    | S   |                                                                       |

Indexes: `by_participation [owner.participationId]`, `by_mission_claim [owner.missionClaimId]`, `by_storage [storageId]`.

Invariants: Participation-owned count within `config.entry.evidencePerParticipation` at fulfilment; MissionClaim-owned Evidence is 0 to 10 per claim. Removing Evidence follows the owner's editability (frozen once approved).

---

## `missions`

Competition-wide scoring opportunity. [T3]

| Field                    | Type                            | S/D | Notes                                                                                                    |
| ------------------------ | ------------------------------- | --- | -------------------------------------------------------------------------------------------------------- |
| `competitionId`          | `id("competitions")`            | S   |                                                                                                          |
| `title`                  | `string`                        | S   |                                                                                                          |
| `description`            | `string`                        | S   | The judging criterion, free text                                                                         |
| `startsAt`, `endsAt`     | `number`                        | S   | Window; information, not the gate                                                                        |
| `points`                 | `number`                        | S   | Positive integer, 1 to 1000, Team-level, set by the Competition manager [T8]; a penalty is an Adjustment |
| `maxCompletionsPerTeam`  | `number \| null`                | S   | `null` = unlimited; this year all `1`                                                                    |
| `status`                 | `"draft" \| "open" \| "closed"` | S   | Manager-set; Teams see and claim only in `open`                                                          |
| `createdBy`, `updatedAt` | audit                           | S   |                                                                                                          |

No `kind` (observable / judged / external), no individual amount, no participation threshold; v1 `challengeRosterEntries` has no successor. [T3]

Indexes: `by_competition [competitionId]`, `by_competition_and_status [competitionId, status]`.

Derived: completion count per Team (from approved `missionClaims`), whether a Team may still claim.

State machine: `draft → open` (sends `missionOpened` to every live TeamMember of the Competition), `open → closed`, `closed → open` (silent). Each step names the status it saw and is refused `invalidTransition` when stale. A `draft` Mission can be deleted outright; once opened, a Mission is never deleted.

Invariants:

- Title 1–80 characters and criterion 1–2000 after trimming; `startsAt < endsAt`; `maxCompletionsPerTeam` a positive integer or `null`.
- Every field stays editable until the Competition is `ended`. A points change never rescores, and a limit lowered below a Team's approved count only blocks further approvals.
- Authoring and status steps are allowed while the Competition is `draft`, `registration` or `active`.

Authority: Competition manager creates, edits, changes status and deletes a draft.

---

## `missionClaims`

A Team's assertion of completion. [T3, T10]

| Field                      | Type                                                   | S/D | Notes                                                                                                                                                   |
| -------------------------- | ------------------------------------------------------ | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `missionId`                | `id("missions")`                                       | S   |                                                                                                                                                         |
| `teamId`, `competitionId`  | ids                                                    | S   |                                                                                                                                                         |
| `initiator`                | `"team" \| "reviewer"`                                 | S   | `team`: any current TeamMember, born `pending`; `reviewer`: Reviewer or above records it, born `approved` (renamed from `organizer` in T3, see T10)     |
| `status`                   | `"pending" \| "approved" \| "rejected" \| "withdrawn"` | S   | No `incomplete`: one member's act, no roster                                                                                                            |
| `note`                     | `string?`                                              | S   |                                                                                                                                                         |
| `linkedEntryIds`           | `id("entries")[]`                                      | S   | 0..n of the Team's `incomplete`, `pending` or `approved` Entries when linked, repeats dropped; a later change to a linked Entry never touches the claim |
| `reviewedAt`, `reviewedBy` | `number?`, `id("users")?`                              | S   | `reviewedBy` absent under `review.missionClaims: auto`                                                                                                  |
| `rejectionReason`          | `string?`                                              | S   | Copied into the ledger reversal's `reason`                                                                                                              |
| `createdBy`, `updatedAt`   | audit                                                  | S   |                                                                                                                                                         |

Indexes: `by_mission_and_team [missionId, teamId]`, `by_mission_and_status [missionId, status]`, `by_competition_and_status [competitionId, status]`, `by_team [teamId]`.

State machine: `pending → approved | rejected`, `approved → rejected` and `rejected → approved` (re-approval) through review only; `pending → withdrawn` by the claiming Team or the Team soft-delete cascade. `initiator: reviewer` claims are inserted as `approved`, and `initiator: team` claims under `auto` review are approved in the mutation that inserts them.

Invariants:

- Approved claims per (Mission, Team) ≤ `maxCompletionsPerTeam`.
- At most one `pending` claim per (Mission, Team).
- Team-initiated claims only while the Mission is `open`; Reviewer-initiated claims on an `open` or `closed` Mission, never a `draft`; review decisions are unrestricted by window or Mission status, so pending claims survive a Mission closing.
- Approved claims are immutable; approval writes exactly one Team-level ledger row with `amount = mission.points`; rejection after approval writes its reversal. [T8]
- MissionClaims are not Entries and are never capped. [T7]

Authority: any current TeamMember claims; Reviewer or above reviews and records Reviewer-initiated claims, except for their own Team.

The Team endpoints live in `convex/missionClaims.ts`; each refusal list runs in order, and a refused call writes nothing. `missionClaims.create` takes `{ missionId, note?, linkedEntryIds, storageIds }` and refuses `unauthenticated` or `userDeleted`; `notFound` for a missing Mission; `notOnTeam` without a live stint on a live Team; `competitionEnded`; `competitionNotActive` for any other status but `active`; `invalidTransition` for a Mission that is not `open` (draft or closed); `claimPending`; `completionLimitReached`; `invalidLinkedEntry`; `invalidDescription` for a note over 280 characters trimmed (a blank note is stored absent); `invalidEvidenceCount { min: 0, max: 10 }`; `invalidUpload` from the `pendingUploads` consuming helper. That is `missions.get`'s `claimBlockedBy` order. It inserts a `pending` claim with its Evidence and returns its id; under `review.missionClaims: auto` the same mutation approves it through the shared approve helper. That helper re-checks the limit with the claim left out, writes the Team-level row through `awardMissionClaim` at the Mission's current points, sets `approved` and `reviewedAt` (`reviewedBy` absent under auto), and sends `missionClaimApproved { amount }` to the Team's live roster (no `actorId` under auto, whose ledger `createdBy` is the claimant).

`missionClaims.update` takes `{ claimId, note?, linkedEntryIds?, storageIds? }` and `missionClaims.withdraw` takes `{ claimId }`. Both refuse `notFound` for a claim the caller cannot read (`missionClaims.get`'s rule); `forbidden` for anyone but the claim's creator or `captainTeam` on its Team; `notFound` for a soft-deleted Team; `competitionEnded`; `competitionNotActive`; `invalidTransition` unless the claim is `pending`. `update` then checks what it is given as `create` does: a left-out field keeps its value, a blank note clears it, and `storageIds` is the new Evidence set, where ids already on the claim stay, new ones are consumed from the caller's `pendingUploads`, and every dropped row is deleted with its `_storage` object. `withdraw` sets `withdrawn` and deletes every Evidence row and object, silently.

`missionClaims.get({ claimId })` is readable at any status by the Team's live members and anyone with `review` on the Team, and by any signed-in User once `approved`; anyone else gets `notFound`. It returns the claim, `missionTitle`, `linkedEntries` (each `{ entryId, tierLabel, occurredAt, status }`, deleted Entries included), `evidenceIds` only behind `viewEvidence`, `canEdit` and `canWithdraw` (a `pending` claim in an `active` Competition, for the creator or `captainTeam`), `canReview` (`review` on the Team, an `active` Competition and a claim that is not `withdrawn`), and for a `review` holder the `points` approval would award. `missionClaims.linkableEntries({ competitionId, teamId?, limit })` returns `{ rows, hasMore }`, the Team's `incomplete`, `pending` and `approved` Entries newest `occurredAt` first; the caller's own Team is the default, and naming another Team needs `review` on it, else `forbidden`.

The review endpoints need `review` on the claim's Team, so a Reviewer's own Team is refused unless they are an Admin. `missionClaims.approve({ claimId, from: "pending" | "rejected" })` and `missionClaims.reject({ claimId, from: "pending" | "approved", reason })` refuse `notFound` for a claim the caller cannot read; `forbidden` without `review`; `notFound` for a soft-deleted Team; `competitionEnded`; `competitionNotActive`; `invalidTransition` when `from` is not the stored status; then `reject` checks the reason with the Ledger's `invalidReason` rule and `approve` hits the helper's `completionLimitReached`. `approve` goes through the shared helper, so a re-approval awards the Mission's current points with the limit re-checked, and clears `rejectionReason`. `reject` stores the trimmed `rejectionReason`, `reviewedAt` and `reviewedBy`, reverses a live award through `reverseSource` with the same reason, and sends `missionClaimRejected { reason, reversed }` to the Team's live roster. `missionClaims.record({ missionId, teamId, note, linkedEntryIds })` refuses `notFound` for a missing Mission; `forbidden` without `review` on the Team; `notFound` for a Team that is not the Mission's Competition's live Team; `competitionEnded`; `competitionNotActive`; `invalidTransition` for a `draft` Mission; `invalidReason` for the required note; `completionLimitReached`; `invalidLinkedEntry`. It inserts an `approved` claim with `initiator: reviewer`, no Evidence, and approves it through the helper with the Reviewer as actor and `createdBy`. `missionClaims.reviewQueue({ competitionId, limit })` needs a Competition role or Admin, else `forbidden`, and returns `{ rows, hasMore }`: the Competition's `pending` claims oldest `_creationTime` first, the viewer's own Team left out unless they are an Admin, each `{ claimId, missionId, missionTitle, team: { teamId, name }, createdAt, linkedEntryCount, evidenceCount }`.

Team soft-delete (`teams.softDeleteTeam`) sets the Team's `pending` claims `withdrawn` and deletes their Evidence rows and objects, silently. A departure (leave or removal) and the User deletion cascade leave claims untouched.

---

## `ledger`

Append-only. The sole truth for points. [T8, T6]

| Field           | Type                                                                                                                                | S/D | Notes                                                                                                                                                                                                                                                                                                                                                                          |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `competitionId` | `id("competitions")`                                                                                                                | S   |                                                                                                                                                                                                                                                                                                                                                                                |
| `teamId`        | `id("teams")`                                                                                                                       | S   | Always attributed to a Team                                                                                                                                                                                                                                                                                                                                                    |
| `userId`        | `id("users")?`                                                                                                                      | S   | Set on per-Participation awards and User-targeted adjustments; absent on Team-level awards                                                                                                                                                                                                                                                                                     |
| `amount`        | `number`                                                                                                                            | S   | Non-zero integer; negative on reversals and penalty adjustments                                                                                                                                                                                                                                                                                                                |
| `source`        | `{ kind: "entry", entryId, participationId } \| { kind: "missionClaim", missionClaimId } \| { kind: "adjustment", reason: string }` | S   |                                                                                                                                                                                                                                                                                                                                                                                |
| `reversalOf`    | `id("ledger")?`                                                                                                                     | S   | Present ⇔ the row is a reversal; copies `source`, `teamId`, `userId`, `occurredAt` from the reversed row and negates `amount`                                                                                                                                                                                                                                                  |
| `reason`        | `string?`                                                                                                                           | S   | Required on reversals (copied `rejectionReason`, or typed by the manager)                                                                                                                                                                                                                                                                                                      |
| `basis`         | object                                                                                                                              | S   | Snapshot, never read for scoring. Entry: `{ configVersion, tierKey, tierPoints, groupQualified, fulfilledCount, teamSize, shareIndex }` (`configVersion` names the `competitionConfigVersions` row in force at approval [T18]). MissionClaim: `{ missionPoints }` (reads the Mission's points, not the config). Adjustment: none. Reversals copy `basis` as they copy `source` |
| `occurredAt`    | `number`                                                                                                                            | S   | Entry rows copy `entries.occurredAt`; MissionClaim rows the approval instant; reversals the reversed row's value                                                                                                                                                                                                                                                               |
| `createdBy`     | `id("users")`                                                                                                                       | S   | Required. The User whose act caused the write: the reviewer who approved or rejected, the manager who adjusted, or under `auto` review the member whose fulfilment or claim triggered approval [T8, T9, T10]                                                                                                                                                                   |

No `updatedAt`: rows never change.

Indexes: `by_competition_and_team [competitionId, teamId]`, `by_competition_and_user [competitionId, userId]`, `by_entry [source.entryId]`, `by_mission_claim [source.missionClaimId]`, `by_reversal_of [reversalOf]`.

Writers: Entry approval and rejection, MissionClaim approval and rejection, manual adjustment and its reversal (`ledger.postAdjustment` and `ledger.reverseAdjustment`). Every insert goes through `convex/ledger.ts` (`awardEntry`, `awardMissionClaim`, `writeAdjustment`, `reverseSource`), whose one private insert updates the [aggregate](#aggregates) in the same transaction; nothing else inserts, and there are no Triggers. `testing/ledgerWriters.test.ts` fails on a ledger insert anywhere else under `convex/`. [T6, T8]

Invariants:

- Entry approval writes **one row per fulfilled Participation**, `userId` set, splitting the Entry's points (tier × individual/group per `groupRule`) by largest remainder in roster declaration order (creator first). No Team-only remainder row. [T8]
- MissionClaim approval writes exactly one row, `userId` absent. [T3, T8]
- Zero-amount rows are never written; a 0-point award is an approval with no rows.
- **Reversal, never voiding**: undoing a source appends one negative row per original row; original rows are untouched; a row is reversed at most once; a reversal's `amount` is the exact negation.
- At most one live award-set per source (sum of a source's rows is either the full award or zero).
- Adjustments: Competition manager or above; allowed until the Competition is `ended`; a non-zero integer with |amount| ≤ `ADJUSTMENT_AMOUNT_MAX` (10,000); a trimmed `reason` of 1–`ADJUSTMENT_REASON_MAX` (200) characters; Team required and live; an optional User who must have had a `teamMembers` stint on the Team, live or ended.
- Only Adjustments are reversed by hand (`ledger.reverseAdjustment`, under the same role, `ended` and `reason` rules, and allowed on a soft-deleted Team's Adjustment); Entry and MissionClaim rows are reversed only through rejection.
- Team soft-delete and TeamMember departure never touch ledger rows; filtering deleted Teams out of standings is a read-model concern.

The Adjustment endpoints live in `convex/ledger.ts`; each refusal list runs in order, and a refused call writes no ledger row and no notification. `ledger.postAdjustment` takes `{ teamId, userId?, amount, reason }` and refuses `notFound` for a missing Team; `manageCompetition`'s refusals on its Competition; `notFound` for a soft-deleted Team; `competitionEnded`; `invalidAmount`; `invalidReason`; `notOnTeam` when `userId` has no stint on the Team. It stores the trimmed reason with `basis: {}` and `occurredAt` = now. `ledger.reverseAdjustment` takes `{ ledgerId, reason }` and refuses `notFound` for a missing row; `manageCompetition`'s refusals; `notFound` for a row that is not an Adjustment or is itself a Reversal; `competitionEnded`; `invalidReason`; `alreadyReversed`. Both return the new row's id and send `adjustmentPosted` to the targeted User, or else to the Team's live roster, minus the actor; a Reversal's event carries its own id, the negated amount, its own reason and `reversal: true`. The mutations are thin wrappers over `postAdjustmentAs` and `reverseAdjustmentAs`, which take an already-authorized actor; `devTools:seed` calls those with the fixture's competition_manager, so seeded Adjustments pass the same checks and notify.

Reads return `{ rows, hasMore }`, newest first by insertion, with `limit` clamped to 1..`LEDGER_LIST_MAX` (100); a client shows more by raising `limit`, there is no cursor. Each row is `{ ledgerId, occurredAt, sourceKind, amount, user?, reason?, reversal, reversed }`: `user` is the `userIdentity` of a User-attributed row, `reason` a Reversal's own `reason` or else an Adjustment's `source.reason` (never the reversed row's reason on its Reversal), and `reversed` is true once a `by_reversal_of` row exists. An Entry row also carries `label`, the Entry's Tier label read by key from the current Configuration, and `href`, the Competition-relative path `entries/<entryId>` each client maps to its own route; a MissionClaim row carries the Mission's current title and `missions/<missionId>/claims/<claimId>`. `ledger.listForTeam({ teamId, limit })` is open to any signed-in User, refusing `notFound` for a missing Team, a `draft` Competition's Team without `viewDraft`, and a soft-deleted Team without `manageCompetition`. `ledger.listForCompetition({ competitionId, limit, teamId?, sourceKind? })` needs `manageCompetition`, adds `team: { teamId, name }` to each row, and filters by Team and by source kind (a Reversal keeps its original's kind). `by_competition_and_team` orders by Team before `_creationTime`, so it collects the Competition's rows and sorts them in memory: fine at thousands of rows, but past ~16k it hits Convex's per-query read limits and needs an index that leads with time. `standings.history` shares the ceiling: it collects every live Team's rows to sum them per calendar day, until a second aggregate sorted by Team and `occurredAt` answers those range sums.

Derived (from this table only): team total, per-User total within a Team, rank, gap to next, sliced standings by `occurredAt` bucket, whether a source is live.

### Aggregates

Standings are served by one `@convex-dev/aggregate` `TableAggregate` over `ledger` (`ledgerAggregate` in `convex/ledger.ts`, registered as the `aggregate` component), `namespace: competitionId`, key `[teamId, userId ?? ""]`, `sumValue: amount`. A Team total is the prefix `[teamId]`, a User's total within a Team `[teamId, userId]`, and the Team-level rows (MissionClaim awards, Team-wide Adjustments) sit under `[teamId, ""]`. The aggregate is written synchronously by the ledger module's single insert, in the same transaction as the row. This contradicts and replaces the earlier design of two aggregates keyed `[teamId]` and `[teamId, userId]` and maintained by convex-helpers Triggers: one key serves both totals by prefix, and one write path needs no Triggers. `internal.ledger.rebuildAggregate` repairs one Competition's namespace, clearing it and re-inserting its rows a page at a time. Rank and gap-to-next are computed in JS over tens of teams. The aggregate is a cache of the ledger, never the truth. No per-Competition sequence counter; never lead an aggregate key with `_creationTime`. `collect()`-and-sum is a safe fallback at thousands of rows. [T6]

---

## `notifications`

One row per recipient per domain transition that concerns them; the in-app inbox record. Rederived from v2 transitions: of v1's 21 string types only 12 were ever sent, and all 21 names are replaced. [T15]

| Field           | Type                   | S/D | Notes                                                                                                                                  |
| --------------- | ---------------------- | --- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `userId`        | `id("users")`          | S   | Recipient                                                                                                                              |
| `competitionId` | `id("competitions")?`  | S   | Absent only for `scope: "system"` role events                                                                                          |
| `actorId`       | `id("users")?`         | S   | The acting User; absent for system-triggered events (auto review, User deletion cascade). Replaces `createdBy`, which this table omits |
| `event`         | `{ kind, ...payload }` | S   | `kind`-discriminated union of the 21 literals below; `kind` is the type                                                                |
| `readAt`        | `number?`              | S   | The only state; dismissing maps to marking read                                                                                        |
| `updatedAt`     | `number`               | S   | Present because `readAt` mutates the row                                                                                               |

No `deletedAt`, no stored `title`/`body`, no `actionUrl` (the client routes from `kind` plus ids), no `relatedEntityType`/`relatedEntityId` (the union types the related entity).

Indexes: `by_user [userId]` (feed, newest first via `_creationTime`), `by_user_and_readAt [userId, readAt]` (unread count, mark-all-read), `by_user_and_competition [userId, competitionId]`. No dedupe index: repeats (reject → fix → re-approve) are real events.

### Catalogue

Category is a code-level exhaustive `Record<Kind, Category>`, not a stored field; preferences are per category. "Roster" means the live TeamMembers of the Team at the instant of the transition.

| Category      | `kind`                                         | Recipients                                                                              | Payload beyond `kind`                                                                           |
| ------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `team`        | `joinRequestReceived`                          | Captain                                                                                 | `joinRequestId, teamId, userId`                                                                 |
| `team`        | `inviteReceived`                               | invited User                                                                            | `joinRequestId, teamId`                                                                         |
| `team`        | `joinRequestAccepted`                          | the User                                                                                | `teamId`                                                                                        |
| `team`        | `joinRequestRejected`                          | the User                                                                                | `teamId`                                                                                        |
| `team`        | `inviteAccepted`                               | Captain                                                                                 | `teamId, userId`                                                                                |
| `team`        | `memberJoined`                                 | roster minus joiner                                                                     | `teamId, userId`                                                                                |
| `team`        | `memberLeft`                                   | Captain                                                                                 | `teamId, userId`                                                                                |
| `team`        | `memberRemoved`                                | removed User                                                                            | `teamId`                                                                                        |
| `team`        | `captaincyTransferred`                         | new Captain                                                                             | `teamId`                                                                                        |
| `team`        | `teamDeleted` (by a Competition manager)       | roster                                                                                  | `teamId`                                                                                        |
| `review`      | `participationRequested`                       | declared members minus creator                                                          | `entryId, teamId`                                                                               |
| `review`      | `entryApproved`                                | the Entry's Participation Users (departed members included), not the Team's live roster | `entryId, teamId, amount` (recipient's own Award), `teamAmount` (Entry total), `groupQualified` |
| `review`      | `entryRejected`                                | the Entry's Participation Users (departed members included), not the Team's live roster | `entryId, teamId, reason, reversed: boolean`                                                    |
| `review`      | `missionClaimApproved`                         | roster (incl. Reviewer-recorded claims)                                                 | `missionClaimId, missionId, teamId, amount`                                                     |
| `review`      | `missionClaimRejected`                         | roster                                                                                  | `missionClaimId, missionId, teamId, reason, reversed: boolean`                                  |
| `review`      | `adjustmentPosted`                             | targeted User when `userId` set, else roster                                            | `ledgerId, teamId, amount` (signed), `reason, reversal: boolean`                                |
| `competition` | `missionOpened` (`draft → open`)               | all Players                                                                             | `missionId`                                                                                     |
| `competition` | `competitionStarted` (`registration → active`) | all Players                                                                             | none                                                                                            |
| `competition` | `competitionEnded`                             | all Players                                                                             | `teamId, rank, teamTotal` (snapshot at ending, not a stored standing)                           |
| `roles`       | `roleGranted` (incl. promotion/demotion)       | the User                                                                                | `{ scope: "system", role } \| { scope: "competition", role }`                                   |
| `roles`       | `roleRevoked`                                  | the User                                                                                | same shape                                                                                      |

**Silent transitions** (decided, not forgotten): invite declined; every JoinRequest cancellation or expiry (`registrationClosed`, `acceptedElsewhere`, `teamDeleted`, `userDeleted`, 7-day expiry); roster member removed from an Entry; Entry `deleted`; Entry reaching `pending` (the Reviewer queue is a screen, not a ping); MissionClaim withdrawn; Cap refusals (synchronous error to the actor); `draft → registration`; 24h reminders; a separate "winner announced" (folded into `competitionEnded`). Gone from v1: `pending_items_digest`, `tournament_starting_24h`, `tournament_ending_24h`, `tournament_winner_announced`, `captain_role_transferred_from`, and all `activity_*` naming.

**Payload principle**: ids plus values of the moment (amounts, reasons, rank, role). Never display names: Team name, display name and Mission title are joined at read time so renames stay consistent and a Deleted User renders as the placeholder. Text is rendered in code from `event` in the recipient's `locale`.

Writing rules:

1. Rows are inserted in the same mutation as the state transition, never by a scheduled follow-up. Only push delivery leaves the mutation.
2. The actor is never a recipient of their own act.
3. A User with `deletedAt` set is skipped as a recipient; no row is written.
4. Fan-out is one row per recipient; audiences are tens to low hundreds.

### Push delivery

The host schema stores nothing for push. `@convex-dev/expo-push-notifications` is the token store: exactly one Expo token per User, last device wins; no `pushDevices` table, no `platform`/`lastSeenAt`/`revokedAt`. Neither season has a Player on two phones. Revisit only on a real multi-device complaint (an additive `pushDevices` table plus synthetic component ids, as the research describes). [T12, T16]

No per-channel delivery state lives on `notifications`: the component's returned push id is not stored, and a "delivered" flag would lie because the component never fetches Expo receipts. Push state is observable through the component's own log for debugging.

A push is derived in the same mutation as the transition. After inserting each recipient's row, the mutation:

1. filters recipients by `notificationPreferences` for the row's category on the `push` Channel: `row?.categories[category]?.push ?? DEFAULT`, the single decision point (there is no `hasToken` check: a send to a User without a token is a no-op);
2. renders `title` and `body` in code from `event` in the recipient's `locale` (device default when absent), with names resolved inside the mutation (a push cannot be re-rendered; the Deleted User placeholder applies; names are read for the push string and never written anywhere);
3. calls the component's `sendPushNotification` once per recipient with `allowUnregisteredTokens: true`, so a User without a token gets no push and no error.

The enqueue is itself a mutation, so a push is transactional with its row. Push `data` is `{ kind, notificationId, competitionId?, ...event ids }`, the event ids being the event's own `…Id` fields (`teamId`, `userId`, `entryId`, …); the client routes from it as it routes from the inbox. No `badge`, default sound, no per-kind sound or Android channel id. Payload stays under Expo's 4 KiB.

Token lifecycle: `recordToken` on every app launch while signed in and permission granted (idempotent, self-heals a stale token); `removeToken` on explicit sign-out and inside the `user.deleted` mutation, where `deleteNotificationsForUser` runs first and `removeToken` after it: the component finds a User's delivery log through their current token, so deleting the token first would orphan the log. No `DeviceNotRegistered` sweep. The component's `notificationsPaused` flag is never used: preferences decide before enqueue, and a paused send is dropped, not deferred.

---

## `notificationPreferences`

One row per User, global (no season ran two Competitions at once, and `scope: "system"` role events have no Competition). Created lazily on the User's first edit; an absent row means defaults, so the Clerk webhook writes nothing here. v1 defined this table but no v1 code ever read it. [T17]

| Field        | Type                                                          | S/D | Notes                                                  |
| ------------ | ------------------------------------------------------------- | --- | ------------------------------------------------------ |
| `userId`     | `id("users")`                                                 | S   | At most one row per User; the only writer is this User |
| `categories` | `{ team?, review?, competition?, roles?: { push: boolean } }` | S   | Every key optional; absent = default                   |
| `updatedAt`  | `number`                                                      | S   |                                                        |

No `createdBy` (the only writer is the owner named by `userId`).

Index: `by_user [userId]`.

Invariants:

- **Push is the only mutable channel.** The in-app row is the domain record and is always written; muting it would delete history. The per-category object shape (`{ push: boolean }`) is kept so a future Channel is an added key, not a reshape.
- **Defaults**: every category push-on (opt-out, not opt-in). A `DEFAULT_PREFERENCES` constant typed against the `Category` union is the single storage-side source of the category list.
- **No mandatory categories**: every category may be muted for push, including `roles` and `competition`; the inbox is the guarantee.
- **No global mute flag**: four toggles are the whole state; a UI master switch writes all four.
- **Evolution**: adding a category needs a validator key and a default, never a backfill. Removing one leaves dead keys the validator drops on next write.
- Deleted in the `user.deleted` mutation (nothing references it; no audit value).

---

## `pendingUploads`

Housekeeping, carried from v1 unchanged: tracks storage ids uploaded but not yet attached as Evidence so an orphan sweep can delete them. [T10]

| Field       | Type             | S/D |
| ----------- | ---------------- | --- |
| `storageId` | `id("_storage")` | S   |
| `userId`    | `id("users")`    | S   |

Indexes: `by_user [userId]`. Sweep by `_creationTime`. A Deleted User's rows and objects are deleted by the User deletion cascade. [T21]

---

## Not modelled here

Listed so the inventory reads as complete. Each is _Not yet specified_ on the gaps map and gets its own decision before any schema code touches it.

- **Notification retention**: whether and when read `notifications` rows are purged, whether the push component's delivery log (which nothing prunes today) is GC'd, and who owns that job.
- **Phased profile scrub** for Deleted Users: when the field blanking on `users` ships, and whether Evidence storage objects on their approved Participations and MissionClaims are purged with it (kept for now).
- **A generic cross-entity audit-event table**: ruled unnecessary; per-row audit fields, `competitionConfigVersions` and role stint rows answer every question raised so far. Revisit only if a ticket surfaces one they cannot.
- **Timeline structure** beyond the registration period and one scoring window.
- **Non-image Evidence kinds** and numeric self-reported Entries.
- **Auto-detecting observable Missions** from Entries (would insert the same `missionClaims` row).

Out of scope for v2's data model (see the maps): v1 data migration, UI read-models (`convex/views/`), alternative persistence, email as a Channel, quiet hours and digests, implementation.

## Grounding check

|                                  | 2025 preset                     | 2026 preset                                                                                                                                        |
| -------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `timezone`                       | Europe/Lisbon                   | Europe/Lisbon                                                                                                                                      |
| `scoring.tiers`                  | regular 2/20, urban sports 3/30 | same points                                                                                                                                        |
| `scoring.groupRule`              | `{ ratio, min: 0.5 }`           | `{ count, min: 2 }`                                                                                                                                |
| `entry.evidencePerParticipation` | `{ 1, 5 }`                      | `{ 1, 5 }`                                                                                                                                         |
| `review`                         | manual / manual                 | manual / manual                                                                                                                                    |
| `caps`                           | `[{ user, day, 1, all }]`       | `[{ user, day, 1, all }, { team, week, 2, group }]`                                                                                                |
| `teamSize`                       | `{ 3, 5 }`                      | `{ 3, 5 }`                                                                                                                                         |
| `missions`                       | none                            | six rows, `maxCompletionsPerTeam: 1`: 2026 data authored with the Missions spec, not created with the Competition (a Preset is Configuration only) |

Every table and field above is used by at least one of the two; no field exists for a hypothetical format. Identity, notification and history tables are grounded instead on "one Convex deployment serving web and Expo, with Clerk for identity": one token per User, in-app plus push only, a `users` row per Clerk identity.
