import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

import { configValidator } from "./competitionConfig";
import {
  notificationEventValidator,
  notificationPreferencesCategoriesValidator,
} from "./notifications";

// Partial. Tables follow CONTEXT.md; flesh out per ADR as features land.
export default defineSchema({
  // One row per Competition: instance fields plus the live embedded `config`
  // ([ADR-0002](../../../docs/adr/0002-competition-rules-as-configuration.md)).
  // v1's `winnerId` (a stored standing), `completedAt` (now `status: "ended"`)
  // and `teamMinSize`/`teamMaxSize`/`maxActivitiesPerDay`/`scoringConfig`
  // (folded into `config`) are deliberately absent.
  competitions: defineTable({
    name: v.string(),
    description: v.string(),
    status: v.union(
      v.literal("draft"),
      v.literal("registration"),
      v.literal("active"),
      v.literal("ended"),
    ),
    // Scoring window; bounds `entries.occurredAt`.
    startsAt: v.number(),
    endsAt: v.number(),
    // Published dates; `status` is the gate, these are information.
    registrationOpensAt: v.number(),
    registrationClosesAt: v.number(),
    // Provenance and display only; absent when built from scratch.
    presetKey: v.optional(v.string()),
    config: configValidator,
    // The highest `competitionConfigVersions.version` for this Competition.
    configVersion: v.number(),
    createdBy: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_name", ["name"]),

  // Append-only, full-snapshot history of a Competition's `config`, so every
  // ledger `basis.configVersion` resolves. Rows never change: no `updatedAt`, no
  // soft delete, `_creationTime` is "when". Same validator as
  // `competitions.config`, which stays the live copy.
  competitionConfigVersions: defineTable({
    competitionId: v.id("competitions"),
    // Per-Competition integer sequence, 1-based.
    version: v.number(),
    config: configValidator,
    createdBy: v.id("users"),
  }).index("by_competition_and_version", ["competitionId", "version"]),

  // One row per Clerk identity. Clerk fields are mirrored read-only and are all
  // optional: Clerk allows phone/OAuth-only users, and the phased scrub blanks
  // them on deletion, leaving a tombstone of `clerkUserId`/`clerkUpdatedAt`/
  // `deletedAt`/`updatedAt`. Convention exceptions (docs/storage-schema.md):
  // no `createdBy` — the webhook or the person themselves writes the row — and
  // no `status` literal, since `deletedAt` is the only state this row has.
  users: defineTable({
    clerkUserId: v.string(),
    email: v.optional(v.string()),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    timezone: v.optional(v.string()),
    locale: v.optional(v.string()),
    clerkUpdatedAt: v.number(),
    updatedAt: v.number(),
    deletedAt: v.optional(v.number()),
    // Absent = deleted via Clerk, today the only path.
    deletedBy: v.optional(v.id("users")),
  }).index("by_clerk_user_id", ["clerkUserId"]),

  // Platform-wide grants, one row per stint. A revoked grant is history, not a
  // deletion, hence `revokedAt`/`revokedBy` rather than `deletedAt`/`deletedBy`;
  // `revokedBy` absent means the system revoked it (User deletion cascade).
  // Callers filter `revokedAt` absent for the live grant.
  systemRoles: defineTable({
    userId: v.id("users"),
    role: v.union(v.literal("admin"), v.literal("organizer")),
    revokedAt: v.optional(v.number()),
    revokedBy: v.optional(v.id("users")),
    createdBy: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_role", ["role"]),

  // Competition-scoped grants, one row per stint. `role` is never patched: a
  // promotion or demotion revokes the live row and inserts a new one.
  competitionRoles: defineTable({
    userId: v.id("users"),
    competitionId: v.id("competitions"),
    role: v.union(v.literal("competition_manager"), v.literal("reviewer")),
    revokedAt: v.optional(v.number()),
    revokedBy: v.optional(v.id("users")),
    createdBy: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_competition_and_user", ["competitionId", "userId"])
    .index("by_user", ["userId"])
    .index("by_competition_and_role", ["competitionId", "role"]),

  // Per-Competition Team. No state machine beyond existing, so soft delete is
  // `deletedAt`/`deletedBy` alone; `deletedBy` absent means the User deletion
  // cascade disbanded it (solo Captain deleted). `joinPolicy` gates
  // user-initiated JoinRequests only. v1's `points`, `lastActivityAt` and
  // `recentActivity` are gone with the ledger principle, `maxMembers` was never
  // needed (team size lives in `config.teamSize`). Exactly one Captain, the
  // zero-members-implies-deleted rule and registration gating are lifecycle
  // invariants, not validator rules.
  teams: defineTable({
    competitionId: v.id("competitions"),
    // Trimmed, 1–40 chars, unique case-insensitively among live Teams; enforced
    // in teams.ts.
    name: v.string(),
    joinPolicy: v.union(v.literal("open"), v.literal("closed")),
    deletedAt: v.optional(v.number()),
    deletedBy: v.optional(v.id("users")),
    createdBy: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_competition", ["competitionId"])
    .index("by_competition_and_name", ["competitionId", "name"]),

  // Membership history, one row per stint. An ended stint sets `leftAt` and is
  // kept: Captain is derived from `role` on a row with `leftAt` absent, never
  // from a role row. `competitionId` is denormalised for the
  // one-Team-per-Competition check. At most one live row per (`userId`,
  // `competitionId`) is a lifecycle invariant; rejoining inserts a new row.
  teamMembers: defineTable({
    teamId: v.id("teams"),
    userId: v.id("users"),
    competitionId: v.id("competitions"),
    role: v.union(v.literal("captain"), v.literal("member")),
    joinedAt: v.number(),
    // Set on leave or removal.
    leftAt: v.optional(v.number()),
    createdBy: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_team", ["teamId"])
    .index("by_user", ["userId"])
    .index("by_team_and_user", ["teamId", "userId"])
    .index("by_user_and_competition", ["userId", "competitionId"]),

  // Unified request/invite row: `initiator` says which direction it travelled.
  // `competitionId` is denormalised for the cascades and the registration-close
  // bulk cancel. `respondedBy` absent means the system resolved it, in which
  // case `resolutionReason` names which cascade. The state machine itself
  // (expiry, rejected-blocks-reinitiation, the accept refusals and the four
  // cascade triggers) lives in the lifecycle module, not here.
  joinRequests: defineTable({
    teamId: v.id("teams"),
    // The prospective member, who is not `createdBy` on a team-initiated invite.
    userId: v.id("users"),
    competitionId: v.id("competitions"),
    initiator: v.union(v.literal("user"), v.literal("team")),
    status: v.union(
      v.literal("pending"),
      v.literal("accepted"),
      v.literal("rejected"),
      v.literal("cancelled"),
      v.literal("expired"),
    ),
    message: v.optional(v.string()),
    // Creation + 7 days; the 7 days is a code constant.
    expiresAt: v.number(),
    respondedAt: v.optional(v.number()),
    respondedBy: v.optional(v.id("users")),
    // Present only on system-initiated cancellations.
    resolutionReason: v.optional(
      v.union(
        v.literal("registrationClosed"),
        v.literal("acceptedElsewhere"),
        v.literal("teamDeleted"),
        v.literal("userDeleted"),
      ),
    ),
    createdBy: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_team", ["teamId"])
    .index("by_user", ["userId"])
    .index("by_team_and_user_and_status", ["teamId", "userId", "status"])
    .index("by_user_and_status", ["userId", "status"])
    .index("by_competition_and_status", ["competitionId", "status"])
    .index("by_createdBy_and_status", ["createdBy", "status"]),

  // Aggregate root of a scoring effort, one per declared activity. `tier` is a
  // plain string: it must match a `config.scoring.tiers[].key` at write time,
  // but that is a lifecycle-module check against the Competition's live config,
  // not something a validator can see. `reviewedBy` absent means
  // `review.entries: auto` approved it; `deletedBy` absent means a cascade
  // deleted it. v1 `activities`' `type`, `pointsEarned`, `participantCount`,
  // `totalTeamMembers`, `participationRate`, `isTeamExercise`, `date` and
  // `managedBy` are deliberately absent (docs/storage-schema.md): counts and
  // points derive from the roster and the ledger. The state machine, the Caps
  // re-check and the every-Participation-fulfilled approval rule are lifecycle
  // invariants, not validator rules.
  entries: defineTable({
    teamId: v.id("teams"),
    competitionId: v.id("competitions"),
    tier: v.string(),
    // When the effort happened, chosen by the member; within the Competition's
    // scoring window. Editable while `incomplete`/`pending`.
    occurredAt: v.number(),
    // Free text, the only label: there is no sport or time-of-day field.
    description: v.optional(v.string()),
    status: v.union(
      v.literal("incomplete"),
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("deleted"),
    ),
    reviewedAt: v.optional(v.number()),
    reviewedBy: v.optional(v.id("users")),
    // Copied into the ledger reversals' `reason`.
    rejectionReason: v.optional(v.string()),
    deletedAt: v.optional(v.number()),
    deletedBy: v.optional(v.id("users")),
    // The declaring member.
    createdBy: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_team", ["teamId"])
    .index("by_team_and_status", ["teamId", "status"])
    // The reviewer queue, read on `pending`.
    .index("by_competition_and_status", ["competitionId", "status"])
    // Team-scope Caps.
    .index("by_team_and_occurredAt", ["teamId", "occurredAt"])
    .index("by_competition_and_occurredAt", ["competitionId", "occurredAt"])
    .index("by_creator", ["createdBy"]),

  // One row per declared roster member of an Entry. `teamId`/`competitionId` are
  // denormalised from the parent Entry for user-scope Caps and per-User queries;
  // nothing here cross-checks them against it. `fulfilledAt` is set when the
  // member confirms, which is also when their Evidence count is checked. v1's
  // `evidenceStorageIds[]` (now `evidence` rows) and `pointsEarned` (the ledger)
  // are deliberately absent. `_creationTime` order is the roster declaration
  // order the largest-remainder points split uses.
  participations: defineTable({
    entryId: v.id("entries"),
    userId: v.id("users"),
    teamId: v.id("teams"),
    competitionId: v.id("competitions"),
    fulfilledAt: v.optional(v.number()),
    createdBy: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_entry", ["entryId"])
    .index("by_entry_and_user", ["entryId", "userId"])
    .index("by_user", ["userId"])
    .index("by_user_and_competition", ["userId", "competitionId"]),

  // One row per item of proof, owned by a Participation or a MissionClaim. The
  // `owner` discriminated union is what makes exactly one parent true by
  // construction, and the owner indexes read straight through it: a row of the
  // other variant simply has no value at that path. No soft delete and no
  // `deletedAt`/`deletedBy` (docs/storage-schema.md): removing Evidence follows
  // the owner's editability, frozen once the owner is approved, so it is a
  // deletion rather than a stored state. Per-Participation counts against
  // `config.entry.evidencePerParticipation` are a lifecycle-module check;
  // MissionClaim-owned Evidence is 0 to 10 per claim, checked in
  // convex/missionClaims.ts.
  evidence: defineTable({
    owner: v.union(
      v.object({
        kind: v.literal("participation"),
        participationId: v.id("participations"),
      }),
      v.object({
        kind: v.literal("missionClaim"),
        missionClaimId: v.id("missionClaims"),
      }),
    ),
    competitionId: v.id("competitions"),
    // Sole value today; the union grows when a non-image format is grounded.
    kind: v.literal("image"),
    // The payload for `kind: "image"`.
    storageId: v.id("_storage"),
    createdBy: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_participation", ["owner.participationId"])
    .index("by_mission_claim", ["owner.missionClaimId"])
    .index("by_storage", ["storageId"]),

  // Competition-wide scoring opportunity, claimed by whole Teams. No `kind`
  // (observable/judged/external), no individual amount and no participation
  // threshold: v1's `challengeRosterEntries` has no successor. The window is
  // information; `status` is the gate, and only a Competition manager moves it.
  // Completion counts per Team derive from approved `missionClaims`.
  missions: defineTable({
    competitionId: v.id("competitions"),
    title: v.string(),
    // The judging criterion, free text.
    description: v.string(),
    startsAt: v.number(),
    endsAt: v.number(),
    // Positive integer, 1 to 1000, awarded Team-level.
    points: v.number(),
    // `null` is unlimited, an explicit value rather than an absent field; this
    // year every Mission is 1.
    maxCompletionsPerTeam: v.union(v.number(), v.null()),
    // Teams see and claim only while `open`.
    status: v.union(v.literal("draft"), v.literal("open"), v.literal("closed")),
    createdBy: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_competition", ["competitionId"])
    .index("by_competition_and_status", ["competitionId", "status"]),

  // A Team's assertion that it completed a Mission. `initiator` says which
  // direction it travelled: `team` claims are born `pending` (or `approved`
  // under `review.missionClaims: auto`), `reviewer` claims are recorded already
  // `approved`. No `incomplete` status: it is one member's act, with no roster
  // to fulfil. `reviewedBy` absent means `auto` approved it. `linkedEntryIds` is
  // required and defaults to the empty list, never absent; that the Entries are
  // non-deleted and of the same Team is judged by the reviewer and checked in
  // the lifecycle module. The Cap on approved claims per Team, the
  // one-pending-claim rule, the `open`-window restriction on Team-initiated
  // claims and the immutability of approved claims are lifecycle invariants, not
  // validator rules.
  missionClaims: defineTable({
    missionId: v.id("missions"),
    teamId: v.id("teams"),
    competitionId: v.id("competitions"),
    initiator: v.union(v.literal("team"), v.literal("reviewer")),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("withdrawn"),
    ),
    note: v.optional(v.string()),
    linkedEntryIds: v.array(v.id("entries")),
    reviewedAt: v.optional(v.number()),
    reviewedBy: v.optional(v.id("users")),
    // Copied into the ledger reversal's `reason`.
    rejectionReason: v.optional(v.string()),
    createdBy: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_mission_and_team", ["missionId", "teamId"])
    .index("by_mission_and_status", ["missionId", "status"])
    // The reviewer queue, read on `pending`.
    .index("by_competition_and_status", ["competitionId", "status"])
    .index("by_team", ["teamId"]),

  // Append-only, the sole truth for points
  // ([ADR-0001](../../../docs/adr/0001-points-ledger-as-sole-truth.md)): rows
  // never change, so no `updatedAt`, no soft delete and no voiding — undoing a
  // source appends one negated row per original, linked by `reversalOf`. `source`
  // is the discriminated union of the three writers; `basis` is the snapshot of
  // what the amount was computed from, three structurally distinct shapes with no
  // discriminant (Entry, MissionClaim, and the empty object an adjustment has),
  // written for the audit trail and never read for scoring
  // ([ADR-0003](../../../docs/adr/0003-integer-per-participation-award-split.md)).
  // Standings read one `@convex-dev/aggregate` TableAggregate over this table,
  // maintained by direct calls from convex/ledger.ts, the sole inserter; no
  // index leads with `_creationTime`. One-row-per-fulfilled-Participation, the
  // non-zero integer amount, reverse-at-most-once and who may adjust are
  // lifecycle invariants, not validator rules.
  ledger: defineTable({
    competitionId: v.id("competitions"),
    // Every row is attributed to a Team.
    teamId: v.id("teams"),
    // Set on per-Participation awards and User-targeted adjustments; absent on
    // Team-level awards.
    userId: v.optional(v.id("users")),
    // Non-zero integer; negative on reversals and penalty adjustments.
    amount: v.number(),
    source: v.union(
      v.object({
        kind: v.literal("entry"),
        entryId: v.id("entries"),
        participationId: v.id("participations"),
      }),
      v.object({
        kind: v.literal("missionClaim"),
        missionClaimId: v.id("missionClaims"),
      }),
      v.object({ kind: v.literal("adjustment"), reason: v.string() }),
    ),
    // Present exactly when the row is a reversal, which copies the reversed row's
    // `source`, `teamId`, `userId`, `occurredAt` and `basis` and negates `amount`.
    reversalOf: v.optional(v.id("ledger")),
    // Required on reversals: the copied `rejectionReason`, or the manager's words.
    reason: v.optional(v.string()),
    basis: v.union(
      // Entry: `configVersion` names the `competitionConfigVersions` row in force
      // at approval, `shareIndex` the row's place in the largest-remainder split.
      v.object({
        configVersion: v.number(),
        tierKey: v.string(),
        tierPoints: v.number(),
        groupQualified: v.boolean(),
        fulfilledCount: v.number(),
        teamSize: v.number(),
        shareIndex: v.number(),
      }),
      // MissionClaim: the Mission's own points, not anything from the config.
      v.object({ missionPoints: v.number() }),
      // Adjustment: nothing was computed, so there is nothing to snapshot.
      v.object({}),
    ),
    // Entry rows copy `entries.occurredAt`, MissionClaim rows the approval
    // instant, reversals the reversed row's value.
    occurredAt: v.number(),
    // The User whose act caused the write: the reviewer who approved or rejected,
    // the manager who adjusted, or under `auto` review the member whose
    // fulfilment or claim triggered approval.
    createdBy: v.id("users"),
  })
    .index("by_competition_and_team", ["competitionId", "teamId"])
    .index("by_competition_and_user", ["competitionId", "userId"])
    // The source indexes read straight through the union, as `evidence.owner`
    // does: a row of another variant simply has no value at that path.
    .index("by_entry", ["source.entryId"])
    .index("by_mission_claim", ["source.missionClaimId"])
    .index("by_reversal_of", ["reversalOf"]),

  // One row per recipient per domain transition that concerns them, the in-app
  // inbox record. `event` is the `kind`-discriminated union of the 21 catalogue
  // entries, which lives in notifications.ts beside the Category map the
  // preferences read; `kind` is the type, so there is no stored `title`/`body`
  // (rendered in code from `event` in the recipient's locale), no `actionUrl`
  // (the client routes from `kind` plus the ids) and no
  // `relatedEntityType`/`relatedEntityId` (the union types the related entity).
  // Convention exceptions (docs/storage-schema.md): no `createdBy` — `actorId`
  // replaces it and is absent on system-triggered events — and no `deletedAt`,
  // since `readAt` is the only state a row has and dismissing maps to marking
  // read. Rows are written in the same mutation as the transition; fan-out,
  // recipient rules and retention are not validator rules. No dedupe index:
  // repeats (reject → fix → re-approve) are real events.
  notifications: defineTable({
    userId: v.id("users"),
    // Absent only for `scope: "system"` role events.
    competitionId: v.optional(v.id("competitions")),
    // The acting User; absent for system-triggered events (auto review, the
    // User deletion cascade).
    actorId: v.optional(v.id("users")),
    event: notificationEventValidator,
    readAt: v.optional(v.number()),
    // Present because `readAt` mutates the row.
    updatedAt: v.number(),
  })
    // The feed, newest first via `_creationTime`.
    .index("by_user", ["userId"])
    // Unread count and mark-all-read.
    .index("by_user_and_readAt", ["userId", "readAt"])
    .index("by_user_and_competition", ["userId", "competitionId"]),

  // One row per User, global: no season ran two Competitions at once, and
  // `scope: "system"` role events have no Competition to scope to. Created
  // lazily on the User's first edit, so an absent row means `DEFAULT_PREFERENCES`
  // and the Clerk webhook writes nothing here. Push is the only mutable Channel
  // — the in-app row is the domain record and is always written — and every key
  // is optional, so adding a Channel is an added key rather than a reshape.
  // Convention exception (docs/storage-schema.md): no `createdBy`, since the
  // only writer is the User named by `userId`.
  notificationPreferences: defineTable({
    userId: v.id("users"),
    categories: notificationPreferencesCategoriesValidator,
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  // Housekeeping, carried from v1 unchanged: storage ids uploaded but not yet
  // attached as Evidence, so an orphan sweep can delete them. The one table with
  // no audit pair (docs/storage-schema.md): `userId` is the only actor there is
  // and `_creationTime` is what the sweep reads.
  pendingUploads: defineTable({
    storageId: v.id("_storage"),
    userId: v.id("users"),
  }).index("by_user", ["userId"]),
});
