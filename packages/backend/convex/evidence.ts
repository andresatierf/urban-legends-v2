import { EVIDENCE_MAX_BYTES, isEvidenceContentType } from "@urban-legends/domain";
import { v } from "convex/values";

import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";
import { callerGrants, require } from "./authority";
import { action, internalMutation, type MaybeEvent, mutation, query } from "./functions";
import { refuse } from "./refusals";
import { requireUser } from "./users";

// The image upload pipeline Entries and Missions share for Evidence. A client
// asks for an upload URL, posts the file, then registers the storage id; the
// registration is a `pendingUploads` row until a write consumes it as Evidence,
// and an hourly sweep deletes whatever is never consumed.

// The caller's live Team in a Competition and the Competition, for a write a
// TeamMember makes: `forbidden` without a live stint, `notFound` for a
// soft-deleted Team.
export async function callerTeam(ctx: MutationCtx & MaybeEvent, competitionId: Id<"competitions">) {
  const user = await requireUser(ctx);
  const { teamMember } = await callerGrants(ctx, user._id, competitionId);
  if (teamMember === undefined) return refuse("forbidden");
  ctx.event?.set({ team_id: teamMember.teamId });
  const team = await ctx.db.get("teams", teamMember.teamId);
  const competition = await ctx.db.get("competitions", competitionId);
  if (team === null || team.deletedAt !== undefined || competition === null)
    return refuse("notFound");
  return { user, team, competition };
}

// Only a live TeamMember of an `active` Competition may upload. Refusals run in
// order: Authority (a live stint in the Competition), `notFound` for a
// soft-deleted Team, `competitionEnded`, then `competitionNotActive`.
export const generateUploadUrl = mutation({
  args: { competitionId: v.id("competitions") },
  handler: async (ctx, { competitionId }): Promise<string> => {
    const { competition } = await callerTeam(ctx, competitionId);
    if (competition.status === "ended") refuse("competitionEnded");
    if (competition.status !== "active") refuse("competitionNotActive");

    return ctx.storage.generateUploadUrl();
  },
});

// Keeps an uploaded object as the caller's until a write consumes it. Anything
// that is not an accepted image type within the size limit is deleted on the
// spot, so it never reaches a viewer.
//
// An action, not a mutation: a refused mutation rolls back its writes, the
// object's deletion included. `admitUpload` commits the deletion first, and only
// then does the action refuse. Clients call it with `useAction`.
export const registerUpload = action({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }): Promise<null> => {
    // Only `admitUpload` can resolve the User; the session already names them.
    const identity = await ctx.auth.getUserIdentity();
    ctx.event.set({ user_id: identity?.subject });
    const admitted = await ctx.runMutation(internal.evidence.admitUpload, { storageId });
    if (!admitted) refuse("invalidUpload");
    return null;
  },
});

// Registers the object for the caller, or deletes it and reports false. The
// session refusals still throw, before anything is written or deleted.
export const admitUpload = internalMutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }): Promise<boolean> => {
    const user = await requireUser(ctx);
    const object = await ctx.db.system.get("_storage", storageId);
    if (object === null) return false;
    if (
      object.contentType === undefined ||
      !isEvidenceContentType(object.contentType) ||
      object.size > EVIDENCE_MAX_BYTES
    ) {
      await ctx.storage.delete(storageId);
      return false;
    }

    await ctx.db.insert("pendingUploads", { storageId, userId: user._id });
    return true;
  },
});

// Takes the caller's registered uploads for the Evidence rows a write is about
// to insert: each must be a `pendingUploads` row of `userId`'s, or the write is
// refused `invalidUpload`. The registrations are deleted and the storage ids
// returned in the order given. A User holds a handful of pending rows, so they
// are read through `by_user` rather than a storage index.
export async function consumeUploads(
  ctx: MutationCtx,
  userId: Id<"users">,
  storageIds: readonly Id<"_storage">[],
): Promise<Id<"_storage">[]> {
  const pending = await ctx.db
    .query("pendingUploads")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect();

  for (const storageId of storageIds) {
    const index = pending.findIndex((row) => row.storageId === storageId);
    if (index === -1) return refuse("invalidUpload");
    const [row] = pending.splice(index, 1);
    await ctx.db.delete("pendingUploads", row!._id);
  }
  return [...storageIds];
}

// The User deletion cascade's Storage part: deletes every upload the User
// registered but never attached, with its object, whatever its age.
export async function purgePendingUploads(ctx: MutationCtx, userId: Id<"users">): Promise<void> {
  const rows = await ctx.db
    .query("pendingUploads")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect();
  for (const row of rows) await deletePendingUpload(ctx, row);
}

// A pending row and its object. The object may already be gone; a pending row
// never owns Evidence.
async function deletePendingUpload(ctx: MutationCtx, row: Doc<"pendingUploads">) {
  if ((await ctx.db.system.get("_storage", row.storageId)) !== null) {
    await ctx.storage.delete(row.storageId);
  }
  await ctx.db.delete("pendingUploads", row._id);
}

// How long an upload may wait to be consumed before the sweep deletes it.
export const PENDING_UPLOAD_TTL_MS = 24 * 60 * 60 * 1000;
const SWEEP_BATCH = 100;

// The hourly orphan sweep (crons.ts): deletes registrations older than the TTL
// together with their objects, oldest first, a batch per transaction, and
// schedules itself again while a full batch came back.
export const sweepPendingUploads = internalMutation({
  args: {},
  handler: async (ctx): Promise<null> => {
    const cutoff = Date.now() - PENDING_UPLOAD_TTL_MS;
    const stale = await ctx.db
      .query("pendingUploads")
      .withIndex("by_creation_time", (q) => q.lt("_creationTime", cutoff))
      .take(SWEEP_BATCH);

    for (const row of stale) await deletePendingUpload(ctx, row);
    if (stale.length === SWEEP_BATCH) {
      await ctx.scheduler.runAfter(0, internal.evidence.sweepPendingUploads, {});
    }
    return null;
  },
});

// One item of Evidence at full size, for the viewer. Behind `viewEvidence` on
// the owner's Team: its members and anyone with a Competition role (or an
// Admin). A missing row is `notFound`, and so is one whose owner is gone.
export const url = query({
  args: { evidenceId: v.id("evidence") },
  handler: async (ctx, { evidenceId }): Promise<string | null> => {
    await requireUser(ctx);
    const evidence = await ctx.db.get("evidence", evidenceId);
    if (evidence === null) return refuse("notFound");
    const owner =
      evidence.owner.kind === "participation"
        ? await ctx.db.get("participations", evidence.owner.participationId)
        : await ctx.db.get("missionClaims", evidence.owner.missionClaimId);
    if (owner === null) return refuse("notFound");

    await require(ctx, "viewEvidence", { teamId: owner.teamId });
    return ctx.storage.getUrl(evidence.storageId);
  },
});
