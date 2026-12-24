import { type DeletedUser, displayName, isTimezone, membershipOf } from "@urban-legends/domain";
import { type Infer, v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import type { DatabaseReader, MutationCtx, QueryCtx } from "./_generated/server";
import { loadGrants } from "./authority";
import {
  internalMutation,
  type MaybeEvent,
  mutation,
  type ObservedMutationCtx,
  query,
} from "./functions";
import { deleteNotificationData } from "./notifications";
import { refuse } from "./refusals";
import { leaveEntriesOnDeletion } from "./entries";
import { leaveTeamsOnDeletion } from "./teams";

// The Clerk-owned columns of a `users` row. `clerkUpdatedAt` orders writes: the
// webhook passes Clerk's `updated_at` (ms), the lazy path always passes 0.
export const clerkProfile = v.object({
  clerkUserId: v.string(),
  email: v.optional(v.string()),
  firstName: v.optional(v.string()),
  lastName: v.optional(v.string()),
  imageUrl: v.optional(v.string()),
  clerkUpdatedAt: v.number(),
});

type ClerkProfile = Infer<typeof clerkProfile>;

type Session =
  | { kind: "signedOut" }
  | { kind: "provisioning" }
  | { kind: "deleted"; user: Doc<"users"> & { deletedAt: number } }
  | { kind: "signedIn"; user: Doc<"users"> };

export function findByClerkUserId(db: DatabaseReader, clerkUserId: string) {
  return db
    .query("users")
    .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
    .unique();
}

// A User as the role screens show them. competitionRoles and systemRoles share
// it.
export function userEntry({ _id, email, firstName, lastName }: Doc<"users">) {
  return {
    userId: _id,
    displayName: displayName({ email, firstName, lastName }),
    ...(email !== undefined && { email }),
  };
}

// The User search rule: the trimmed query, case-insensitively, as a substring of
// the display name or email. A blank query matches no one. Callers keep their
// own scan, cap and projection; competitionRoles.searchUsers and
// systemRoles.listUsers share this.
export function matchesUserQuery(user: Doc<"users">, query: string): boolean {
  const terms = searchTerms(user, query);
  if (terms === null) return false;
  return terms.name.includes(terms.needle) || (terms.email ?? "").includes(terms.needle);
}

// The invitee search rule, which any Captain can run: the trimmed query,
// case-insensitively, as a substring of the display name, or as the whole
// email. An email only ever matches exactly, so a Captain cannot probe
// addresses by fragment. A blank query matches no one.
export function matchesInviteeQuery(user: Doc<"users">, query: string): boolean {
  const terms = searchTerms(user, query);
  if (terms === null) return false;
  return terms.name.includes(terms.needle) || terms.email === terms.needle;
}

// Both search rules compare in lower case: the trimmed query against the
// display name and email. A blank query is null and matches no one.
function searchTerms(user: Doc<"users">, query: string) {
  const needle = query.trim().toLowerCase();
  if (needle === "") return null;
  const { email, firstName, lastName } = user;
  return {
    needle,
    name: displayName({ email, firstName, lastName }).toLowerCase(),
    email: email?.toLowerCase(),
  };
}

// The one writer of Clerk fields, shared by the webhook and the lazy path. A
// tombstone is never revived, and the deletion check runs before the timestamp
// check because a tombstone's `clerkUpdatedAt` is 0. Never touches `deletedAt`,
// `deletedBy`, `timezone` or `locale`.
async function upsertClerkUser(
  ctx: MutationCtx,
  profile: ClerkProfile,
): Promise<"deleted" | "signedIn"> {
  const stored = await findByClerkUserId(ctx.db, profile.clerkUserId);

  if (stored === null) {
    await ctx.db.insert("users", { ...profile, updatedAt: Date.now() });
    return "signedIn";
  }
  if (stored.deletedAt !== undefined) return "deleted";
  // Equal is applied: a replayed or lazy write at the same instant is harmless.
  if (stored.clerkUpdatedAt > profile.clerkUpdatedAt) return "signedIn";

  // Every Clerk field is named, so one Clerk has cleared is cleared here too.
  const { email, firstName, lastName, imageUrl, clerkUpdatedAt } = profile;
  await ctx.db.patch(stored._id, {
    email,
    firstName,
    lastName,
    imageUrl,
    clerkUpdatedAt,
    updatedAt: Date.now(),
  });
  return "signedIn";
}

// Never throws; `requireUser` and `viewer` both read the session through here.
export async function getSession(ctx: QueryCtx): Promise<Session> {
  const identity = await ctx.auth.getUserIdentity();
  if (identity === null) return { kind: "signedOut" };

  const user = await findByClerkUserId(ctx.db, identity.subject);
  if (user === null) return { kind: "provisioning" };

  const { deletedAt } = user;
  return deletedAt === undefined
    ? { kind: "signedIn", user }
    : { kind: "deleted", user: { ...user, deletedAt } };
}

// Resolves the caller's live row or refuses, and names them on the call's wide
// event. Never inserts: provisioning is `ensureCurrent`'s job.
export async function requireUser(ctx: QueryCtx & MaybeEvent): Promise<Doc<"users">> {
  const session = await getSession(ctx);
  if ("user" in session) ctx.event?.set({ user_id: session.user.clerkUserId });
  switch (session.kind) {
    case "signedOut":
      return refuse("unauthenticated");
    case "provisioning":
      return refuse("notProvisioned");
    case "deleted":
      return refuse("userDeleted");
    case "signedIn":
      return session.user;
  }
}

// Called by a client after sign-in, so the row exists before the webhook lands.
// Deliberately ignores the JWT's `updated_at` (seconds, a string) and passes 0,
// so any real webhook write wins.
export const ensureCurrent = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) return refuse("unauthenticated");

    const { subject, email, givenName, familyName, pictureUrl } = identity;
    ctx.event.set({ user_id: subject });
    return upsertClerkUser(ctx, {
      clerkUserId: subject,
      ...(email !== undefined && { email }),
      ...(givenName !== undefined && { firstName: givenName }),
      ...(familyName !== undefined && { lastName: familyName }),
      ...(pictureUrl !== undefined && { imageUrl: pictureUrl }),
      clerkUpdatedAt: 0,
    });
  },
});

// The Clerk webhook's write path; mapping Clerk's payload onto these args is the
// webhook's job.
export const upsertFromClerk = internalMutation({
  args: clerkProfile.fields,
  handler: async (ctx, profile) => {
    await upsertClerkUser(ctx, profile);
  },
});

// Revokes every live grant, whatever the Competition's status and even when the
// User is its last competition_manager. `revokedBy` stays absent: the system did it.
async function revokeRoles(ctx: MutationCtx, userId: Id<"users">, at: number) {
  const systemRoles = await ctx.db
    .query("systemRoles")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect();
  const competitionRoles = await ctx.db
    .query("competitionRoles")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect();

  for (const role of [...systemRoles, ...competitionRoles]) {
    if (role.revokedAt === undefined) {
      await ctx.db.patch(role._id, { revokedAt: at, updatedAt: at });
    }
  }
}

// The User deletion cascade, run once on the `deletedAt` absent → set transition
// with the deletion instant, per docs/storage-schema.md §User deletion cascade:
// Roles, Teams (TeamMember `leftAt`, captaincy handover, solo-Team soft-delete,
// JoinRequest cancellation), Entries (open Participations dropped, open Entries
// they created deleted, `pendingUploads` purged), then Notifications (delivery
// log, push token, preferences).
export async function onUserDeleted(ctx: ObservedMutationCtx, userId: Id<"users">, at: number) {
  await revokeRoles(ctx, userId, at);
  await leaveTeamsOnDeletion(ctx, userId, at);
  await leaveEntriesOnDeletion(ctx, userId);
  await deleteNotificationData(ctx, userId);
}

// The Clerk webhook's `user.deleted` path. An unknown id still leaves a
// tombstone, so a late `user.created` cannot resurrect the account. Sets only
// `deletedAt`/`updatedAt`: the profile scrub is a later change.
export const deleteFromClerk = internalMutation({
  args: { clerkUserId: v.string() },
  handler: async (ctx, { clerkUserId }): Promise<"deleted" | "tombstoned" | "alreadyDeleted"> => {
    const stored = await findByClerkUserId(ctx.db, clerkUserId);
    const at = Date.now();

    if (stored === null) {
      const id = await ctx.db.insert("users", {
        clerkUserId,
        clerkUpdatedAt: 0,
        deletedAt: at,
        updatedAt: at,
      });
      await onUserDeleted(ctx, id, at);
      return "tombstoned";
    }
    if (stored.deletedAt !== undefined) return "alreadyDeleted";

    await ctx.db.patch(stored._id, { deletedAt: at, updatedAt: at });
    await onUserDeleted(ctx, stored._id, at);
    return "deleted";
  },
});

// A User as shown beside something they did: the `UserIdentity` shape the
// clients render. A missing or deleted row is the Deleted User marker.
export function userIdentity(
  user: Doc<"users"> | null,
): DeletedUser | { displayName: string; imageUrl?: string } {
  if (user === null || user.deletedAt !== undefined) return { deleted: true };
  const { email, firstName, lastName, imageUrl } = user;
  return {
    displayName: displayName({ email, firstName, lastName }),
    ...(imageUrl !== undefined && { imageUrl }),
  };
}

// The client's view of who is signed in. `user` is set when signed in, leaving
// out the bookkeeping fields, and when deleted, as exactly the `{ deleted: true }`
// marker (no `_id`, name or avatar) so no profile field outlives the deletion. A
// signed-in caller also gets their live `grants`, so the client can ask `can`
// itself; with a `competitionId` they are scoped to it and name the caller's
// Membership there.
export const viewer = query({
  args: { competitionId: v.optional(v.id("competitions")) },
  handler: async (ctx, { competitionId }) => {
    const session = await getSession(ctx);
    if (session.kind === "signedOut" || session.kind === "provisioning") {
      return { session: session.kind, user: null };
    }
    if (session.kind === "deleted") {
      return { session: session.kind, user: displayName(session.user) };
    }

    const { _id, email, firstName, lastName, imageUrl, timezone, locale } = session.user;
    const grants = await loadGrants(ctx.db, _id, competitionId);
    const view = {
      session: session.kind,
      user: {
        _id,
        email,
        firstName,
        lastName,
        imageUrl,
        timezone,
        locale,
        displayName: displayName({ email, firstName, lastName }),
      },
      systemRoles: grants.systemRoles,
      grants,
    };
    if (competitionId === undefined) return view;

    const { teamMember, competitionRole } = grants;
    return {
      ...view,
      membership: membershipOf(grants),
      ...(teamMember !== undefined && { teamId: teamMember.teamId }),
      ...(competitionRole !== undefined && { competitionRole }),
    };
  },
});

// The only writer of `timezone` and `locale`. Omitted args are left as they are
// and a null timezone clears it. A timezone must be one of the domain's canonical
// `TIMEZONES`, so aliases such as "US/Eastern" are refused too.
export const updateProfile = mutation({
  args: {
    timezone: v.optional(v.union(v.string(), v.null())),
    locale: v.optional(v.union(v.literal("en"), v.literal("pt"))),
  },
  handler: async (ctx, { timezone, locale }) => {
    const user = await requireUser(ctx);
    if (typeof timezone === "string" && !isTimezone(timezone)) return refuse("invalidTimezone");

    // Convex's patch removes a field set to undefined, which is how null clears.
    const patch = {
      ...(timezone !== undefined && { timezone: timezone ?? undefined }),
      ...(locale !== undefined && { locale }),
    };
    if (Object.keys(patch).length === 0) return;

    await ctx.db.patch(user._id, { ...patch, updatedAt: Date.now() });
  },
});
