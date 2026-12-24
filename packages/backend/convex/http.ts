import type { UserJSON } from "@clerk/backend";
import { verifyWebhook, type WebhookEvent } from "@clerk/backend/webhooks";
import { httpRouter } from "convex/server";

import { internal } from "./_generated/api";
import { httpAction } from "./functions";

const http = httpRouter();

// Clerk's nulls become absent fields: the profile validators reject null.
function present(value: string | null | undefined) {
  return value === null || value === undefined || value === "" ? undefined : value;
}

function toClerkProfile(data: UserJSON) {
  const email = data.email_addresses.find(
    (address) => address.id === data.primary_email_address_id,
  )?.email_address;
  const firstName = present(data.first_name);
  const lastName = present(data.last_name);
  const imageUrl = present(data.image_url);
  return {
    clerkUserId: data.id,
    ...(email !== undefined && { email }),
    ...(firstName !== undefined && { firstName }),
    ...(lastName !== undefined && { lastName }),
    ...(imageUrl !== undefined && { imageUrl }),
    clerkUpdatedAt: data.updated_at,
  };
}

// Clerk's user sync. Every verified event is acknowledged with 200, even one
// that is ignored, so Svix stops retrying; only a failed verification is a 400.
// No `svix-id` dedupe: the keyed upsert and the deletion transition guard
// already make a retry harmless.
http.route({
  path: "/clerk-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    let event: WebhookEvent;
    try {
      // Reads the raw body itself, so nothing may consume it first. An unset
      // secret is passed as "", which verifyWebhook refuses, rather than left
      // for its own environment lookup.
      event = await verifyWebhook(request, {
        signingSecret: process.env.CLERK_WEBHOOK_SIGNING_SECRET ?? "",
      });
    } catch (error) {
      console.warn("Clerk webhook verification failed", error);
      return new Response(null, { status: 400 });
    }

    ctx.event.set({ webhook_type: event.type });

    switch (event.type) {
      case "user.created":
      case "user.updated": {
        if (!event.data.id) {
          console.warn(`Clerk ${event.type} without data.id ignored`);
          break;
        }
        await ctx.runMutation(internal.users.upsertFromClerk, {
          ...toClerkProfile(event.data),
          _trigger: "http",
        });
        break;
      }
      case "user.deleted": {
        const clerkUserId = event.data.id;
        if (!clerkUserId) {
          console.warn("Clerk user.deleted without data.id ignored");
          break;
        }
        const outcome = await ctx.runMutation(internal.users.deleteFromClerk, {
          clerkUserId,
          _trigger: "http",
        });
        if (outcome === "alreadyDeleted") {
          console.warn(`Clerk user.deleted for already-deleted ${clerkUserId} ignored`);
        }
        break;
      }
      default:
        console.warn(`Clerk ${event.type} webhook ignored`);
    }
    return new Response(null, { status: 200 });
  }),
});

export default http;
