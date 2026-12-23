# Research: Convex observability surface

Resolves [#343](https://github.com/andresatierf/urban-legends-v2/issues/343), part of the
[observability map (#342)](https://github.com/andresatierf/urban-legends-v2/issues/342).
Researched 2026-12-23 against primary sources only: docs.convex.dev, the Convex pricing
page, the Convex changelog (ship.convex.dev), and the type definitions and CHANGELOG of the
installed `convex` package (**1.46.0**, from the root catalog `^1.46.0`).

## TL;DR

- **Log streams and exception reporting are both Pro-only.** Professional costs **$25 per
  developer per month**. Free & Starter has neither. [S1][S2][S3]
- **Log stream destinations:** Axiom, Datadog, PostHog (OTLP logs, with an EU host option),
  and a generic signed **webhook** (a POST with a JSON array of events). [S1]
- **Our own JSON does not arrive as structured fields.** A `console` event's `message` is
  the object-inspect _string_ of the `console.log` arguments, so a wide event arrives as a
  quoted string that the sink must parse. Convex's own `function_execution` event _is_
  structured: function path and type, `execution_time_ms`, `status`, `error_message`,
  `request_id`, `run_reason` and `usage`. It carries **no caller identity**. [S1]
- **Exception reporting** goes to Sentry (also PostHog Error Tracking, and Datadog through
  the Sentry SDK). Events are tagged with the function name and type, `request_id`,
  `environment`, and `user` = **`tokenIdentifier`** for authenticated calls. These tags
  "cannot be overridden". [S2]
- **Built-in retention:** the dashboard Logs page keeps only "a short history" with no
  stated period, and logs "can be erased at any time". It is not a log store. [S4][S5]
- **Limits:** 32 KiB per log line. 256 log lines per query or mutation, 1,024 per action,
  and extra lines are dropped. The stream buffer holds 4,096 logs and is flushed every 5 s.
  Delivery is best-effort: events can be dropped under load or duplicated on retry. [S1][S6]
- **In-function metadata:** `ctx.meta.getFunctionMetadata()` gives the name, type and
  visibility. `ctx.meta.getRequestMetadata()` gives `requestId`, IP, user agent,
  `scheduledFunctionId` and the raw JWT, but **only in mutations and actions, not in
  queries**. `ctx.auth.getUserIdentity()` gives the identity. Duration and outcome have to
  be measured by our own wrapper. [S7][S8]
- **EU residency:** an EU region **`aws-eu-west-1` (Ireland)** exists on **all plans,
  including free** (since 2026-02-06). It is billed at **1.3x**. A deployment's region
  **cannot be changed**: moving one means creating a new deployment and exporting and
  importing the data. [S3][S9][S10]

## Plans and cost

| Capability                          | Free & Starter | Professional ($25/dev/mo) | Source   |
| ----------------------------------- | -------------- | ------------------------- | -------- |
| Dashboard Logs page (short history) | yes            | yes                       | [S4]     |
| Health & Insights dashboard         | yes            | yes                       | [S3]     |
| Log streams                         | **no**         | yes                       | [S1][S3] |
| Exception reporting (Sentry etc.)   | **no**         | yes                       | [S2][S3] |
| Audit log (`log.audit`)             | no             | "standard built-in"       | [S3][S8] |
| Selectable region (EU)              | yes            | yes                       | [S3][S9] |
| Function calls included             | 1M (hard cap)  | 25M, then $2/1M (US)      | [S3]     |

The `log.audit()` API in `convex/server` is documented in the package as "only available for
Convex Enterprise" [S8]. The pricing page lists a "standard built-in" audit log on Pro [S3].
It is not a general logging channel either way.

EU West usage is priced at 1.3x: Starter overage is $2.86/1M calls and Professional
overage is $2.60/1M [S3].

## Log streams

Destinations: **Axiom** (dataset, API key, optional attributes), **Datadog** (site, API key,
`ddtags`), **PostHog** (OTLP log ingestion; the host defaults to `https://us.i.posthog.com`
and can be set to `https://eu.i.posthog.com` or a self-hosted URL), and **Webhook** (a POST
with a JSON array of events, signed with HMAC-SHA256 in `x-webhook-signature`; you should
check that `timestamp` is recent to block replays) [S1]. The docs do not mention an Axiom EU
endpoint or list the Datadog sites [S1].

Every event has `topic`, `timestamp` (ms) and a `convex` object holding `deployment_name`,
`deployment_type`, `project_name` and `project_slug` [S1].

Topics: `console`, `function_execution`, `audit_log`, `concurrency_stats`,
`scheduler_stats`, `current_storage_usage`, `storage_api_bandwidth`, `ai_gateway_usage`,
`s3_export_stats` and `verification` [S1].

- **`function_execution`** has `function` {`type`, `path` such as `"dir/file:fn"`, `runtime`,
  `cached`, `request_id`}, `execution_time_ms`, `user_execution_time_ms`, `status`
  (`success`/`failure`), `error_message` (with the stack), `mutation_retry_count`,
  `occ_info`, `scheduler_info.job_id`, `run_reason` (`webSocket`, `httpApi`, `cron`,
  `scheduler`, ...) and `usage` (DB bytes and documents read and written, args and return
  bytes, and so on) [S1]. Convex emits it **automatically for every call**, so it is a free
  platform-level wide event, but it has **no identity and no business context** [S1].
- **`console`** has `function` (as above), `log_level`, `message`, `is_truncated` and
  `system_code` [S1]. **`message` is an object-inspect string**: the docs' own example is
  `console.log("Sent message!")` → `"message": "'Sent message!'"` [S1]. A
  `console.log(JSON.stringify(event))` therefore arrives as a quoted JSON string inside
  `message`. Each sink (an Axiom or Datadog pipeline, or a webhook receiver) has to unquote
  and parse it before the fields can be queried. The docs do not say how several arguments
  are joined [S1].
- **Joining the two:** both events carry `function.request_id`, so our wide event can be
  joined to Convex's `function_execution` (duration, outcome, usage) on `request_id` [S1].
- **Delivery** is best-effort: events are buffered in memory and sent in batches, they can be
  dropped "if ingestion throughput is too high", and retries can duplicate them [S1]. Log
  streams created before 2024-05-23 use a legacy format [S1].

## Exception reporting

Configured per deployment under Deployment Settings → Integrations. Sentry needs a DSN and
optional extra tags, and the Sentry project's platform should be set to Node.js [S2].
Destinations are Sentry, PostHog Error Tracking, and Datadog Error Tracking (through the
Sentry SDK) [S2]. Tags set by Convex, which "cannot be overridden": `func`, `func_type`,
`func_runtime`, `request_id`, `server_name` (the deployment), `environment`
(prod/dev/preview) and `user` = the `tokenIdentifier` of an authenticated caller [S2].
Events take about 1-2 minutes to arrive, and the advanced customization of the Sentry SDK
(such as `beforeSend` scrubbing) is not supported [S2].

**GDPR note:** `tokenIdentifier` is built from the JWT `iss` and `sub` claims, which are the
Clerk issuer plus the Clerk user id [S11]. That is in line with the map's "Clerk user ids only" rule, but we
cannot scrub it. The docs say nothing on whether an EU Sentry DSN (`*.ingest.de.sentry.io`)
is accepted. A DSN embeds its host, so it should work, but this is **unverified** [S2].

## Getting name, duration, outcome and identity into our own event

From `convex/server` 1.46.0 [S7][S8]:

| Need                  | Query                                                           | Mutation / action                                    |
| --------------------- | --------------------------------------------------------------- | ---------------------------------------------------- |
| Function name, type   | `ctx.meta.getFunctionMetadata()`                                | same (`name`, `componentPath`, `type`, `visibility`) |
| Request id            | **not available**                                               | `ctx.meta.getRequestMetadata().requestId`            |
| Scheduled job id      | n/a                                                             | `getRequestMetadata().scheduledFunctionId`           |
| Caller identity       | `ctx.auth.getUserIdentity()`                                    | same (`subject` = Clerk user id, `tokenIdentifier`)  |
| Deployment and region | `ctx.meta.getDeploymentMetadata()`                              | same (`name`, `region`, `class`)                     |
| Duration, outcome     | wrap the handler: `Date.now()` before and after, plus try/catch | same                                                 |
| Transaction headroom  | `ctx.meta.getTransactionMetrics()`                              | mutations only                                       |

Introduced in: `ctx.meta` with `getFunctionMetadata` and `getTransactionMetrics` in 1.36.0,
`getDeploymentMetadata` in 1.37.0, `getRequestMetadata` (mutations and actions) in 1.38.0,
`scheduledFunctionId` in 1.42.0, and `authToken` in 1.42.2 [S7].

Caveats for the wide-event design:

- Time does not advance inside a query or mutation, so the duration measured in a wrapper is
  only reliable in actions. The authoritative duration is `execution_time_ms` on the
  `function_execution` stream event (Pro) [S1]. _(This is an inference from Convex's
  deterministic runtime, and needs a spike to confirm.)_
- Queries have no `requestId` in `ctx.meta`, so a query's wide event can only be joined to
  `function_execution` on the stream side, where `request_id` is on both events [S1][S8].
- A mutation that throws is rolled back, but its `console` output is still logged (the
  dashboard shows logs for failed executions) [S4]. Emitting the wide event from a
  `finally` block in a custom-function wrapper is therefore viable.
- Each `console.log` line is capped at 32 KiB, and there are 256 lines per query or mutation
  [S6]. One canonical line per call fits easily.
- Queries and mutations cannot `fetch`, so on the **free plan** the only way to ship events
  off Convex is to schedule an action that POSTs them, which costs an extra function call
  per batch. Otherwise we rely on the dashboard and `npx convex logs` [S5][S6].

## Built-in retention

The dashboard Logs page "provides a short history of recent function logs" and "is not a
complete historical view". Each entry shows the time, request id, outcome, function, duration
(excluding network latency) and the log lines, and the page can be filtered by function,
status, severity and request id [S4]. The debugging docs add that the backend "only preserves
a limited number of logs" and that these "can be erased at any time" during maintenance,
and they point to log streams for history [S5]. No period or count is published anywhere
[S3][S4][S5][S6]. In production, logs are **not** sent to the client [S5].

## EU data residency

- Regions: `aws-us-east-1` (standard), and `aws-eu-west-1` (Ireland), `aws-ap-southeast-2`
  and `aws-ca-central-1`, which are billed at 1.3x [S9]. The EU region launched on
  2026-02-06 and is available "on all plans, including free" [S10].
- "All infrastructure powering your deployment will be hosted in the selected region." [S9]
  The docs do not cover the dashboard and control plane, or backups and logs held outside
  the deployment. The DPA and subprocessor list need checking separately.
- A region is chosen when a deployment is created (in the dashboard, with
  `npx convex deployment create --region eu`, or through the Management API). A team default
  can be set. **An existing deployment's region cannot be changed**: you create a new
  deployment and export and import the data [S9].
- **Action for us:** the current dev deployment's region was not verified here.
  `ctx.meta.getDeploymentMetadata().region` or the dashboard will show it. If it is US, the
  production deployment must be created in `eu` from the start.
- Data that leaves Convex goes wherever we stream it. To keep it in the EU, use PostHog
  `eu.i.posthog.com` [S1], a Sentry EU DSN, a Datadog EU site, or an Axiom EU dataset. Only
  the PostHog EU host is documented by Convex.

## Implications for the wide-event decision (for #342)

1. **Free tier:** Convex has no export path. A wide event via `console.log` lands only in the
   short-lived dashboard history. Errors reach no external tracker unless we report them
   ourselves from an action.
2. **Pro ($25/dev/mo):** emit one `console.log(JSON.stringify(event))` per call from a
   custom-function wrapper, stream to PostHog EU (or a webhook), parse `message` at the sink,
   and join to `function_execution` on `request_id` for duration, outcome and usage. Tail
   sampling would have to happen at the sink or in our wrapper, because Convex streams
   everything.

## Sources

- [S1] Log streams: https://docs.convex.dev/production/integrations/log-streams/
- [S2] Exception reporting: https://docs.convex.dev/production/integrations/exception-reporting
- [S3] Pricing: https://www.convex.dev/pricing
- [S4] Dashboard logs: https://docs.convex.dev/dashboard/deployments/logs
- [S5] Debugging: https://docs.convex.dev/functions/debugging
- [S6] Limits: https://docs.convex.dev/production/state/limits
- [S7] `convex` 1.46.0 `CHANGELOG.md` (installed package; entries 1.36.0-1.42.2)
- [S8] `convex` 1.46.0 types: `dist/esm-types/server/meta.d.ts`, `log.d.ts`, `logVars.d.ts`;
  reference https://docs.convex.dev/api/interfaces/server.MutationMeta
- [S9] Regions: https://docs.convex.dev/production/regions
- [S10] Changelog, EU region hosting (2026-02-06): https://ship.convex.dev/changelog/eu-region-hosting-dublin
- [S11] `convex` 1.46.0 types: `dist/esm-types/server/authentication.d.ts` (`UserIdentity`)
