import type { AuthConfig } from "convex/server";

// The Clerk Frontend API URL, set per deployment with `bunx convex env set`
// (not in .env.local).
export default {
  providers: [{ domain: process.env.CLERK_JWT_ISSUER_DOMAIN!, applicationID: "convex" }],
} satisfies AuthConfig;
