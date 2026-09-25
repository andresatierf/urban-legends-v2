import { displayName, type TeamRole } from "@urban-legends/domain";
import { type Infer, v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import {
  type DatabaseReader,
  internalMutation,
  mutation,
  type MutationCtx,
  query,
  type QueryCtx,
} from "./_generated/server";
import { loadGrants } from "./authority";
import { refuse } from "./refusals";

// The Clerk-owned columns of a `users` row. `clerkUpdatedAt` orders writes: the
// webhook passes Clerk's `updated_at` (ms), the lazy path always passes 0.
const clerkProfile = v.object({
  clerkUserId: v.string(),
  email: v.optional(v.string()),
  firstName: v.optional(v.string()),
  lastName: v.optional(v.string()),
  imageUrl: v.optional(v.string()),
  clerkUpdatedAt: v.number(),
});

type ClerkProfile = Infer<typeof clerkProfile>;

export type Session =
  | { kind: "signedOut" }
  | { kind: "provisioning" }
  | { kind: "deleted"; user: Doc<"users"> }
  | { kind: "signedIn"; user: Doc<"users"> };

export function findByClerkUserId(db: DatabaseReader, clerkUserId: string) {
  return db
    .query("users")
    .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
    .unique();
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

  return user.deletedAt === undefined ? { kind: "signedIn", user } : { kind: "deleted", user };
}

// Resolves the caller's live row or refuses. Never inserts: provisioning is
// `ensureCurrent`'s job.
export async function requireUser(ctx: QueryCtx): Promise<Doc<"users">> {
  const session = await getSession(ctx);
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
// with the deletion instant. Later specs append their legs here, in order, per
// docs/storage-schema.md §User deletion cascade: Teams (TeamMember `leftAt`,
// captaincy handover, solo-Team soft-delete, JoinRequest cancellation), Entries
// (Participation drop, `pendingUploads` purge), Notifications (push token,
// delivery log, preferences).
export async function onUserDeleted(ctx: MutationCtx, userId: Id<"users">, at: number) {
  await revokeRoles(ctx, userId, at);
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

// A caller's standing in one Competition: no live TeamMember row is a
// Spectator, otherwise the row's role names it.
export type Membership = "spectator" | "player" | "captain";

const MEMBERSHIP: Record<TeamRole, Membership> = { member: "player", captain: "captain" };

// The client's view of who is signed in. `user` is set when signed in, leaving
// out the bookkeeping fields, and when deleted, as the placeholder name alone so
// no profile field outlives the deletion. A signed-in caller also gets their live
// `grants`, so the client can ask `can` itself; with a `competitionId` they are
// scoped to it and name the caller's Membership there.
export const viewer = query({
  args: { competitionId: v.optional(v.id("competitions")) },
  handler: async (ctx, { competitionId }) => {
    const session = await getSession(ctx);
    if (session.kind === "signedOut" || session.kind === "provisioning") {
      return { session: session.kind, user: null };
    }
    if (session.kind === "deleted") {
      return {
        session: session.kind,
        user: { _id: session.user._id, displayName: displayName(session.user) },
      };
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
        displayName: displayName(session.user),
      },
      systemRoles: grants.systemRoles,
      grants,
    };
    if (competitionId === undefined) return view;

    const { teamMember, competitionRole } = grants;
    const membership: Membership =
      teamMember === undefined ? "spectator" : MEMBERSHIP[teamMember.role];
    return {
      ...view,
      membership,
      ...(teamMember !== undefined && { teamId: teamMember.teamId }),
      ...(competitionRole !== undefined && { competitionRole }),
    };
  },
});

// Whether `zone` names an IANA zone. V8's Intl also accepts UTC offsets such as
// "+01:00", so those are rejected by hand. Intl is guarded per ADR-0009.
function isTimeZone(zone: string): boolean {
  if (typeof Intl === "undefined") return false;
  try {
    const resolved = new Intl.DateTimeFormat("en-US", { timeZone: zone }).resolvedOptions()
      .timeZone;
    return !resolved.startsWith("+") && !resolved.startsWith("-");
  } catch (error) {
    if (error instanceof RangeError) return false;
    throw error;
  }
}

// The only writer of `timezone` and `locale`. Omitted args are left as they are;
// the timezone is stored exactly as given.
export const updateProfile = mutation({
  args: {
    timezone: v.optional(v.string()),
    locale: v.optional(v.union(v.literal("en"), v.literal("pt"))),
  },
  handler: async (ctx, { timezone, locale }) => {
    const user = await requireUser(ctx);
    if (timezone !== undefined && !isTimeZone(timezone)) return refuse("invalidTimezone");

    const patch = {
      ...(timezone !== undefined && { timezone }),
      ...(locale !== undefined && { locale }),
    };
    if (Object.keys(patch).length === 0) return;

    await ctx.db.patch(user._id, { ...patch, updatedAt: Date.now() });
  },
});
