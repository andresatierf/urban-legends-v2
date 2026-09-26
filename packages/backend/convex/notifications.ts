import type {
  NotificationEvent as RenderedEvent,
  NotificationKind as RenderedKind,
} from "@urban-legends/domain";
import { type Infer, v } from "convex/values";

// The notification catalogue in one place: `notifications.event` is the
// `kind`-discriminated union below and `notificationPreferences.categories` the
// object beside it, both imported by schema.ts the way `configValidator` is.
// docs/storage-schema.md §`notifications` is the spec: the 21 kinds, their
// payload fields and their Category are copied from its Catalogue table, and a
// row's Category is code (`CATEGORY_BY_KIND`) rather than a stored field.
//
// Payload principle, from that document: ids plus the values of the moment
// (amounts, reasons, rank, role). Never display names — Team name, display name
// and Mission title are joined at read time, and title/body are rendered in code
// from `event` in the recipient's locale.
//
// Shape only. Who receives a row, that the actor is never a recipient of their
// own act, and that a deleted User is skipped are lifecycle-module rules, not
// validator rules; so is the silent-transition list.

// schema.ts imports this module, so the two role vocabularies are restated here
// rather than imported back from it (that would be an import cycle). They are
// the same literals as `systemRoles.role` and `competitionRoles.role`.
const systemRoleValidator = v.union(v.literal("admin"), v.literal("organizer"));
const competitionRoleValidator = v.union(
  v.literal("competition_manager"),
  v.literal("reviewer"),
);

// The grant a `roleGranted`/`roleRevoked` row is about, as a `scope`-discriminated
// union: the two role vocabularies are disjoint, and `scope: "system"` is the one
// case where a notification has no `competitionId`. The wrapping field name
// (`grant`) is this module's choice; docs/storage-schema.md fixes the shape, not
// the name, and both kinds use the same one.
const roleGrantValidator = v.union(
  v.object({ scope: v.literal("system"), role: systemRoleValidator }),
  v.object({ scope: v.literal("competition"), role: competitionRoleValidator }),
);

export const notificationEventValidator = v.union(
  // ── team ────────────────────────────────────────────────────────────────────
  // `userId` in a payload is the User the event is *about*; the recipient is the
  // row's own `userId`.
  v.object({
    kind: v.literal("joinRequestReceived"),
    joinRequestId: v.id("joinRequests"),
    teamId: v.id("teams"),
    userId: v.id("users"),
  }),
  v.object({
    kind: v.literal("inviteReceived"),
    joinRequestId: v.id("joinRequests"),
    teamId: v.id("teams"),
  }),
  v.object({ kind: v.literal("joinRequestAccepted"), teamId: v.id("teams") }),
  v.object({ kind: v.literal("joinRequestRejected"), teamId: v.id("teams") }),
  v.object({
    kind: v.literal("inviteAccepted"),
    teamId: v.id("teams"),
    userId: v.id("users"),
  }),
  v.object({
    kind: v.literal("memberJoined"),
    teamId: v.id("teams"),
    userId: v.id("users"),
  }),
  v.object({
    kind: v.literal("memberLeft"),
    teamId: v.id("teams"),
    userId: v.id("users"),
  }),
  v.object({ kind: v.literal("memberRemoved"), teamId: v.id("teams") }),
  v.object({ kind: v.literal("captaincyTransferred"), teamId: v.id("teams") }),
  // Deleted by a Competition manager; the disband cascade is silent.
  v.object({ kind: v.literal("teamDeleted"), teamId: v.id("teams") }),

  // ── review ──────────────────────────────────────────────────────────────────
  v.object({
    kind: v.literal("participationRequested"),
    entryId: v.id("entries"),
    teamId: v.id("teams"),
  }),
  v.object({
    kind: v.literal("entryApproved"),
    entryId: v.id("entries"),
    teamId: v.id("teams"),
    // The recipient's own Award; `teamAmount` is the Entry total.
    amount: v.number(),
    teamAmount: v.number(),
    groupQualified: v.boolean(),
  }),
  v.object({
    kind: v.literal("entryRejected"),
    entryId: v.id("entries"),
    teamId: v.id("teams"),
    reason: v.string(),
    // True when the rejection reversed an earlier approval.
    reversed: v.boolean(),
  }),
  v.object({
    kind: v.literal("missionClaimApproved"),
    missionClaimId: v.id("missionClaims"),
    missionId: v.id("missions"),
    teamId: v.id("teams"),
    amount: v.number(),
  }),
  v.object({
    kind: v.literal("missionClaimRejected"),
    missionClaimId: v.id("missionClaims"),
    missionId: v.id("missions"),
    teamId: v.id("teams"),
    reason: v.string(),
    reversed: v.boolean(),
  }),
  v.object({
    kind: v.literal("adjustmentPosted"),
    ledgerId: v.id("ledger"),
    teamId: v.id("teams"),
    // Signed, as the ledger row is.
    amount: v.number(),
    reason: v.string(),
    // True when the adjustment is itself a reversal.
    reversal: v.boolean(),
  }),

  // ── competition ─────────────────────────────────────────────────────────────
  // `draft → open`.
  v.object({ kind: v.literal("missionOpened"), missionId: v.id("missions") }),
  // `registration → active`; the row's `competitionId` is the whole payload.
  v.object({ kind: v.literal("competitionStarted") }),
  v.object({
    kind: v.literal("competitionEnded"),
    teamId: v.id("teams"),
    // Snapshot at ending, not a stored standing; the winner announcement is
    // folded into this kind.
    rank: v.number(),
    teamTotal: v.number(),
  }),

  // ── roles ───────────────────────────────────────────────────────────────────
  // Promotion and demotion are a revoke plus a grant, so they emit these two.
  v.object({ kind: v.literal("roleGranted"), grant: roleGrantValidator }),
  v.object({ kind: v.literal("roleRevoked"), grant: roleGrantValidator }),
);

export type NotificationEvent = Infer<typeof notificationEventValidator>;
export type NotificationKind = NotificationEvent["kind"];

// The domain's `notificationText` restates this union; every stored event must
// render, and the renderer may not word a kind the validator lacks.
true satisfies (NotificationEvent extends RenderedEvent ? true : false);
true satisfies ([RenderedKind] extends [NotificationKind] ? true : false);

// Every key optional: an absent key, like an absent row, means the default.
// The per-category object is kept so a future Channel is an added key rather
// than a reshape; `push` is the only mutable Channel, because the in-app row is
// the domain record and is always written.
export const notificationPreferencesCategoriesValidator = v.object({
  team: v.optional(v.object({ push: v.boolean() })),
  review: v.optional(v.object({ push: v.boolean() })),
  competition: v.optional(v.object({ push: v.boolean() })),
  roles: v.optional(v.object({ push: v.boolean() })),
});

// The category list has one source: the validator above. Adding a category is a
// key there plus an entry in each of the two records below — never a backfill.
export type NotificationCategory = keyof Infer<
  typeof notificationPreferencesCategoriesValidator
>;

// Exhaustive by construction: `satisfies` makes a missing, renamed or misspelt
// kind a typecheck failure here, while keeping the literal value types a caller
// switching on the Category needs.
export const CATEGORY_BY_KIND = {
  joinRequestReceived: "team",
  inviteReceived: "team",
  joinRequestAccepted: "team",
  joinRequestRejected: "team",
  inviteAccepted: "team",
  memberJoined: "team",
  memberLeft: "team",
  memberRemoved: "team",
  captaincyTransferred: "team",
  teamDeleted: "team",
  participationRequested: "review",
  entryApproved: "review",
  entryRejected: "review",
  missionClaimApproved: "review",
  missionClaimRejected: "review",
  adjustmentPosted: "review",
  missionOpened: "competition",
  competitionStarted: "competition",
  competitionEnded: "competition",
  roleGranted: "roles",
  roleRevoked: "roles",
} satisfies Record<NotificationKind, NotificationCategory>;

// Opt-out, not opt-in: every category is push-on until the User says otherwise,
// and no category is mandatory — the inbox is the guarantee. This constant is
// the storage-side default the enqueue reads through
// `(row?.categories[category]?.push ?? DEFAULT_PREFERENCES[category].push)`.
export const DEFAULT_PREFERENCES = {
  team: { push: true },
  review: { push: true },
  competition: { push: true },
  roles: { push: true },
} satisfies Record<NotificationCategory, { push: boolean }>;
