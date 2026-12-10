# Research: Clerk and Convex identity sync guidance

Resolves [#13](https://github.com/andresatierf/urban-legends-v2/issues/13) (part of map [#11](https://github.com/andresatierf/urban-legends-v2/issues/11)). Researched 2026-09-18 against primary sources only: Convex docs, Clerk docs, `@clerk/backend` 3.18.1 type definitions, Clerk's Backend API OpenAPI spec, `convex` 1.46.0 source, and Svix docs. The v1 implementation compared against is `../urban-legends/convex/users.ts` and `../urban-legends/convex/http.ts`.

## Summary

1. **Webhook, lazy upsert, or both.** Neither vendor prescribes one. Convex documents two ways and says only the webhook can store data not in the JWT; its webhook example ships a `current` query so the client can "determine whether the webhook already succeeded", i.e. it acknowledges the race but leaves it to the app. Clerk says webhook sync is eventually consistent, not guaranteed, and must be idempotent, and names "social features where users can see content posted by other users" as the case where syncing is justified, which is exactly our case (teams, rosters, reviewers). The map's settled decision (webhook as writer of record plus lazy upsert fallback) is consistent with both; the lazy upsert is the project's answer to the race Convex leaves open.
2. **Stable identifier.** The Clerk user id (`user_...`) is the `sub` claim of every Clerk session token, is `identity.subject` in Convex, and is `data.id` in every `user.*` webhook. It is the only identifier present on all three paths. `tokenIdentifier` is `sub` + `iss` and is identical across web and Expo (same Clerk instance, same Frontend API URL) but does not appear in webhooks and changes if the Clerk instance changes. Key the `users` table on `subject`, as Convex's own webhook example does. Do not call the column `externalId`: in Clerk, `external_id` means the reverse mapping (your id stored in Clerk).
3. **`user.deleted` payload.** `data` is `UserDeletedJSON`: `{ object: string; id?: string; slug?: string; deleted: boolean; external_id?: string }`. No name, email or image. The app must look the row up by `id` and scrub from its own copy; `id` is optional in the type, so the v1 guard stays.
4. **What the app must delete.** Clerk does not mandate anything. Its own words: the event "allows you to delete the user from your database or add a `deleted: true` flag". Deletions can originate outside the app (Dashboard, Backend API, or self-service in `<UserProfile />` when the "Allow users to delete their accounts" setting is on), so the webhook is the only signal the app gets. Clerk's DPA covers Clerk deleting its copy of Customer Personal Data within 90 days of contract termination, not per-user retention in our database.
5. **Verification.** Clerk webhooks are Svix (Standard Webhooks): headers `svix-id`, `svix-timestamp`, `svix-signature`, HMAC over the raw body with the `whsec_` endpoint secret, five-minute timestamp tolerance. Return 2xx or Svix retries on a fixed schedule for about 27 hours; `svix-id` is reused across retries and is the idempotency key; ordering is not guaranteed. Clerk now ships `verifyWebhook(request)` in `@clerk/backend/webhooks` reading `CLERK_WEBHOOK_SIGNING_SECRET`; Convex's docs still show the `svix` library and `CLERK_WEBHOOK_SECRET`. Either is fine; the checks are the same.

## 1. Webhook vs JWT lazy upsert vs both

### What Convex says

Convex, [Storing Users in the Convex Database](https://docs.convex.dev/auth/database-auth):

> There are two ways you can choose from for storing user information in your database (but only the second one allows storing information not contained in the JWT):
>
> 1. Have your app's client call a mutation that stores the information from the JWT available on `ctx.auth`
> 2. Implement a webhook and have your identity provider call it whenever user information changes

The page states no preference. The client-mutation example keys on `tokenIdentifier`; the webhook example keys on `subject`:

> In the examples below we will use the `subject` from the `ctx.auth.getUserIdentity()` to identify the user, which should be set to the Clerk user ID.

The webhook example's helper list shows Convex knows the first authenticated call can beat the webhook, and hands the problem to the client:

> `current` exposes the user information to the client, which will helps the client determine whether the webhook already succeeded

Its `deleteFromClerk` hard-deletes (`ctx.db.delete("users", user._id)`), which v1 copied. Convex, [Auth in Functions](https://docs.convex.dev/auth/functions-auth), on which JWT fields are available for a lazy upsert:

> The UserIdentity object returned by `getUserIdentity` is guaranteed to have `tokenIdentifier`, `subject` and `issuer` fields. Which other fields it will include depends on the identity provider used and the configuration of JWT tokens and OpenID scopes.

With Clerk, "Standard OIDC claims are surfaced as named fields (`subject`, `issuer`, `name`, `email`, and so on)", and the `fva` claim is dropped because it "would bust the query cache".

### What Clerk says

Clerk, [Sync Clerk data to your app with webhooks](https://clerk.com/docs/guides/development/webhooks/syncing):

> Webhook deliveries are not guaranteed and may occasionally fail due to problems like network issues, so your implementation should be prepared to handle retries and error scenarios. Additionally, syncing data via webhooks is eventually consistent, meaning there can be a delay between when a Clerk event (such as a user being created or updated) occurs and when the corresponding data is reflected in your database. If not managed carefully, this delay can introduce bugs and race conditions.

> If you can access the necessary data directly from the Clerk session token, you can achieve strong consistency while avoiding the overhead of maintaining a separate user table in your own database

> The most notable use case for syncing Clerk data is if your app has social features where users can see content posted by other users. This is because Clerk's frontend API only allows you to access information about the currently signed-in user. [...] While you can fetch other users' data using Clerk's backend API for each request, this is slow compared to a database lookup, and you risk hitting rate limits. In this case, it makes sense to store user data in your own database and sync it from Clerk.

On extra app-owned data (our timezone and locale):

> (Recommended) If it's more than 1.2KB, you could store only the extra user data in your own database. Store the user's Clerk ID as a column in the users table in your own database, and only store extra user data. When you need to access Clerk user data, access it directly from the Clerk session token. [...] Consider indexing the Clerk user ID column since it will be used frequently for lookups.

Clerk's example table for this is `id | clerk_id | birthday | country | bio`. The under-1.2KB alternative (Clerk metadata in the session token) is not queryable and does not help other users see a name or avatar, so it does not fit.

On the three events:

> `user.created`: Triggers when a new user registers in the app or is created via the Clerk Dashboard or Backend API. Listening to this event allows the initial insertion of user information in your database.
> `user.updated`: Triggers when user information is updated via Clerk components, the Clerk Dashboard, or Backend API. Listening to this event keeps data synced between Clerk and your external database. It is recommended to only sync what you need to simplify this process.
> `user.deleted`: Triggers when a user deletes their account, or their account is removed via the Clerk Dashboard or Backend API. Listening to this event allows you to delete the user from your database or add a `deleted: true` flag.

Clerk, [Webhooks overview](https://clerk.com/docs/guides/development/webhooks/overview):

> if you are onboarding a new user, you can't rely on the webhook delivery as part of that flow. Typically the delivery will happen quickly, but it's not guaranteed to be delivered immediately or at all.

### Reading for v2

- Other users need to see names and avatars (rosters, review queues, leaderboards), so a synced `users` table is the case Clerk explicitly endorses; JWT-only is out.
- Webhook alone leaves the first-call race that Convex's `current` helper exists to paper over, and Clerk says not to rely on delivery for onboarding. A lazy upsert from `identity.subject` / `name` / `email` / `pictureUrl` on the first authenticated mutation closes it without a client-side polling loop. Both approaches write the same Clerk-owned columns, keyed by the same id, so "both" is one upsert function with two callers.
- Clerk's "handle retries" and Svix's ordering caveats (section 5) mean the upsert must be idempotent and must not resurrect a soft-deleted row when a late `user.updated` arrives. `UserJSON.updated_at` is available on `user.created`/`user.updated` to drop stale updates.
- `deleteFromClerk` must stay reachable by Clerk id even after soft delete, so the index on the Clerk id must not be filtered by status.

## 2. Stable identifier across Clerk web and Expo SDKs

### The id itself

Clerk, [Session tokens](https://clerk.com/docs/guides/sessions/session-tokens), default claims:

> `sub` | subject | The ID of the current user of the session. | `user_123`
> `iss` | issuer | The Frontend API URL of your instance. | `https://clerk.your-site.com` for a production instance, `https://your-site.clerk.accounts.dev` for a development instance

Clerk, [Webhooks overview](https://clerk.com/docs/guides/development/webhooks/overview): "for `user.*` events, the payload will always be the User object", whose `id` is the same `user_...` value (example payload: `"id": "user_29w83sxmDNGwOuEthce5gg56FcC"`). Section 3 shows the same `id` on `user.deleted`.

### How Convex exposes it

Convex, [UserIdentity](https://docs.convex.dev/api/interfaces/server.UserIdentity):

> `tokenIdentifier`: A stable and globally unique string for this identity (i.e. no other user, even from a different identity provider, will have the same string.) JWT claim: `sub` + `iss`
> `subject`: Identifier for the end-user from the identity provider, not necessarily unique across different providers. JWT claim: `sub`
> `issuer`: The hostname of the identity provider used to authenticate this user. JWT claim: `iss`

Convex, [database-auth](https://docs.convex.dev/auth/database-auth), on choosing between them:

> Which field you use will determine how multiple providers interact, and how hard it will be to migrate to a different provider.

### Web and Expo are the same identity

Both SDKs talk to one Clerk application via its publishable key. Clerk, [Expo quickstart](https://clerk.com/docs/expo/getting-started/quickstart): `npx expo install @clerk/expo expo-secure-store ...`, then `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY={{pub_key}}` and `<ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>`. Same instance means same `iss`, same users, same `sub`. Clerk's Expo `useAuth()` exposes the same `userId` ([Read session and user data](https://clerk.com/docs/expo/guides/users/reading)).

`convex/react-clerk` (`convex` 1.46.0, `dist/esm/react-clerk/ConvexProviderWithClerk.js`) fetches the token identically on both platforms:

```js
if (sessionClaims?.aud === "convex") {
  return await getToken({ skipCache: forceRefreshToken });
} else {
  return await getToken({ template: "convex", skipCache: forceRefreshToken });
}
```

with the comment "Clerk's Expo useAuth hook is not memoized so we don't include getToken." Convex's [Debugging Authentication](https://docs.convex.dev/auth/debug): "make sure that the JWT token in Clerk is called `convex`, as that's the name `ConvexProviderWithClerk` uses to fetch the token!" Clerk's own [Convex integration guide](https://clerk.com/docs/guides/development/integrations/databases/convex) now activates this from the Dashboard: "the default audience (`aud`) claim required by Convex is pre-mapped."

Package note: npm marks `@clerk/clerk-expo` as deprecated ("Migrate to `@clerk/expo` by following the Core 3 upgrade guide"); `@clerk/expo` 4.x is current. The Convex Stack article on Expo predates this rename.

### Reading for v2

- Key `users` on `identity.subject` (the Clerk user id). It is the one value present in the JWT on web, the JWT on Expo, and `data.id` on every webhook. `tokenIdentifier` is not in webhooks and is bound to the Frontend API URL, so it cannot match a webhook to a row and would break on an instance move. Convex's webhook example makes the same choice.
- Trust `issuer` via `auth.config.ts` (Convex only accepts tokens whose `iss` matches a configured provider), not by storing it.
- Rename the column. Clerk's `User.externalId` is "The user's ID as used in your external systems. Must be unique across your instance", and `user.deleted` carries `external_id` with that meaning. v1's `externalId` for the Clerk id inverts Clerk's vocabulary; `clerkUserId` (or Clerk's own example `clerk_id`) is unambiguous.

## 3. Exact `user.deleted` payload

Types from `@clerk/backend` 3.18.1 (`dist/api/resources/Webhooks.d.ts`, `JSON.d.ts`), unchanged in shape since the 3.4.7 that v1 uses:

```ts
type Webhook<EvtType, Data> = {
  type: EvtType;
  object: "event";
  data: Data;
  event_attributes: { http_request: { client_ip: string; user_agent: string } };
};
export type UserWebhookEvent =
  | Webhook<"user.created" | "user.updated", UserJSON>
  | Webhook<"user.deleted", UserDeletedJSON>;

export interface DeletedObjectJSON {
  object: string;
  id?: string;
  slug?: string;
  deleted: boolean;
}
/**
 * User deletion webhook event payload that extends `DeletedObjectJSON`.
 * Includes the `external_id` field to identify the deleted user in external systems.
 * Used for `user.deleted` webhook events.
 */
export interface UserDeletedJSON extends DeletedObjectJSON {
  /** The external identifier associated with the deleted user, if one was set. */
  external_id?: string;
}
```

Clerk's Backend API OpenAPI spec (`clerk/openapi-specs`, `bapi/2024-10-01.yml`, `components.schemas.DeletedObject`) agrees: properties `object`, `id`, `slug`, `deleted`, `external_id`; required `object`, `deleted`; `additionalProperties: false`. The [Backend `DeletedObject`](https://clerk.com/docs/reference/backend/types/deleted-object) doc types `id` as `null | string`.

The envelope on the wire also carries `timestamp` (ms) and `instance_id` per the [overview](https://clerk.com/docs/guides/development/webhooks/overview). A `user.deleted` body therefore looks like:

```json
{
  "data": { "deleted": true, "id": "user_29w83sxmDNGwOuEthce5gg56FcC", "object": "user" },
  "event_attributes": { "http_request": { "client_ip": "...", "user_agent": "..." } },
  "instance_id": "ins_123",
  "object": "event",
  "timestamp": 1654012591835,
  "type": "user.deleted"
}
```

### Reading for v2

- The payload contains no profile fields, so "profile scrub" means overwriting our stored copy (name, email, imageUrl) after looking the row up by `data.id`; nothing in the event helps or hinders that.
- `id` is optional in both the type and the spec. Keep v1's "Missing user ID" guard, but return 200 rather than falling through silently so Svix does not retry an event that can never be processed.
- Nothing in the event says who deleted (user, Dashboard, API). If the audit fields want a `deletedBy`, it cannot be a `users` id here; it is a system actor.

## 4. Clerk's stance on what the app must delete after account deletion

Clerk prescribes nothing for app-side data. The only guidance is the sentence already quoted: `user.deleted` "allows you to delete the user from your database or add a `deleted: true` flag" ([syncing guide](https://clerk.com/docs/guides/development/webhooks/syncing)). Both are offered as equal options; the choice is the app's.

Deletion can be triggered on three paths, all of which fire the same event:

- Clerk Dashboard: [Users](https://clerk.com/docs/guides/users/managing) page, "Delete user". "Bulk deletion of users cannot currently be done through the Clerk Dashboard or programmatically."
- Backend API: [`deleteUser(userId)`](https://clerk.com/docs/reference/backend/user/delete-user), a wrapper around `DELETE /users/{user_id}`.
- Self-service: the Dashboard's "User model" section has "Allow users to delete their accounts" ([Sign-up and sign-in options](https://clerk.com/docs/guides/configure/auth-strategies/sign-up-sign-in-options)); the `User` object exposes `deleteSelfEnabled` ("Indicates whether the user can delete their own account") and `delete()` ("Deletes the current user") ([User object](https://clerk.com/docs/nextjs/reference/objects/user)); Clerk's [2023-06-23 changelog](https://clerk.com/changelog/2023-06-23) says the feature surfaces in `<UserProfile />` and "can be enabled through the Clerk Dashboard".

Retention on Clerk's side is contractual, not per-user. Clerk's [DPA](https://clerk.com/legal/dpa) section 9: Clerk shall "within 90 days of the termination or expiry of the Agreement, delete and use all reasonable efforts to procure the deletion of all other copies of Customer Personal Data processed by Clerk or any Sub-processors." Nothing in Clerk's docs sets a retention period for data the app holds about a deleted user, and no Clerk page asks the app to purge anything beyond what the app itself decides.

### Reading for v2

- The map's "soft-delete plus profile scrub, never hard delete" is one of the two options Clerk names and is not contradicted anywhere. Since `users` is referenced by `createdBy`, `reviewedBy`, ledger rows and role history, the flag option is the only one compatible with the ledger-as-sole-truth and audit-field conventions.
- Because self-service deletion is a Dashboard toggle, decide it explicitly: if it is on, users can delete themselves at any time, including mid-competition, and the webhook is the only notice the app gets. The cascade onto TeamMember, JoinRequest and Entry rows (map's "Not yet specified") has to be driven from the webhook handler, not from an in-app flow.
- After deletion Clerk issues no more tokens for that `sub`, so the lazy-upsert path never sees the user again; the only resurrection risk is a late `user.updated` webhook (section 5).

## 5. Webhook verification (Svix) requirements

Clerk, [overview](https://clerk.com/docs/guides/development/webhooks/overview): "Clerk uses Svix to send our webhooks." and "The payload should always be treated as unsafe until you validate the incoming webhook." Two protections are listed: "Verify the request signature [...] use Clerk's `verifyWebhook` helper" and, optionally, "Only accept requests coming from Svix's webhook IPs".

Mechanics, from Svix's [Why verify](https://docs.svix.com/receiving/verifying-payloads/why) and [How to verify](https://docs.svix.com/receiving/verifying-payloads/how):

- Headers `svix-id`, `svix-timestamp`, `svix-signature` (Standard Webhooks aliases `webhook-id`, `webhook-timestamp`, `webhook-signature`).
- "You need to use the raw request body when verifying webhooks, as the cryptographic signature is sensitive to even the slightest changes." Convex's `httpAction` gives a standard `Request`, so `await req.text()` before any JSON parsing, as v1 does.
- "Our libraries automatically reject webhooks with a timestamp that are more than five minutes away (past or future) from the current time."
- Secret: the endpoint's Signing Secret, prefix `whsec_`, copied from the Clerk Dashboard per endpoint ([Convex database-auth](https://docs.convex.dev/auth/database-auth); [Clerk syncing](https://clerk.com/docs/guides/development/webhooks/syncing)). Convex's docs store it as `CLERK_WEBHOOK_SECRET` and verify with `new Webhook(secret).verify(payloadString, svixHeaders)` from the `svix` package (v1 pattern). Clerk's current helper is [`verifyWebhook(request, { signingSecret? })`](https://clerk.com/docs/reference/backend/verify-webhook) from `@clerk/backend/webhooks`, defaulting to the `CLERK_WEBHOOK_SIGNING_SECRET` environment variable; it "Verifies the authenticity of a webhook request using Standard Webhooks" and returns a typed `WebhookEvent`. It takes a `Request`, so it should drop into a Convex `httpAction`; untested here.
- Response codes ([syncing](https://clerk.com/docs/guides/development/webhooks/syncing)): "If the route handler returns a 4xx or 5xx code, or no code at all, the webhook event will be retried. If the route handler returns a 2xx code, the event will be marked as successful, and retries will stop." Clerk's [debugging page](https://clerk.com/docs/guides/development/webhooks/debugging) notes a 400 "Usually indicates the verification failed".
- Retry schedule ([Svix retries](https://docs.svix.com/retries)): "Immediately, 5 seconds, 5 minutes, 30 minutes, 2 hours, 5 hours, 10 hours, 10 hours (in addition to the previous)". Failed messages can also be replayed manually from the Clerk Dashboard ([overview](https://clerk.com/docs/guides/development/webhooks/overview)).
- Idempotency ([Svix idempotency](https://docs.svix.com/idempotency)): "Svix includes a `webhook-id` header with every webhook request. That ID is unique per message but is reused across retries of the same message. Consumers can then use this identifier to ensure that they only process each event once".
- Ordering ([Svix FAQ](https://www.svix.com/resources/faq/webhook-disadvantages/)): "Ordering is not guaranteed either, because a retried event arrives after events that were created later." and "Anyone consuming webhooks has to make handlers idempotent, usually by storing event IDs (the `webhook-id` header under the Standard Webhooks specification) and dropping repeats."
- The route must be public: "Incoming webhook events don't contain auth information." ([syncing](https://clerk.com/docs/guides/development/webhooks/syncing)). Convex HTTP actions live on the `.convex.site` domain, not `.convex.cloud` ([database-auth](https://docs.convex.dev/auth/database-auth)).

### Reading for v2

- v1's `validateRequest` already meets the requirements (raw body, three headers, secret from env, 400 on failure). Switching to `verifyWebhook` is a convenience, not a correctness change; if adopted, rename the env var to Clerk's `CLERK_WEBHOOK_SIGNING_SECRET`.
- Because upserts are keyed on the Clerk id and are full overwrites of the Clerk-owned columns, they are naturally idempotent; a `svix-id` dedupe table is unnecessary for `users`. What is necessary is guarding against reordering: ignore `user.created`/`user.updated` whose `data.updated_at` is older than the stored `updatedAt`, and never clear a soft-delete on an update.
- Return 200 for unhandled or unmatchable events (unknown type, missing `id`, no row on delete) so Svix stops retrying; log them.

## Sources

Convex

- https://docs.convex.dev/auth/database-auth
- https://docs.convex.dev/auth/functions-auth
- https://docs.convex.dev/auth/clerk
- https://docs.convex.dev/auth/debug
- https://docs.convex.dev/api/interfaces/server.UserIdentity
- `convex@1.46.0` `dist/esm/react-clerk/ConvexProviderWithClerk.js` (unpkg)

Clerk

- https://clerk.com/docs/guides/development/webhooks/overview
- https://clerk.com/docs/guides/development/webhooks/syncing
- https://clerk.com/docs/guides/development/webhooks/debugging
- https://clerk.com/docs/reference/backend/verify-webhook
- https://clerk.com/docs/guides/development/clerk-environment-variables (Webhooks section)
- https://clerk.com/docs/guides/sessions/session-tokens
- https://clerk.com/docs/guides/development/integrations/databases/convex
- https://clerk.com/docs/expo/getting-started/quickstart
- https://clerk.com/docs/expo/guides/users/reading
- https://clerk.com/docs/guides/users/managing
- https://clerk.com/docs/reference/backend/user/delete-user
- https://clerk.com/docs/reference/backend/types/deleted-object
- https://clerk.com/docs/nextjs/reference/objects/user (`deleteSelfEnabled`, `externalId`, `delete()`)
- https://clerk.com/docs/guides/configure/auth-strategies/sign-up-sign-in-options (User model section)
- https://clerk.com/changelog/2023-06-23 (Self Service Delete)
- https://clerk.com/legal/dpa (section 9)
- `@clerk/backend@3.18.1` `dist/api/resources/{Webhooks,JSON}.d.ts` (unpkg); `@clerk/backend@3.4.7` in v1 `node_modules` for comparison
- `clerk/openapi-specs` `bapi/2024-10-01.yml`, `components.schemas.DeletedObject`
- npm registry metadata for `@clerk/clerk-expo` (deprecation notice) and `@clerk/expo`

Svix

- https://docs.svix.com/receiving/verifying-payloads/why
- https://docs.svix.com/receiving/verifying-payloads/how
- https://docs.svix.com/retries
- https://docs.svix.com/idempotency
- https://www.svix.com/resources/faq/webhook-disadvantages/
