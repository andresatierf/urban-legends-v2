import { v } from "convex/values";

import { internalMutation } from "./_generated/server";
import { refuse } from "./refusals";
import { findByClerkUserId } from "./users";

// Makes the first Admin, since only an Admin may grant a SystemRole. Run by hand
// from the CLI once the User has signed in; refused once any live Admin exists,
// so it cannot be used to mint a second one.
export const bootstrapAdmin = internalMutation({
  args: { clerkUserId: v.string() },
  handler: async (ctx, { clerkUserId }) => {
    const user = await findByClerkUserId(ctx.db, clerkUserId);
    if (user === null) return refuse("notFound");
    if (user.deletedAt !== undefined) return refuse("userDeleted");

    const admins = await ctx.db
      .query("systemRoles")
      .withIndex("by_role", (q) => q.eq("role", "admin"))
      .collect();
    if (admins.some((row) => row.revokedAt === undefined)) return refuse("forbidden");

    return ctx.db.insert("systemRoles", {
      userId: user._id,
      role: "admin",
      createdBy: user._id,
      updatedAt: Date.now(),
    });
  },
});
