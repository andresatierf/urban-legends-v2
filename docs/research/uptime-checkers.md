# Research: uptime checkers under EU residency

Resolves [#350](https://github.com/andresatierf/urban-legends-v2/issues/350), part of the
[observability map](https://github.com/andresatierf/urban-legends-v2/issues/342).

All sources accessed 2026-12-23. Prices exclude VAT.

## Question

Which uptime checker can watch the web app (TanStack Start, client-rendered, host
undecided) and the Convex deployment (an HTTP endpoint on the `.convex.site` HTTP actions
URL) on a free tier, under the map's GDPR constraints (EU region, no PII, free by default,
paid upgrades costed)?

## TL;DR

- **Recommended: Checkly Hobby (free).** It is the only free tier found whose data is
  stated to be stored in the EU: "All data is stored in the European Union, AWS eu-west-1
  (Ireland)". It includes 10 uptime monitors at a 2-minute minimum interval, email, Slack
  and webhook alerts, and 1 status page, free forever. Internal business use is allowed. Pick EU
  check locations, because check results "may be stored at the region the user executed
  the check". [C1][C2]
- **Paid EU fallback: updown.io**, run from France with data at OVH (France) and Hetzner (Germany).
  It is pay-as-you-go: 2 URLs at 5-minute checks use about 210k credits a year, so about **€10 a year**
  (€5 in year one with the 100k free credits). At 1-minute checks it is about **€25 a year**. [U1][U2]
- **Sentry Uptime does not fit.** Developer has **1** uptime monitor, so it cannot cover both
  the web app and Convex. Integrated alert tools such as Slack are off on Developer. It has no status page, and
  "uptime check data may be stored outside your selected data region". [S1][S2][S3]
- **PostHog has no uptime product.** [P1][P2]
- **UptimeRobot** is the most generous free tier: 50 monitors at 5 minutes, commercial use
  allowed, a mobile app and 1 status page. But it has no Slack or webhook on free, and its DPA allows
  processing in the US. **Better Stack** free is framed as "for personal projects", and its DPA
  allows US transfers. **StatusCake** free is UK-hosted and "for your own personal use".
  **HetrixTools** is a US Inc. with no stated data region. **Oh Dear** is EU (Belgium) but has
  no free tier (€15/mo).
- **Convex needs a health route.** Our only HTTP route is `POST /clerk-webhook`. A GET on it
  returns 404, and an unsigned POST returns 400 and writes a `console.warn` on every check. A
  `GET /health` HTTP action costs one function call per check. At Checkly's 2-minute interval that is
  about **21.6k calls a month, 2.2% of the free 1M quota** (43.2k, or 4.3%, at 1 minute).

## What is being monitored

| Target         | URL shape                                                    | What a 200 proves                                                                                                                                                                                        |
| -------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web app        | The host's root URL (host undecided)                         | The static shell is served. The app is client-rendered (ADR-0010), so a 200 does not prove the JS boots. Use a keyword check on something in the shell's HTML, such as `<title>` or the root element id. |
| Convex backend | `https://<deployment>.convex.site/health` (new route needed) | The HTTP action runtime is up and our deployed code runs.                                                                                                                                                |

### Convex facts

- HTTP actions are served at `https://<your deployment name>.convex.site`. [X1]
- Probed on the dev deployment: `GET /`, `GET /clerk-webhook` and `GET /health` all return
  **404** with the body `No matching routes found`. The Clerk webhook route is POST-only. An unsigned
  POST reaches our handler, fails `verifyWebhook` and returns 400, after a `console.warn`
  (`packages/backend/convex/http.ts`). That makes it a poor probe: it is noisy, and a 400 is the "healthy"
  answer.
- **Function-call cost.** HTTP actions count as function calls ("Query, mutation, action,
  HTTP action, and file storage calls") [X2]. The Free plan includes "1,000,000/month total"
  [X3][X4]. One checker, one route, a 30-day month:

  | Interval        | Calls/month | Share of 1M |
  | --------------- | ----------- | ----------- |
  | 1 min           | 43,200      | 4.3%        |
  | 2 min (Checkly) | 21,600      | 2.2%        |
  | 3 min           | 14,400      | 1.4%        |
  | 5 min           | 8,640       | 0.9%        |

  The quota is per team ("total"), so a probe on the dev deployment counts against the same 1M.
  Monitor prod only. Keep the route trivial, returning 200 with no `ctx.runQuery`, so the probe adds no
  database I/O. The docs do not say whether a nested `ctx.runQuery` counts as a second
  call [X2][X4]. Wide-event logging ([#347](https://github.com/andresatierf/urban-legends-v2/issues/347))
  should skip `/health`, or it emits an event per check into the PostHog quota.

- `https://<deployment>.convex.cloud/version` answered **200** with a build id on the dev
  deployment without running any of our functions. It is undocumented: no health or version endpoint
  is listed in the docs [X1][X5]. It shows the backend process is up, but not that HTTP actions or our
  code work. It is a zero-cost secondary probe at best, and it could change without notice.
- Convex's own incidents: status.convex.dev offers email, SMS, Slack, webhook, Atom and RSS
  subscriptions [X6]. Subscribing is free and complements, but does not replace, our own probe.

## Vendor comparison

| Vendor               | Free monitors            | Free min interval | Data location                                                             | Alerts on free                                                               | Status page (free)  | Free-tier use terms                        |
| -------------------- | ------------------------ | ----------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------- | ------------------------------------------ |
| **Checkly** Hobby    | 10                       | 2 min             | **EU: AWS eu-west-1 (Ireland)**; results may sit in the check's region    | Email, Slack, webhook (SMS from Starter)                                     | 1 (250 subscribers) | Internal business use; no resale           |
| **updown.io**        | none (100k free credits) | 15 s (paid)       | **EU: OVH (FR), Hetzner (DE)**; DigitalOcean (US) also listed             | Email, webhook, Slack, Teams, Telegram, SMS (paid per message)               | Yes                 | n/a (paid)                                 |
| **Oh Dear**          | none (10-day trial)      | not stated        | **EU: Combell (Belgium)**; backups and reports on AWS (global)            | All integrations on every plan                                               | Yes (paid)          | n/a (€15/mo for 2 sites)                   |
| **UptimeRobot**      | 50                       | 5 min             | Slovak company; DPA: "United States, European Union, and other"           | Email, mobile app push, 5 integrations (no Slack, no webhook)                | 1 basic             | "personal and commercial projects"         |
| **Better Stack**     | 10 + 10 heartbeats       | 3 min             | "GDPR-compliant" DCs; DPA allows US transfers; custom location enterprise | Slack, email                                                                 | 1                   | "Free observability for personal projects" |
| **StatusCake**       | 10                       | 5 min             | **UK** ("primarily stored and processed in the United Kingdom")           | "Alerts through Integrations" (email unconfirmed)                            | Not listed on free  | "for your own personal use"                |
| **HetrixTools**      | 15                       | 1 min             | HetrixTools, Inc.; region not stated; 20 hosting subprocessors (US + EU)  | Email, SMS, phone, Telegram, Slack, Discord, Teams, Pushover, ntfy, webhooks | Yes                 | None found for monitoring use              |
| **Sentry** Developer | **1**                    | 1 min             | Uptime checks "may be stored outside your selected data region"           | Email only; integrated tools (Slack) "No" on Developer                       | None                | "For solo devs working on small projects"  |
| **PostHog**          | no uptime product        | —                 | —                                                                         | —                                                                            | —                   | —                                          |
| Uptime Kuma (note)   | unlimited (self-host)    | 20 s              | Wherever we host it                                                       | 90+ services                                                                 | Yes                 | MIT                                        |

### Checkly

- Checkly Inc., Boston, is the contracting party. A German affiliate, Checkly GmbH, is named in the
  privacy policy. [C3][C2]
- "All data is stored in the European Union, AWS eu-west-1 (Ireland). Only check result data
  may be stored at the region the user executed the check." Its cloud providers are AWS and Vercel. CRM
  data is in HubSpot's US data centre, which covers our account contact, not player data. [C1][C2]
- Hobby is "$0" and "Free forever", with 10 uptime monitors, 10,000 API runs and 1,000 browser
  runs a month (hard-capped), 6 locations, "2 min" frequency, "Email, Slack, and webhook
  alerts", and 1 status page (20 services, 250 subscribers). Retention is 7 days raw and 30 days
  aggregated. 1-minute checks and SMS start at Starter, **$24/month** billed annually. [C4][C2]
- Terms: use "solely for Customer's and its Affiliates' internal business purposes", with
  no resale. Monitoring our own app is fine. [C3]
- Push: Checkly has no mobile app in the sources read. Push alerts mean Slack's mobile app or a
  webhook into a push service such as ntfy or Pushover.

### updown.io

- Sole trader Adrien Rey-Jarthon (EI), France, under French law. [U2]
- "OVH (France, EU), Hetzner (Germany, EU) and DigitalOcean (US: DPF & SCCs) for hosting the
  website, storing data and monitoring requests". Some probe nodes are in the US and South Africa
  (no adequacy decision). [U3]
- "1 credit = 1 check", and "The first 100,000 credits of a new account are free of charge". Packs
  range from 200k for €5 to 1.5M for €25. The interval is "between 15s and 1h". Alerts: "Email, Webhook,
  Slack, Teams, Telegram, SMS, Statuspage, Zapier", where SMS costs ~€0.10 each. [U1][U2]
- Annual cost for our 2 targets: 5 min is 210,240 credits (a €10 pack). 1 min is 1,051,200 credits
  (€25 in packs). It is unverified whether confirming an outage from a second location uses extra credits.
- A DPA is accepted with the Terms ("no separate signature is required"). [U2]

### Oh Dear

- Immutable VOF, Belgium. "Your data lives in Belgium on ISO 27001-certified
  infrastructure". Backups, uploads and check reports are on AWS (global), and checks run from DigitalOcean
  and Vultr (global). "We don't currently encrypt data at rest." [O1][O2]
- No free tier: a 10-day trial, then Solo at **€15/month** for 2 sites with every feature, including
  public status pages. [O3]

### UptimeRobot

- UptimeRobot s. r. o., Bratislava, Slovakia, under Slovak law. [R1]
- DPA 11.1: "Customer Personal Data may be transferred to and Processed in the United
  States, European Union, and other jurisdictions." Subprocessors include AWS, DigitalOcean,
  Hetzner, Limestone Networks, Cloudflare, Vercel, ClickHouse Cloud and ScyllaDB. A summary of the DPA
  annex places primary processing in the EU (ClickHouse and ScyllaDB in Frankfurt), but this
  is not an EU-only commitment. [R2][R3]
- Free plan: 50 monitors, "5 min. monitoring interval", HTTP and keyword monitors, 1 basic
  status page, and the mobile app. It includes "Only 5 integrations" (Google Chat, Discord, Pushover,
  Pushbullet, Splunk). Slack is on Solo and up, and webhooks on Team. Solo costs **from €9/month** (annual), with
  60-second checks. [R4]
- "Good for personal and commercial projects." A Fair Use Policy (added 2026-05-26) was not
  read. [R4][R1]

### Better Stack

- Free: "10 monitors, 10 heartbeats, and a status page with 3-minute checks". Its alerts are
  "Slack & e-mail alerts". The free tier is headed "Free observability for personal projects". [B1][B2]
- Data: "stored in GDPR-compliant DIN ISO/IEC 27001-certified data centers", with "custom data
  locations for enterprise accounts". DPA 7.1 says data may be transferred "to and in the United States of
  America and other locations". Telemetry, though not uptime, has a Germany region (see
  `research/observability-vendor-fit`). [B3][B4]
- Paid: 50 more monitors cost $21/month (annual). A Responder seat costs $29/month (annual), with phone and SMS included. [B2]

### StatusCake

- TrafficCake Limited, England and Wales. "Personal data is primarily stored and processed in
  the United Kingdom". The UK has an EU adequacy decision, but this is not the EU region the map
  asks for. [K1][K2]
- Free: 10 uptime monitors, "5 Mins Test Intervals", and "Alerts through Integrations". No status page
  is listed. Superior costs €16.66/month (annual), with 1-minute checks. [K3]
- Terms: one free account, "for your own personal use", and abandoned after 90 days without a
  login. [K4]

### HetrixTools

- Contracting party: "HetrixTools, Inc.". [H1] The GDPR page says only that data is "stored on
  secure servers within our infrastructure" [H2]. Its 20 hosting subprocessors span US and EU
  providers, with no region given [H3]. The DPA page returned 403.
- Free: "15 monitors free forever" with "1-minute checks from 12 locations". "Every plan checks
  every minute and includes server monitoring, status pages". Alerts on every plan: email, SMS,
  phone calls, Telegram, Slack, Discord, Teams, Pushover, Pushbullet, ntfy.sh and webhooks. Paid plans start at
  $9.95/month. [H4]
- This is the best free feature set, but it fails the EU-region test on the evidence available.

### Sentry Uptime

- Developer: "Uptime monitors | 1" ("All Sentry plans include one cron monitor and one uptime
  monitor"). Interval choices start at "1 minute". Checks run "from a variety of geographical
  locations in a round-robin fashion". [S1][S2]
- Alerts on Developer: email "Yes", but "Alerts and notifications via integrated tools | No" and
  "Third-party integrations | No". The uptime docs mention Slack, which contradicts the pricing
  matrix; we trust the matrix. No status page. [S1][S2]
- Residency: "uptime check data may be stored outside your selected data region, beyond the
  storage commitments outlined on this page." [S3]
- It would be useful only as a single extra monitor on the web app, inside a tool we already use, with
  email alerts.

### PostHog

- No uptime, synthetic-check or status-page product. "Health checks" inspect the PostHog
  setup (SDK, ingestion), and "Alerts" fire on insight thresholds. [P1][P2]

### Uptime Kuma (self-host, note only)

- MIT, "self-hosted monitoring tool", with 20-second intervals and 90+ notification services. [K9]
  It needs a host we run, and hosting is undecided and out of scope. A checker on the same host as the
  app also goes down with it.

## GDPR reading

An uptime checker holds no player data. It holds our URLs, response codes and timings, and the
developer account (one email). So the residency question is mostly about account data and
following the map's "every vendor uses its EU region" rule. The health route must not return
anything user-related. Checkly (Ireland), updown.io (France and Germany) and Oh Dear (Belgium) state EU
storage. UptimeRobot and Better Stack allow US processing under their DPAs. StatusCake is UK-hosted.
HetrixTools does not say. Sentry Uptime explicitly leaves the EU region.

## Recommendation

1. **Checkly Hobby**, with 2 uptime monitors (web shell keyword check, Convex `GET /health`), 2-minute
   interval, EU check locations, email plus Slack or a webhook for push, and the free status
   page. Convex cost: about 21.6k calls a month (2.2% of the free quota).
2. Subscribe to status.convex.dev for Convex-side incidents (free).
3. **Upgrade path (separate decision):** for 1-minute checks or SMS, choose updown.io (~€25 a year
   for 2 targets at 1 minute, EU-hosted) or Checkly Starter ($24/month). updown.io is far cheaper.
4. Build item for the spec: add a trivial `GET /health` HTTP action, excluded from wide events,
   that returns 200 with no database read.

## Open points

- Checkly's free "6 locations": which are EU is not confirmed on the pricing page. Check at
  signup.
- Whether a nested `ctx.runQuery` inside an HTTP action bills as a second call. Moot if the route
  stays trivial.
- updown.io: whether outage confirmation from a second location uses credits.

## Sources

- [C1] Checkly security: https://www.checklyhq.com/security/
- [C2] Checkly privacy policy (DPA): https://www.checklyhq.com/privacy/
- [C3] Checkly terms: https://www.checklyhq.com/terms/
- [C4] Checkly pricing: https://www.checklyhq.com/pricing/
- [U1] updown.io home and pricing: https://updown.io/
- [U2] updown.io terms: https://updown.io/tos
- [U3] updown.io privacy policy: https://updown.io/privacy_policy
- [O1] Oh Dear security: https://ohdear.app/security
- [O2] Oh Dear subprocessors: https://ohdear.app/subprocessors
- [O3] Oh Dear pricing: https://ohdear.app/pricing
- [R1] UptimeRobot terms: https://uptimerobot.com/terms/
- [R2] UptimeRobot DPA: https://uptimerobot.com/dpa/
- [R3] UptimeRobot privacy policy: https://uptimerobot.com/privacy/
- [R4] UptimeRobot pricing: https://uptimerobot.com/pricing/ (and `/pricing.md`)
- [B1] Better Stack Uptime: https://betterstack.com/uptime
- [B2] Better Stack pricing: https://betterstack.com/pricing
- [B3] Better Stack security: https://betterstack.com/security
- [B4] Better Stack DPA: https://betterstack.com/dpa
- [K1] StatusCake privacy policy: https://www.statuscake.com/privacy-policy/
- [K2] StatusCake DPA: https://www.statuscake.com/gdpr-statuscake-data-processing-agreement/
- [K3] StatusCake pricing: https://www.statuscake.com/pricing/
- [K4] StatusCake terms: https://www.statuscake.com/terms-and-conditions/
- [H1] HetrixTools terms: https://hetrixtools.com/terms-of-service/
- [H2] HetrixTools GDPR: https://hetrixtools.com/gdpr/
- [H3] HetrixTools subprocessors: https://hetrixtools.com/subprocessors/
- [H4] HetrixTools uptime pricing: https://hetrixtools.com/pricing/uptime-monitor/
- [S1] Sentry pricing: https://sentry.io/pricing/ and https://docs.sentry.io/pricing/
- [S2] Sentry uptime monitoring: https://docs.sentry.io/product/monitors-and-alerts/monitors/uptime-monitoring/
- [S3] Sentry data storage location: https://docs.sentry.io/organization/data-storage-location/
- [P1] PostHog pricing: https://posthog.com/pricing
- [P2] PostHog health checks: https://posthog.com/docs/health-checks.md (docs index https://posthog.com/llms.txt)
- [X1] Convex HTTP actions: https://docs.convex.dev/functions/http-actions
- [X2] Convex usage limits: https://docs.convex.dev/production/usage-limits.md
- [X3] Convex pricing: https://www.convex.dev/pricing
- [X4] Convex limits: https://docs.convex.dev/production/state/limits
- [X5] Convex docs index: https://docs.convex.dev/llms.txt
- [X6] Convex status: https://status.convex.dev/
- [K9] Uptime Kuma: https://github.com/louislam/uptime-kuma
- Probe of the dev deployment's `.convex.site` and `.convex.cloud/version` with `curl`,
  2026-12-23.
