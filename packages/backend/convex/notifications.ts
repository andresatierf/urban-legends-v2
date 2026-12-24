import { PushNotifications } from "@convex-dev/expo-push-notifications";
import {
  displayName,
  type NotificationNames,
  notificationText,
  type NotificationEvent as RenderedEvent,
  type NotificationKind as RenderedKind,
} from "@urban-legends/domain";
import { type Infer, v } from "convex/values";

import { components } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { mutation, type ObservedMutationCtx, query } from "./functions";
import { refuse } from "./refusals";
import { requireUser } from "./users";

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
// The validators are shape only. The recipient rules every transition shares —
// one row per distinct recipient, never the actor, never a deleted User — live
// in `notify` below; who the recipients are, and the silent-transition list,
// stay with each lifecycle module.

// schema.ts imports this module, so the two role vocabularies are restated here
// rather than imported back from it (that would be an import cycle). They are
// the same literals as `systemRoles.role` and `competitionRoles.role`.
const systemRoleValidator = v.union(v.literal("admin"), v.literal("organizer"));
const competitionRoleValidator = v.union(v.literal("competition_manager"), v.literal("reviewer"));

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
true satisfies NotificationEvent extends RenderedEvent ? true : false;
true satisfies [RenderedKind] extends [NotificationKind] ? true : false;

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
type NotificationCategory = keyof Infer<typeof notificationPreferencesCategoriesValidator>;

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
// the storage-side default `effectivePreferences` falls back to.
export const DEFAULT_PREFERENCES = {
  team: { push: true },
  review: { push: true },
  competition: { push: true },
  roles: { push: true },
} satisfies Record<NotificationCategory, { push: boolean }>;

// ── delivery ──────────────────────────────────────────────────────────────────
// docs/storage-schema.md §Push delivery. The component is the token store and
// the push delivery log; this module decides, renders and enqueues.

// Exported so tests can record tokens and read the delivery log through it.
export const pushNotifications = new PushNotifications<Id<"users">>(components.pushNotifications);

type Preferences = Record<NotificationCategory, { push: boolean }>;

// A missing row or key means the default, per category.
function effectivePreferences(row: Doc<"notificationPreferences"> | null): Preferences {
  const category = (c: NotificationCategory) => row?.categories[c] ?? DEFAULT_PREFERENCES[c];
  return {
    team: category("team"),
    review: category("review"),
    competition: category("competition"),
    roles: category("roles"),
  };
}

// The display names a row's ids resolve to, read for the push string and never
// written anywhere. A row that no longer exists leaves its name undefined.
async function notificationNames(
  ctx: QueryCtx,
  { competitionId, event }: { competitionId?: Id<"competitions">; event: NotificationEvent },
): Promise<NotificationNames> {
  const competition = competitionId === undefined ? null : await ctx.db.get(competitionId);
  const team = "teamId" in event ? await ctx.db.get(event.teamId) : null;
  const user = "userId" in event ? await ctx.db.get(event.userId) : null;
  const mission = "missionId" in event ? await ctx.db.get(event.missionId) : null;
  return {
    ...(competition !== null && { competition: competition.name }),
    ...(team !== null && { team: team.name }),
    ...(user !== null && { user: displayName(user) }),
    ...(mission !== null && { mission: mission.title }),
  };
}

type Locale = Parameters<typeof notificationText>[2]["locale"];

// `updateProfile` only ever writes "en" or "pt"; anything else, or no locale,
// renders in English.
function localeOf(user: Doc<"users">): Locale {
  return user.locale === "pt" ? "pt" : "en";
}

// Writes one `notifications` row per distinct live recipient other than the
// actor, and in the same mutation queues its push when the recipient's
// preference for the row's Category allows it. A recipient without a token is
// no error: `allowUnregisteredTokens` makes that send a no-op.
export async function notify(
  ctx: MutationCtx,
  {
    competitionId,
    actorId,
    recipients,
    event,
  }: {
    competitionId?: Id<"competitions">;
    actorId?: Id<"users">;
    recipients: Id<"users">[];
    event: NotificationEvent;
  },
): Promise<void> {
  for (const userId of new Set(recipients)) {
    if (userId === actorId) continue;
    const user = await ctx.db.get(userId);
    if (user === null || user.deletedAt !== undefined) continue;

    const notificationId = await ctx.db.insert("notifications", {
      userId,
      event,
      updatedAt: Date.now(),
      ...(competitionId !== undefined && { competitionId }),
      ...(actorId !== undefined && { actorId }),
    });

    const preferences = await ctx.db
      .query("notificationPreferences")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (!effectivePreferences(preferences)[CATEGORY_BY_KIND[event.kind]].push) continue;

    const names = await notificationNames(ctx, {
      ...(competitionId !== undefined && { competitionId }),
      event,
    });
    const { title, body } = notificationText(event, names, { locale: localeOf(user) });
    // The client routes from these as it routes from the inbox row.
    const ids = Object.fromEntries(Object.entries(event).filter(([key]) => key.endsWith("Id")));
    const data = {
      kind: event.kind,
      notificationId,
      ...(competitionId !== undefined && { competitionId }),
      ...ids,
    };
    await pushNotifications.sendPushNotification(ctx, {
      userId,
      notification: { title, body, data },
      allowUnregisteredTokens: true,
    });
  }
}

// Makes a change to the User's push token and emits its product event if they now hold one and did not
// before, or the reverse. The token recorded again, or replaced by a newer one, is neither: registered
// minus removed is how many Users hold one.
async function changePushToken(
  ctx: ObservedMutationCtx,
  userId: Id<"users">,
  change: () => Promise<null>,
): Promise<null> {
  const before = await pushNotifications.getStatusForUser(ctx, { userId });
  await change();
  const after = await pushNotifications.getStatusForUser(ctx, { userId });
  if (before.hasToken !== after.hasToken) {
    ctx.event.queue(after.hasToken ? "push_token_registered" : "push_token_removed", {});
  }
  return null;
}

function removeToken(ctx: ObservedMutationCtx, userId: Id<"users">): Promise<null> {
  return changePushToken(ctx, userId, () => pushNotifications.removeToken(ctx, { userId }));
}

// The Notifications leg of the User deletion cascade. The component finds a
// User's delivery log through their current token, so the log goes before the
// token. Their `notifications` rows stay.
export async function deleteNotificationData(
  ctx: ObservedMutationCtx,
  userId: Id<"users">,
): Promise<void> {
  await pushNotifications.deleteNotificationsForUser(ctx, { userId });
  await removeToken(ctx, userId);
  const preferences = await ctx.db
    .query("notificationPreferences")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .unique();
  if (preferences !== null) await ctx.db.delete(preferences._id);
}

// Called on every app launch while signed in with permission granted; the last
// device wins.
export const registerPushToken = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }): Promise<null> => {
    const { _id: userId } = await requireUser(ctx);
    return changePushToken(ctx, userId, () =>
      pushNotifications.recordToken(ctx, { userId, pushToken: token }),
    );
  },
});

// Called on explicit sign-out.
export const removePushToken = mutation({
  args: {},
  handler: async (ctx): Promise<null> => {
    const user = await requireUser(ctx);
    return removeToken(ctx, user._id);
  },
});

// The caller and their stored preferences row, if they have one yet.
async function ownPreferences(ctx: QueryCtx) {
  const user = await requireUser(ctx);
  const row = await ctx.db
    .query("notificationPreferences")
    .withIndex("by_user", (q) => q.eq("userId", user._id))
    .unique();
  return { user, row };
}

export const getNotificationPreferences = query({
  args: {},
  handler: async (ctx): Promise<Preferences> => {
    const { row } = await ownPreferences(ctx);
    return effectivePreferences(row);
  },
});

// Only the caller's own row. Keys left out keep their stored value; the first
// edit creates the row.
export const setNotificationPreferences = mutation({
  args: { categories: notificationPreferencesCategoriesValidator },
  handler: async (ctx, { categories }): Promise<null> => {
    const { user, row } = await ownPreferences(ctx);
    const updatedAt = Date.now();
    if (row === null) {
      await ctx.db.insert("notificationPreferences", { userId: user._id, categories, updatedAt });
    } else {
      await ctx.db.patch(row._id, { categories: { ...row.categories, ...categories }, updatedAt });
    }
    return null;
  },
});

// ── inbox ─────────────────────────────────────────────────────────────────────
// The caller's own rows only. Clients render title and body with
// `notificationText` from the returned `event` and `names`.

// Each item joins up to four names, so the page size is bounded.
const INBOX_LIST_MAX = 100;
// Past this the count is a floor; counting further would read every unread row.
const UNREAD_CAP = 100;

// Newest first. One row past the limit is read to learn whether more remain.
export const list = query({
  args: { limit: v.number() },
  handler: async (ctx, { limit }) => {
    const user = await requireUser(ctx);
    const clamped = Math.min(Math.max(Math.floor(limit), 1), INBOX_LIST_MAX);
    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(clamped + 1);
    const items = await Promise.all(
      rows.slice(0, clamped).map(async (row) => ({
        _id: row._id,
        _creationTime: row._creationTime,
        ...(row.readAt !== undefined && { readAt: row.readAt }),
        ...(row.competitionId !== undefined && { competitionId: row.competitionId }),
        event: row.event,
        names: await notificationNames(ctx, {
          ...(row.competitionId !== undefined && { competitionId: row.competitionId }),
          event: row.event,
        }),
      })),
    );
    return { items, hasMore: rows.length > clamped };
  },
});

// `capped` means there are at least `count` unread rows.
export const unreadCount = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_user_and_readAt", (q) => q.eq("userId", user._id).eq("readAt", undefined))
      .take(UNREAD_CAP);
    return { count: rows.length, capped: rows.length === UNREAD_CAP };
  },
});

// Ownership is checked before the already-read no-op, so another User's row
// refuses whatever its read state.
export const markRead = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, { notificationId }): Promise<null> => {
    const user = await requireUser(ctx);
    const row = await ctx.db.get(notificationId);
    if (row === null) return refuse("notFound");
    if (row.userId !== user._id) return refuse("forbidden");
    if (row.readAt !== undefined) return null;
    const at = Date.now();
    await ctx.db.patch(row._id, { readAt: at, updatedAt: at });
    return null;
  },
});

// Every Competition at once; the inbox has no per-Competition filter.
export const markAllRead = mutation({
  args: {},
  handler: async (ctx): Promise<null> => {
    const user = await requireUser(ctx);
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_user_and_readAt", (q) => q.eq("userId", user._id).eq("readAt", undefined))
      .collect();
    const at = Date.now();
    for (const row of unread) await ctx.db.patch(row._id, { readAt: at, updatedAt: at });
    return null;
  },
});
