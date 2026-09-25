import { type Infer, v } from "convex/values";

import type { Doc } from "./_generated/dataModel";
import {
  type DatabaseReader,
  internalMutation,
  mutation,
  type MutationCtx,
  query,
  type QueryCtx,
} from "./_generated/server";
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

function findByClerkUserId(db: DatabaseReader, clerkUserId: string) {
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

// The client's view of who is signed in. `user` is set only when signed in and
// leaves out the bookkeeping fields. `competitionId` is accepted but unused
// until Grants scope to it.
export const viewer = query({
  args: { competitionId: v.optional(v.id("competitions")) },
  handler: async (ctx) => {
    const session = await getSession(ctx);
    if (session.kind !== "signedIn") return { session: session.kind, user: null };

    const { _id, email, firstName, lastName, imageUrl, timezone, locale } = session.user;
    return {
      session: session.kind,
      user: { _id, email, firstName, lastName, imageUrl, timezone, locale },
    };
  },
});
