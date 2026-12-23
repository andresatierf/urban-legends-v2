# Research: observability vendor fit under EU residency

Resolves [#344](https://github.com/andresatierf/urban-legends-v2/issues/344), part of the
[observability map (#342)](https://github.com/andresatierf/urban-legends-v2/issues/342).
Researched 2026-12-23 against vendor docs and pricing pages (sentry.io, posthog.com,
axiom.co, betterstack.com, signoz.io, docs.convex.dev, convex.dev), the
`getsentry/sentry-react-native` CHANGELOG and the npm registry. Our pinned versions:
`expo@~57.0.23`, `react-native@0.86.3`, `@tanstack/react-start@1.168.56` (lockfile),
`convex@1.46.0`. Sources are numbered [S#] at the end.

## TL;DR

- **Both Sentry and PostHog have a Frankfurt (AWS eu-central-1) region, chosen once at
  org/account creation and not changeable.** Both keep account/org metadata in the US;
  Sentry also keeps cron check-ins in the US and may store uptime-check data anywhere. [S1][S6]
- **The biggest constraint is Convex, not the vendors.** Log streams (Axiom, Datadog,
  PostHog, webhook) and Sentry exception reporting are **Convex Pro only** ($25 per
  developer/month). On the Free plan, every backend signal must be emitted from our own
  code, and only mutations and actions can do that (via `ctx.scheduler`); queries cannot.
  [S10][S11][S12][S13]
- **Sentry free (Developer):** 5k errors, 50 replays, 5 GB logs, 5M spans, 1 uptime + 1 cron
  monitor, **1 seat**, 30-day lookback; EU residency is listed for the free plan. [S2]
- **PostHog free:** 1M events, 5k web + 2.5k mobile replays, 100k exceptions, 10 GB logs,
  1M flag requests, unlimited seats, **1 project**, 1-year retention (logs: 14 days). [S7][S8]
- **SDKs:** `@sentry/react-native` 8.x supports Expo (SDK ≥50) and already ships RN 0.86
  fixes (8.25.0); `posthog-react-native` 5.x supports Expo incl. mobile replay (dev build,
  needs `@posthog/react-native-plugin`). On web, `@sentry/tanstackstart-react` wants
  `@tanstack/react-start` ≥1.169.0 and server pieces we do not run, so client-only web
  should use `@sentry/react` + `posthog-js`. Convex: `@posthog/convex` component (works on
  Free); no Sentry SDK for the Convex runtime. [S3][S4][S5][S9][S14]
- **PostHog can hold the wide events**: either as anonymous events (`$process_person_profile:
  false`, counted in the 1M free events, 1-year retention, SQL/HogQL over ClickHouse) sent
  by `@posthog/convex`, or as PostHog Logs (10 GB free, 14 days) via OTLP. The Convex
  PostHog log stream (Pro) targets `eu.i.posthog.com` explicitly. [S10][S15][S16][S28]
- **Alternatives:** Axiom (500 GB free, 30 days, APL, native Convex log-stream dashboard)
  but **EU edge regions are not on the free Personal plan** and the Convex Axiom
  destination has no region setting [S13]. Better Stack (Germany region, ClickHouse SQL) free is
  3 GB / **3 days** and framed for personal projects. SigNoz (ClickHouse, EU) has no free
  cloud tier ($49/mo min). [S17][S18][S19][S20][S21]
- **Fit:** Sentry EU for errors (web + mobile), PostHog EU for analytics, replay, and the
  backend wide events on Free. Revisit Axiom/PostHog log streams only if Convex Pro is bought.

## 1. EU regions

|                | Sentry                                                                                                                                                                    | PostHog                                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| EU location    | Frankfurt, Germany [S1]                                                                                                                                                   | AWS eu-central-1, Frankfurt [S6]                                                                         |
| Chosen         | At org creation; "can't be changed", only by creating a new org; no data migration [S1]                                                                                   | Per account; each account belongs to one region [S6]                                                     |
| Free plan      | Data residency "Yes" on Developer [S2]                                                                                                                                    | Same price as US; chosen at sign-up [S6][S7]                                                             |
| In region      | Errors, spans, profiles, logs, metrics, release health, releases + source maps, replays [S1]                                                                              | Event data (EU cloud) [S6]                                                                               |
| Outside region | US: user accounts, org settings, project metadata, DSN keys, cron check-ins, audit logs, usage data. Uptime checks "may be stored outside your selected data region" [S1] | PostHog says some processing can occur outside the EU; the data-storage doc does not list the cases [S6] |
| Hosts          | API `de.sentry.io` [S1]                                                                                                                                                   | App `eu.posthog.com`, ingest `https://eu.i.posthog.com` (SDKs default to US) [S9]                        |

Implication for "no PII": DSN keys and project metadata in the US are not personal data, but
Sentry cron check-ins and uptime checks leave the EU region, so if we use those, payloads must
carry nothing personal (they do not by default).

## 2. Free-tier limits

**Sentry Developer (free)** [S2]: errors 5,000/mo; spans 5M; session replays **50**; logs 5 GB;
attachments 1 GB; 1 uptime monitor; 1 cron monitor; **1 user**; "30-day lookback". Logs query
window on Developer is 7 days [S22].

**PostHog (free)** [S7][S8]: product analytics 1,000,000 events/mo; session replay 5,000 web and
2,500 mobile recordings/mo; error tracking 100,000 exceptions/mo; logs 10 GB/mo (default
retention 14 days; custom retention $0.05/GB-month); feature flags 1,000,000 requests; data
warehouse 1M rows; **1 project** (paid: 6); 1-year data retention; unlimited team members.
Overage (if a billing limit is lifted): $0.00005/event, $0.005/web recording, $0.01/mobile
recording, $0.25/GB logs.

Notes:

- Sentry's single seat is the tightest limit for a team; PostHog has none.
- PostHog's 1 project on free means dev and prod cannot be separate projects without paying;
  environments must be separated by a property (e.g. `environment`) or a second org.
- Sentry's 50 replays/month only supports error-triggered replays
  (`replaysSessionSampleRate: 0`, `replaysOnErrorSampleRate: 1.0`), not general sampling.

## 3. SDK support

### Mobile: Expo 57 / React Native 0.86

- **Sentry**: `@sentry/react-native` (latest 8.40.2, peer `expo >=49`, `react-native >=0.65`).
  The Expo guide requires SDK ≥50 and uses the `@sentry/react-native/expo` config plugin plus
  `getSentryExpoConfig` in Metro; source maps upload during EAS builds with `SENTRY_AUTH_TOKEN`
  as an EAS env var. [S3][S14] The CHANGELOG has RN 0.86-specific fixes in 8.25.0 ("Prevent
  silently dropped logs and spans on iOS with React Native >= 0.86") and Expo SDK 56
  `expo/fetch` support in 8.14.0, so RN 0.86 is actively supported. [S4] The Expo example sets
  `sendDefaultPii: true`; we must leave it `false` (IP, cookies, user). [S3]
- **PostHog**: `posthog-react-native` (latest 5.6.0) "runs in iOS and Android apps, including
  Expo apps", with Expo peer deps (`expo-application`, `expo-device`, `expo-file-system`,
  `expo-localization`, `react-native-svg`). Session replay is iOS/Android only and needs
  `@posthog/react-native-plugin` (a native module, so a dev build, not Expo Go). It also has
  error tracking (`captureException`, `PostHogErrorBoundary`, native crashes via the plugin)
  and a logs API (`posthog.logger.info()` etc.). With expo-router, disable `captureScreens`
  and call `posthog.screen()` manually. Set `host: 'https://eu.i.posthog.com'`. [S9][S14]

### Web: TanStack Start, client-side only (ADR-0010)

- **Sentry**: the TanStack Start SDK `@sentry/tanstackstart-react` requires
  `@tanstack/react-start` ≥1.169.0 (we lock 1.168.56) and its setup adds server init,
  `wrapFetchWithSentry` in `src/server.ts`, and global request/function middleware. The docs do
  not cover SPA/client-only mode. [S5] Since we render client-side only, the lighter fit is
  `@sentry/react` initialised in the client entry with
  `tanstackRouterBrowserTracingIntegration(router)` (the integration the Start SDK itself adds
  client-side) and the Sentry Vite plugin for source maps. _Inference: the server half would be
  dead weight; verify the integration export on `@sentry/react` when building._
- Web replay defaults are privacy-first: `maskAllText`, `maskAllInputs`, `blockAllMedia` all
  `true`; network bodies opt-in. [S23]
- **PostHog**: `posthog-js` is framework-agnostic and runs in the browser; client-only rendering
  avoids any SSR concerns. Set `api_host: 'https://eu.i.posthog.com'`.

### Backend: Convex

- **Sentry**: Convex's built-in Sentry exception reporting takes a DSN, sets the project platform
  to Node.js, and auto-tags `func`, `request_id`, `user` (= `tokenIdentifier`, i.e. the Clerk
  issuer + user id), `func_type`, `func_runtime`, `server_name`, `environment`. It is **Pro
  only**. [S11] There is no Sentry SDK for the Convex runtime in Sentry's docs; Sentry suggests
  log drains for platforms where the SDK cannot be installed. [S22]
- **PostHog**: `@posthog/convex@2` (needs Convex ≥1.39) is a Convex component; `capture`,
  `identify`, `captureException` run in mutations and actions by scheduling the HTTP call with
  `ctx.scheduler.runAfter`, so they do not block. **Queries cannot capture.** Feature flags can
  be evaluated locally in queries/mutations/actions. Host via `POSTHOG_HOST=https://eu.i.posthog.com`.
  The docs do not list a Pro requirement for the component. [S15]
- **Convex log streams** (Pro): destinations Axiom, Datadog, PostHog, webhook; Sentry is not a
  log-stream destination. Each `function_execution` event carries `function.path`,
  `function.request_id`, `execution_time_ms`, `status`, `error_message`, `usage`, `run_reason`;
  `console.*` output arrives as separate `console` events with the same `request_id`. Delivery is
  best-effort (drops under high throughput, duplicates on retry). [S10]

## 4. PostHog logs and session replay

**Logs** [S8][S16]: OpenTelemetry-native; "Point any OTLP client at PostHog". Native logging in the
web, React Native, iOS, Android and Flutter SDKs. Search by service, severity and attributes;
attributes become filterable facets; pattern grouping; query via app, MCP or API (the logs page
does not mention SQL). A session id and distinct id on a log line links it to the replay and
person. 10 GB/mo free, 14-day default retention, per-service retention configurable.

**Session replay masking**:

- Web [S24]: inputs masked by default (`maskAllInputs`); general text **not** masked by default
  (`maskTextSelector: "*"` masks all text); `ph-no-capture` class blocks an element and its
  autocapture; `maskTextFn` for pattern masking (e.g. emails); `maskCapturedNetworkRequestFn`
  redacts URLs client-side; project-level "Privacy and masking" settings.
- Mobile [S25]: GA for React Native; screenshot-based, "restrictive with automatic masking": text
  inputs and images masked by default, more views maskable; web views masked entirely when
  `maskAllTextInputs`/`maskAllImages` is on. Wireframe mode is deprecated.
- Compare Sentry mobile replay [S26]: `maskAllText`, `maskAllImages`, `maskAllVectors` default
  `true`; `Sentry.Mask` / `Sentry.Unmask` components; WebViews always masked. Sentry masks
  more by default than PostHog on both web and mobile.

For "no PII", PostHog web needs `maskTextSelector: "*"` (or `ph-no-capture` on name/email
surfaces) because names render as plain text in our UI (leaderboards, Team lists).

## 5. Could PostHog hold the backend wide events?

Yes, by two paths.

**A. Events via `@posthog/convex` (works on Convex Free).** [S15][S28]

- Ingest: a wrapper around each mutation/action builds the wide event and calls
  `posthog.capture()`; the component schedules the HTTP call. Queries cannot emit (no scheduler),
  so query calls are invisible unless a client reports them.
- Cost: anonymous events (`$process_person_profile: false`) count against the same 1M free
  events/month and are "up to 4x cheaper" than identified events beyond it. Each event costs one
  scheduled action execution on the Convex side, which counts against Convex's own free quota.
- Querying: SQL (HogQL) over the `events` table with `properties.<field>` access, insights and
  dashboards; retention 1 year on free. Event properties are ClickHouse-backed, so arbitrary
  ids work as filters/group-bys; the docs do not state limits on high-cardinality grouping or
  SQL row/timeout limits. [S27]
- Tail sampling: we decide in the wrapper (always keep errors and slow calls, sample the rest),
  which keeps us well under 1M/month.
- Wide events would share the 1M allowance with product analytics.

**B. PostHog Logs via OTLP.** 10 GB free, 14-day retention, attribute facets. From Convex Free we
would POST OTLP from an action ourselves; on Convex Pro the PostHog log stream does it with an
EU host setting and no code (but sends every call, with no sampling). [S10][S16]

## 6. Alternatives for wide events

- **Axiom** [S17][S18][S19]: Personal (free) = 500 GB/mo ingest, 30-day retention, 10 GB-hours
  query compute, 25 GB storage; APL querying built for high-cardinality event data. EU edge
  `eu-central-1.aws.edge.axiom.co` exists, but the pricing table shows "Edge regions: —" for
  Personal and "Available" for Axiom Cloud ($25/mo + usage); the org's default edge is fixed at
  creation. Account data is processed in the US. Native Convex integration (log stream → dataset
  with an auto-generated dashboard) is Pro-only, and the Convex destination takes dataset + API key
  with **no region field**, so EU routing via the log stream is unconfirmed.
- **Better Stack** [S20][S21]: Telemetry sources can be created in a Germany region (choice fixed
  at creation). Free: 3 GB logs/mo, **3-day retention**, plus 100k exceptions, 5k replays,
  10 uptime monitors and 1 status page; the free tier is labelled "for personal projects", and the
  page does not confirm Germany on free. No native Convex integration; reachable via the Convex
  webhook log stream (Pro) or our own HTTP POST from an action. ClickHouse-backed SQL querying.
- **ClickHouse-backed (SigNoz)** [S29]: EU data centre available; logs/traces $0.30/GB (15 days)
  to $1.40/GB (1 year); **no free cloud tier** (Teams from $49/mo). Self-hosted Community Edition
  is free but would mean running ClickHouse, out of scope with hosting undecided. PostHog and
  Better Stack are themselves ClickHouse-backed, which is the practical way to get this on a free
  tier.

## 7. Comparison

|                        | Sentry                                                | PostHog                                | Axiom                                    | Better Stack                            | SigNoz Cloud             |
| ---------------------- | ----------------------------------------------------- | -------------------------------------- | ---------------------------------------- | --------------------------------------- | ------------------------ |
| EU region              | Frankfurt; free OK; some metadata/cron/uptime outside | Frankfurt; free OK                     | eu-central-1 edge; **not on free**       | Germany source region; free unconfirmed | EU DC; paid only         |
| Free errors            | 5k/mo                                                 | 100k/mo                                | n/a                                      | 100k/mo                                 | n/a                      |
| Free replays           | 50                                                    | 5k web + 2.5k mobile                   | n/a                                      | 5k                                      | n/a                      |
| Free logs / events     | 5 GB logs (7-day query window)                        | 10 GB logs (14 d) + 1M events (1 yr)   | 500 GB, 30 d                             | 3 GB, 3 d                               | none                     |
| Seats / projects       | **1 seat**                                            | unlimited seats, **1 project**         | not stated                               | not stated                              | —                        |
| Expo 57 / RN 0.86      | Yes (8.x, RN 0.86 fixes)                              | Yes (5.x, replay via plugin)           | —                                        | —                                       | —                        |
| Web (client-only)      | `@sentry/react`                                       | `posthog-js`                           | —                                        | —                                       | —                        |
| Convex, Free plan      | none (no runtime SDK)                                 | `@posthog/convex` (mutations/actions)  | own HTTP from action                     | own HTTP from action                    | own OTLP from action     |
| Convex, Pro plan       | exception reporting                                   | log stream (OTLP, EU host)             | log stream + dashboard (no region field) | webhook log stream                      | webhook log stream       |
| High-cardinality query | Logs: attribute group-by                              | SQL/HogQL on events; log facets        | APL, purpose-built                       | SQL (ClickHouse)                        | ClickHouse query builder |
| Fit for us             | Errors web + mobile                                   | Analytics, replay, backend wide events | Only if Pro + paid EU edge               | Short retention, personal-use framing   | Paid only                |

## Sources

- [S1] Sentry, Data storage location — https://docs.sentry.io/organization/data-storage-location/
- [S2] Sentry pricing — https://sentry.io/pricing/
- [S3] Sentry, Expo manual setup — https://docs.sentry.io/platforms/react-native/manual-setup/expo/
- [S4] `getsentry/sentry-react-native` CHANGELOG (8.25.0, 8.14.0) — https://github.com/getsentry/sentry-react-native/blob/main/CHANGELOG.md
- [S5] Sentry, TanStack Start manual setup — https://docs.sentry.io/platforms/javascript/guides/tanstackstart-react/manual-setup/
- [S6] PostHog, EU hosting and data storage — https://posthog.com/blog/posthog-cloud-eu, https://posthog.com/docs/privacy/data-storage
- [S7] PostHog pricing — https://posthog.com/pricing
- [S8] PostHog Logs pricing — https://posthog.com/docs/logs/pricing
- [S9] PostHog React Native SDK — https://posthog.com/docs/libraries/react-native
- [S10] Convex, Log streams — https://docs.convex.dev/production/integrations/log-streams/
- [S11] Convex, Exception reporting — https://docs.convex.dev/production/integrations/exception-reporting
- [S12] Convex pricing — https://www.convex.dev/pricing
- [S13] Axiom, Convex app — https://axiom.co/docs/apps/convex
- [S14] npm registry: `@sentry/react-native@8.40.2`, `posthog-react-native@5.6.0`, `@sentry/tanstackstart-react@11.29.0`, `posthog-js@1.467.7` (2026-12-23)
- [S15] PostHog, Convex library — https://posthog.com/docs/libraries/convex
- [S16] PostHog Logs — https://posthog.com/docs/logs
- [S17] Axiom pricing — https://axiom.co/pricing
- [S18] Axiom regions / edge deployments — https://axiom.co/docs/reference/regions
- [S19] Axiom JavaScript guide (edge needs `xaat-` API tokens) — https://axiom.co/docs/guides/javascript
- [S20] Better Stack pricing — https://betterstack.com/pricing
- [S21] Better Stack, data region options — https://betterstack.com/changelog/advanced-data-options-for-everyone/, https://betterstack.com/docs/logs/api/create-a-source/
- [S22] Sentry Logs — https://docs.sentry.io/product/explore/logs/
- [S23] Sentry web replay privacy — https://docs.sentry.io/platforms/javascript/session-replay/privacy/
- [S24] PostHog replay privacy — https://posthog.com/docs/session-replay/privacy
- [S25] PostHog mobile replay — https://posthog.com/docs/session-replay/mobile
- [S26] Sentry React Native replay privacy — https://docs.sentry.io/platforms/react-native/session-replay/privacy/
- [S27] PostHog SQL — https://posthog.com/docs/sql
- [S28] PostHog, Anonymous vs identified events — https://posthog.com/docs/data/anonymous-vs-identified-events
- [S29] SigNoz pricing — https://signoz.io/pricing/
