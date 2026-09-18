import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

import { configValidator } from "./competitionConfig";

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
});
