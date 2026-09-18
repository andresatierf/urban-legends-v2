import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Skeleton only. Tables follow CONTEXT.md; flesh out per ADR as features land.
export default defineSchema({
  competitions: defineTable({
    name: v.string(),
    status: v.union(
      v.literal("draft"),
      v.literal("registration"),
      v.literal("active"),
      v.literal("ended"),
    ),
  }),
});
