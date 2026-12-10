# Research: Convex Expo push notifications component

Resolves [#12](https://github.com/andresatierf/urban-legends-v2/issues/12), part of the
[v2 data model gaps map (#11)](https://github.com/andresatierf/urban-legends-v2/issues/11).
Researched 2026-09-18 against primary sources only: the component's GitHub source and
README, the npm registry, the Convex components directory, and Expo's push docs.

## TL;DR

- Package is `@convex-dev/expo-push-notifications`. npm `latest` is **0.3.1** (2026-01-23);
  a `0.4.1-beta.x` line is on `main` and published under the `beta` dist-tag (0.4.1-beta.3,
  2026-06-22). Peer dep `convex ^1.24.8`. [S1][S2]
- The component owns **exactly one Expo push token per `userId`** (`pushTokens.userId` is
  queried with `.unique()`; `recordToken` patches the existing row rather than inserting).
  **It does not support multiple devices per user.** Recording a second device's token
  silently replaces the first. [S3][S4]
- The component owns: `pushTokens`, `notifications` (its delivery log/queue), and internal
  scheduler state. It does **not** own the in-app notification, user preferences, per-device
  metadata, or fan-out. [S3]
- Sending is a **mutation** (`sendPushNotification` / `sendPushNotificationBatch`) that
  inserts one queue row per user and arms a scheduler; an internal **action** later POSTs
  batches of up to 100 to `exp.host`. Retries are exponential backoff (default 5 attempts,
  500 ms initial, capped at 15 min per message). [S4][S5][S6][S7]
- "Delivered" in the component means Expo returned an `ok` **ticket**; it never fetches
  push **receipts**, and it does not remove a token on `DeviceNotRegistered`. [S6][S8]

## The package

| Fact            | Value                                                                              | Source   |
| --------------- | ---------------------------------------------------------------------------------- | -------- |
| npm name        | `@convex-dev/expo-push-notifications`                                              | [S1]     |
| `latest`        | 0.3.1 (published 2026-01-23)                                                       | [S1]     |
| `beta`          | 0.4.1-beta.3 (published 2026-06-22); `main` `package.json` also reads 0.4.1-beta.3 | [S1][S2] |
| Peer dependency | `convex: ^1.24.8`                                                                  | [S1][S2] |
| Repo            | `github.com/get-convex/expo-push-notifications`                                    | [S1]     |
| Listed on       | convex.dev/components/push-notifications                                           | [S9]     |

The 0.4 line rewrote the internals (it now composes the `@convex-dev/workpool` and
`@convex-dev/rate-limiter` components and adds `segment`/`finalizedAt` scheduling fields),
but the **public API and the token model are the same in 0.3.1 and 0.4.x**. [S3][S10][S11]
Everything below that concerns tables or public functions is checked against both tags;
delivery-loop details cite `main` and note where 0.3.1 differs.

## What the component owns

Schema on `main` (0.4.1-beta.3), `src/component/schema.ts` [S3]:

```ts
notifications: {
  token: string,                      // the raw Expo push token, NOT userId
  metadata: NotificationFields,       // Expo message fields (title, body, data, ttl, ...)
  state: "awaiting_delivery" | "in_progress" | "delivered" | "needs_retry"
       | "failed" | "maybe_delivered" | "unable_to_deliver",
  numPreviousFailures: number,
  segment?: number, finalizedAt?: number, expoTicketId?: string, errorMessage?: string,
}  // indexes: token, state, [state, segment], finalizedAt

pushTokens: {
  userId: string,                     // opaque string; host chooses the type (default Id<"users">)
  token: string,
  notificationsPaused?: boolean,
}  // index: userId

nextBatchRun, lastOptions, config       // scheduler / runtime-config singletons
```

0.3.1 has the same `notifications` (minus `segment`/`finalizedAt`/`expoTicketId`/
`errorMessage`) and identical `pushTokens`; its scheduler state lives in `senders` and
`senderCoordinator` instead. [S10]

Key observations:

- `notifications.token` stores the **device token, not the user id**. The user link is only
  recoverable by joining through `pushTokens`; `getNotificationsForUser` does exactly that
  and returns `[]` if the user has no current token. If a user's token is replaced, their
  old delivery rows are orphaned from their perspective. [S4]
- `notifications` is a **delivery log for push only**. It carries the Expo payload and a
  delivery state; it has no read/unread state, no notification type, no link back to a
  domain entity. It is not the in-app notification the host renders.
- `metadata` is the Expo message request format minus `to` (which is filled from the
  token). `data` is `v.any()`; the total Expo payload must stay under 4 KiB. [S3][S8]
- Component functions accept `logLevel`; env is `EXPO_ACCESS_TOKEN` and `LOG_LEVEL`
  (0.4.x, via `defineComponent(..., { env })`). [S11]

## Multi-device per user: not supported

Straight from `src/component/public.ts` (identical logic in 0.3.1 and `main`) [S4]:

```ts
const existingToken = await ctx.db
  .query("pushTokens")
  .withIndex("userId", (q) => q.eq("userId", userId))
  .unique();
if (existingToken !== null) {
  await ctx.db.patch("pushTokens", existingToken._id, { token: pushToken });
  return;
}
await ctx.db.insert("pushTokens", { userId, token: pushToken });
```

- `.unique()` throws if two rows share a `userId`, so the component's own invariant is one
  row per user. `recordToken` upserts by user, overwriting the token. `removeToken`,
  `pause`/`unpause`, `getStatusForUser`, `sendPushNotification` all resolve the user to that
  single row. The client JSDoc for `recordTokenBatch` says the same: "if a token already
  exists for a user it is overwritten". [S4][S12]
- Expo tokens are **per device install** (`getExpoPushTokenAsync()` on each device), so a
  user with a phone and a tablet has two tokens. With this component, whichever device
  registered last wins; the other silently stops receiving pushes. [S8]
- `sendPushNotification({ userId })` therefore always produces **0 or 1** Expo message. There
  is no fan-out to several devices.

Workarounds if multi-device is wanted while still using the component:

1. **Synthetic user ids per device.** The `UserType` generic is any string. Pass
   `` `${userId}:${deviceId}` `` as the component's `userId`, keep the host's own
   `pushDevices` table mapping real user -> device ids, and call
   `sendPushNotificationBatch` with one entry per device. This works with the component's
   API as-is but makes `getNotificationsForUser`, pause, and status per-device, and pause
   state must be mirrored by the host. [S4][S12]
2. **Fork or wait.** The `pushTokens` table would need a `[userId, token]` index and
   `recordToken` / `send*` would need to iterate rather than `.unique()`. No such change is
   on `main` as of commit `082a1f9` (2026-07-30). [S2][S4]

## How sending works

All in `main` unless noted [S4][S5][S6][S7]:

1. **Enqueue: mutation.** `sendPushNotification` / `sendPushNotificationBatch` are Convex
   mutations (callable from a host mutation or action via `ctx.runMutation`). Per entry they
   look up the user's single token, then:
   - no token: throw `ConvexError({ code: "NoPushToken" })`, or return `null` when
     `allowUnregisteredTokens: true`;
   - `notificationsPaused`: return `null` and **drop** the notification (not queued, not
     retried later);
   - otherwise insert a `notifications` row in `awaiting_delivery` and return its id.
     The batch variant is a plain loop over the same handler in one transaction; it is a
     convenience, not a fan-out primitive. The host still supplies one `{userId,
     notification}` per recipient.
2. **Scheduler: mutation.** `ensureBatchRunScheduled` arms a single `nextBatchRun`
   scheduled function at the earliest pending 125 ms segment (with a 250 ms base delay so
   near-simultaneous sends coalesce). `makeBatch` pulls up to `BATCH_SIZE = 100` eligible
   rows (retries first), marks them `in_progress`, and enqueues an action on a
   `@convex-dev/workpool` (max parallelism 8). 0.3.1 instead ran a coordinator plus sender
   scheduled functions with the same 100 cap. [S5][S10]
3. **Send: internal action.** `callExpoPushApiWithBatch` POSTs the batch to
   `https://exp.host/--/api/v2/push/send` (`Authorization: Bearer $EXPO_ACCESS_TOKEN` if
   set), behind a fixed-window rate limiter of one call per 200 ms, 30 s timeout. [S6]
4. **Result mapping (`onPushComplete`).** Per ticket: `ok` -> `delivered` (ticket id
   stored); error `MessageRateExceeded` -> `needs_retry`; any other ticket error (including
   `DeviceNotRegistered`) -> `failed`, terminal, with `errorMessage` recorded. If the whole
   request failed after workpool retries -> every row `maybe_delivered` (terminal, never
   retried, to avoid double delivery). [S6][S7]
5. **Retries.** Request-level retries are handled by workpool with `retryAttempts` (default 5)
   and `initialBackoffMs` (default 500) from `lastOptions`, base 2. Message-level
   `needs_retry` is rescheduled with the same exponential schedule capped at 15 minutes;
   after `retryAttempts` failures the row becomes `unable_to_deliver`. [S5][S7]
6. **Not done by the component.** It never calls `/push/getReceipts`, so `delivered` means
   "Expo accepted the ticket", not "APNs/FCM delivered it". It never removes or flags a
   token on `DeviceNotRegistered`, although Expo's docs say to stop sending to that token.
   [S6][S8]

Observability the host can use: `getNotification(id)` (state + attempt count, subscribable
from a query), `getNotificationsForUser` (up to 1000 most recent, by current token only),
`getStatusForUser` (`{ hasToken, paused }`), `deleteNotificationsForUser`, `shutdown` /
`restart`. [S12]

## What the host app must still model

| Concern                                                        | Component                                                                     | Host must own                                                                                                                                                                           |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Which device tokens belong to a user                           | one `pushTokens` row per user                                                 | a `pushDevices`-style table if more than one device per user matters, plus the mapping to synthetic component ids (or accept last-device-wins)                                          |
| Device metadata (platform, app version, last seen, install id) | none; `pushTokens` is `{userId, token, paused?}`                              | yes, if wanted for debugging or pruning                                                                                                                                                 |
| Token lifecycle on logout / user soft-delete                   | `removeToken(userId)` deletes the single row                                  | calling it from the host's logout and user-deletion flows                                                                                                                               |
| Invalid-token cleanup                                          | none; `DeviceNotRegistered` lands as `state: "failed"` with `errorMessage`    | a periodic job that reads failed rows (via `getNotificationsForUser` or by fork) and calls `removeToken`, or simply re-`recordToken` on every app launch                                |
| In-app notification (the thing the user reads)                 | none                                                                          | the `notifications` table already planned in `docs/storage-schema.md`: type, typed payload, recipient, read state, links to domain rows                                                 |
| Notification-to-user fan-out ("everyone on team X")            | none; caller passes explicit `userId` list                                    | host resolves recipients, filters by preferences, then calls `sendPushNotificationBatch`                                                                                                |
| Preferences per category per channel                           | only a global per-user `notificationsPaused` (drops, does not defer)          | host `notificationPreferences`; decide per send whether to push at all; do not reuse component pause for category prefs                                                                 |
| Delivery status on the host row                                | component `notifications` id + state                                          | optionally store the returned component id (or null) on the host in-app row to surface push status; the id is a string from a foreign table so it cannot be `v.id()` in the host schema |
| Retention                                                      | `finalizedAt` exists "reserved for future GC" but no GC runs; rows accumulate | `deleteNotificationsForUser` on account deletion; otherwise nothing prunes the component's log                                                                                          |
| Naming collision                                               | component table is called `notifications` (in its own namespace)              | fine in Convex (component tables are isolated), but pick a host name that reads unambiguously in docs                                                                                   |

Practical consequence for the v2 model: the component is a **push delivery queue keyed by a
single token per user**, not a notification model. The host's `notifications` (in-app,
typed payload) and `notificationPreferences` tables from the charted decisions remain fully
necessary. Whether to add a host-owned `pushDevices` table hinges on whether "same
notification to a user across several devices" is a real 2025/2026 need; if not, the
component's last-device-wins behaviour is acceptable and the host stores nothing extra
beyond calling `recordToken` on app start and `removeToken` on logout/deletion.

## Sources

- [S1] npm registry, `https://registry.npmjs.org/@convex-dev/expo-push-notifications`
  (dist-tags `latest: 0.3.1`, `beta: 0.4.1-beta.3`; `time` for 0.3.1 = 2026-01-23,
  0.4.1-beta.3 = 2026-06-22; `peerDependencies.convex = ^1.24.8`).
- [S2] `https://github.com/get-convex/expo-push-notifications/blob/main/package.json`
  (`version: 0.4.1-beta.3`, deps `@convex-dev/rate-limiter ^0.3.0`, `@convex-dev/workpool
  ^0.4.0`); `main` head `082a1f9`, 2026-07-30.
- [S3] `https://github.com/get-convex/expo-push-notifications/blob/main/src/component/schema.ts`
- [S4] `https://github.com/get-convex/expo-push-notifications/blob/main/src/component/public.ts`
  (and the same file at tag `v0.3.1`; `recordPushNotificationToken`,
  `sendPushNotificationHandler`, `getNotificationsForUser`, pause/unpause, `getStatusForUser`).
- [S5] `https://github.com/get-convex/expo-push-notifications/blob/main/src/component/batch.ts`
  (`makeBatch`, `onPushComplete`, `POOL_MAX_PARALLELISM = 8`).
- [S6] `https://github.com/get-convex/expo-push-notifications/blob/main/src/component/expo.ts`
  (`callExpoPushApiWithBatch`, `isRetryableExpoTicketError`, rate limiter, timeout).
- [S7] `https://github.com/get-convex/expo-push-notifications/blob/main/src/component/shared.ts`
  and `notifs.ts` (`BATCH_SIZE = 100`, `SEGMENT_MS = 125`, `BASE_BATCH_DELAY = 250`,
  `EXPO_ONE_CALL_EVERY_MS = 200`, `MAX_MESSAGE_RETRY_DELAY_MS = 15 min`,
  `DEFAULT_RUNTIME_CONFIG = { initialBackoffMs: 500, retryAttempts: 5 }`, state machine).
- [S8] Expo, "Send notifications with the Expo Push Service",
  `https://docs.expo.dev/push-notifications/sending-notifications/` (endpoint, 100 messages
  per request, 600/s per project, ticket vs receipt phases, `DeviceNotRegistered` = stop
  sending to that token, 4096-byte payload cap, tokens are per device).
- [S9] Convex components directory, `https://www.convex.dev/components/push-notifications`
  ("batches up to 100 push notifications", retry with exponential backoff).
- [S10] `https://github.com/get-convex/expo-push-notifications/blob/v0.3.1/src/component/schema.ts`
  and `internal.ts` at the same tag (`senders`, `senderCoordinator`, same `pushTokens`,
  `MAX_NOTIFICATIONS_PER_SEND`).
- [S11] `https://github.com/get-convex/expo-push-notifications/blob/main/src/component/convex.config.ts`
  (`component.use(rateLimiter)`, `component.use(workpool, { name: "pushNotificationWorkpool" })`,
  env `EXPO_ACCESS_TOKEN`, `LOG_LEVEL`).
- [S12] `https://github.com/get-convex/expo-push-notifications/blob/main/src/client/index.ts`
  (`PushNotifications<UserType extends string = GenericId<"users">>`, method list and JSDoc)
  and `https://github.com/get-convex/expo-push-notifications/blob/v0.3.1/README.md`.
