# Web layout spec

The route tree, shell and navigation states of `apps/web` (TanStack Start, Tailwind v4 + shadcn). The web app serves **every** role: Player, Captain, Spectator, Reviewer, Competition manager, Organizer, Admin. This spec names screens and where they sit; it does not design their flows or their queries.

Terms follow `CONTEXT.md`. "Overview", "home", "inbox", "profile", "shell", "rail" and "drawer" are UI names, not domain terms.

Decided on the [app layouts map](https://github.com/andresatierf/urban-legends-v2/issues/32); each section links the ticket that holds the reasoning. The mobile counterpart is [`mobile.md`](mobile.md). Tooling decisions: [ADR-0008](../adr/0008-tailwind-v4-uniwind-and-shared-tokens.md) (styling and tokens), [ADR-0009](../adr/0009-paraglide-i18n-and-locale-contract.md) (i18n).

## 1. Navigation state

([Navigation states and gating across both apps](https://github.com/andresatierf/urban-legends-v2/issues/36))

State is **composed from three axes**, evaluated against the selected Competition. It is never a flat enum.

| Axis | Values | Source |
|---|---|---|
| **Session** | `signedOut`, `provisioning`, `signedIn` | Clerk session plus the `users` row |
| **Membership** in the selected Competition | **Spectator**, **Player**, **Captain** | the User's live TeamMember (`teamMembers`) |
| **Roles** overlay | Reviewer, Competition manager (Competition role); Organizer, Admin (System role) | the role grants |

- **Captain** is a Membership value, not a separate shell: same sections, with roster, JoinRequest and captaincy actions on the Team pages.
- **Role sections** (Review, Manage) are extra section groups in the same shell. There is **no mode toggle**. A role holder who is also a Player sees Entries plus their role sections.
- **Admin** sees Review and Manage in every Competition, drafts included, without a grant.
- **Competition `status`** gates write affordances on top of the axes. On `ended` nothing about the axes changes; the write actions disappear.

### Per state

| State | What the shell shows |
|---|---|
| `signedOut` | The Competitions home and, per Competition, the public view: Overview, Standings, Teams, Missions. Anything that writes or shows Evidence redirects to `/sign-in?redirect=<path>`. The header carries the language toggle (section 7). |
| `provisioning` (Clerk signed in, no `users` row yet) | A full-page loading screen until the lazy upsert lands. No shell renders with a null User. |
| **Spectator** | The public view plus inbox and profile. During `registration`: a create-or-join-a-Team path on the Overview and join actions on the Teams list. In `active`/`ended`: read-only, no Entries section, no Mission claiming. |
| **Player** | Full Player surface: Entries, Mission claiming, the "My Team" shortcut. |
| **Captain** | Player surface plus roster, JoinRequest, invite and captaincy actions on the Team pages. |
| Role holder | Their Review and/or Manage groups, whatever their Membership. |
| Deleted mid-session | The first authenticated query that finds `deletedAt` set forces sign-out to the "this account no longer exists" page, `/account-deleted`. |

### Competition lifecycle visibility

| `status` | Where it appears |
|---|---|
| `draft` | Only for its Competition manager and Admin: the **Drafts** group on the home and the switcher. Everyone else gets not-found. |
| `registration`, `active` | **Open** group on the home and the switcher. |
| `ended` | **Past** group on the home and the switcher, read-only. |

**Home order** comes from the server: `competitions.listForViewer` returns its rows sorted `active` (soonest `startsAt` first), then `registration` (soonest `startsAt` first), then `ended` (latest `endsAt` first), then `draft` (newest created first). `competitionGroups` splits them into Open, Past and Drafts without re-sorting, so the home, the switcher and mobile all show one order. Pickers that take the first qualifying row (`webLandingCompetition`, `mobileDefaultCompetition`) inherit it.

## 2. URL principles

([Web screen inventory and route tree](https://github.com/andresatierf/urban-legends-v2/issues/37))

- **Convex ids everywhere**, no slugs. Ids never cross Competitions.
- **One URL per resource.** Review and manage actions appear on the canonical detail route when the User holds the role. No role-specific copies of a detail page.
- **Routes only for multi-field forms.** Single-decision writes (join, accept, reject, fulfil, approve, transfer captaincy, soft-delete, grant a role, post an Adjustment) are actions or dialogs on the page that owns the resource. Entry editing while `incomplete`/`pending` is inline on the Entry detail.
- **Refusals** from a control with no field of its own (a combobox, a radio group, an action button) show as a toast, through `toastRefusal` in `apps/web/src/lib/refusal.ts` (sonner, mounted once in `__root`). A refused free-text field shows its message inline on that field instead. The one exception is `nameTaken` on `/competitions/new`: the ticket asks for a toast there, and the form's own checks, which show inline, run before the server is called. The control never keeps the refused value: profile values are read from the Session, not React state, so a refusal snaps the control back with no rollback code.
- **Nested detail routes**, bookmarkable and deep-linkable, rather than in-page tabs.
- **No locale in the URL**: no prefix, no `?lang=` (section 7).

## 3. Route tree

### Outside a Competition

| Route | Who | Content |
|---|---|---|
| `/` | everyone | **Competitions home**: Open, Past and (for its managers and Admin) Drafts groups; "New competition" for Organizer and Admin. Signed-in Users are redirected away from it (section 5), so they reach it through the switcher's "All competitions". No `/competitions` alias. |
| `/competitions/new` | Organizer, Admin | Create a `draft` Competition from a Preset or Blank, with name, description and the four dates. The dates are wall times in the new Competition's zone, which the form names: the Preset's, or for Blank the creator's `timezone` when valid, else `DEFAULT_TIMEZONE`, the same rule `competitions.create` applies. `zonedInstant` in `apps/web/src/lib/datetime.ts` turns them into instants. An empty name or out-of-order dates show inline and the mutation is not called. A taken name, which only the server can know, comes back as a toast (section 2). A Preset lands on `manage`, Blank on `manage/configuration`. Everyone else gets forbidden. |
| `/admin/users` | Admin | One list of every live User with a search box (name or email, via `systemRoles.listUsers`; clearing it lists everyone again). Each User has an Organizer and an Admin checkbox that grant or revoke that System role at once, a refusal coming back as a toast. The viewer's own Admin checkbox is disabled, its label's `title` saying why, since the server refuses that revoke. `listUsers` refuses a non-Admin, so it is only asked once the page's gate passes: everyone else gets forbidden, not an error. No per-User detail route and no pagination. |
| `/inbox` | signed in | The Notification inbox across every Competition. Each item links into its Competition (section 6). |
| `/profile` | signed in | The app-owned part of the User: display timezone, language, theme, Notification preferences per Category, plus the Clerk name and email shown read-only and a Sign out button (no Clerk `<UserButton>`). The timezone's first option, "Device timezone", clears `User.timezone` so personal times follow the device. Not `/settings`. |
| `/sign-in`, `/sign-up` | signed out | Own routes rendering Clerk components, taking a `redirect` search param. |
| `/account-deleted` | anyone | "This account no longer exists". Public, reached by the forced sign-out of a Deleted User. |

There is no dedicated admin area beyond `/admin/users`.

### Inside a Competition: `/c/:competitionId`

The `/c/:competitionId` layout route hosts the shell (section 4). Sections, in shell order:

| Section | Who | Routes |
|---|---|---|
| **Overview** | public | `/c/:id`: name, description, dates, status. Spectator in `registration`: create-or-join path, with an **Invitations** list (each Team link, the invite's message, Accept and Decline) and a **Your requests** list (each Team link and Cancel), each shown only when it has rows. Both read the relations of the same `teams.listForViewer` query the Teams list uses. Accepting an invite makes the live scope a Player's, so the Team card replaces the path with no navigation. Player: their Team card, with its head count, their role, its rank (`#k`) and its total in points. Spectator in `active`/`ended`: a read-only line. Competition manager and Admin: a **Next step** card naming the next lifecycle step and linking to `manage`, until the Competition has ended. The switcher's fallback target. |
| **Standings** | public | `standings`: the live Teams ranked by total from `standings.forCompetition`, each row with its rank (`#k`), the Team name linking to `teams/:teamId`, its total in points, and below the leader the gap to the row above ("−10 to #1"; a tie below the leader reads "−0 to #k"). Tied Teams share a rank; a soft-deleted Team never appears. The viewer's own Team is marked **Your team**. The heading reads **Final standings** once the Competition has ended. With no live Teams, an empty state. Every ledger write re-ranks the page live. |
| **Teams** | public | `teams`: list, join actions for signed-in Spectators in `registration`. Each row shows one state, in this order: Invited with Accept and Decline; Requested with Cancel; Rejected; Full; nothing beyond the JoinPolicy label for a closed Team; else Request. A pending invite or request outranks Full so it stays answerable: accepting onto a full Team is refused by the server as a `teamFull` toast. Request opens a dialog with an optional message, and a message over `JOIN_MESSAGE_MAX` characters (trimmed) is refused inline with no write. Signed-out visitors, Players and Captains get no row actions.<br>`teams/new`: Create Team (Spectator, `registration`). It redirects a Player or Captain to their own `teams/:teamId`, and anyone outside `registration` to the Teams list.<br>`teams/:teamId`: roster, per-User totals, summary. From `standings.forTeam`: the Team's rank (`#k`, absent on a deleted Team a manager sees) and total under its head count; each roster row's points, the roster staying Captain first; a **Former members** section, after the roster and only when it has rows, of the Users who left with points still on the Team; a **Team awards** line with its Team-level points; and a **Points history** link to `teams/:teamId/entries`. Its members get **Leave team**; a Captain with others on the Team instead sees it disabled with a visible "Transfer captaincy first" hint, and a Captain alone gets **Leave and disband**. With `captainTeam` (the Captain, or an Admin): a **Requests** link while the Team is live; **Edit team**, a dialog with Create Team's name and JoinPolicy fields and inline name check, a taken name coming back as a toast with the dialog left open; and an "Actions for …" menu on every non-Captain row with transfer captaincy and remove. A Competition manager gets **Delete team** (soft-delete). Every action but Edit team goes through a confirm dialog, and a refusal is a toast. The Team's own members see a below-minimum notice ("Below the minimum of 3: 1 more needed") in `registration` and `active`. No actions on `ended` or on a deleted Team. No redirect after a write: the live queries re-render the page, as the public view for someone who left or was removed, even from another client, and as not-found once a Team they can no longer see is gone.<br>`teams/:teamId/entries`: headed by the Team's name; under **Approved entries**, publicly (signed out included), the Team's approved Entries from `entries.listApproved`, newest first: the Tier label linking to `entries/:entryId`, the Entry's points, `occurredAt` in the Competition's zone and the roster, no Evidence, with **Show more** and an empty state; under **Points history** its Ledger rows from `ledger.listForTeam`, newest first, for signed-in Users, with **Show more** raising the limit, and a sign-in prompt (back to this page) in their place for a signed-out visitor. Each Ledger row, here and on `manage/ledger`, is one shared component: the signed amount (muted on a Reversal), the User through `UserIdentity` or **Team**, the source (Entry, Mission, Adjustment, or the row's own label when set, an Entry row's linking to `entries/:entryId` and a Mission row's to `missions/:missionId/claims/:claimId`), the reason when present (authored, never translated), a **Reversed** marker, and the date in the Competition's zone.<br>`teams/:teamId/requests`: Captain only (`captainTeam`, so anyone else gets forbidden, and a signed-out visitor goes to sign-in); the Team's live member count, the pending requests with their messages and Accept/Reject, and the sent invites with Cancel, from `teams.requests`. In `registration` an **Invite** dialog searches `teams.searchInvitees` (not asked while the box is blank), takes one pick from the current results and an optional message with the Request dialog's inline check. Every list and the count are live, so an accept here or by the invitee elsewhere updates the page without navigating. |
| **Missions** | public | `missions`: the published Missions from `missions.list`, open ones ending soonest first, then closed ones. Each row: the title linking to its detail, points, the window in the Competition's zone (named above the list), a **Closed** marker, and for a viewer on a live Team its state: **Claimable**, **Pending**, **Completed**, or **N left** while more than one completion remains (a closed Mission shows only Pending or Completed). Empty state.<br>`missions/:missionId`: from `missions.get`, the title, points, window, Teams completed and criterion; a draft or another Competition's Mission is not-found. A viewer on a live Team gets **Claim** (to `claims/new`) while `canClaim`, else disabled with `claimBlockedBy` as its visible reason; "N of M completions left" (or Unlimited); and the Team's claims, each its status and when, linking to the claim. Spectators and signed-out visitors get none of the Team part.<br>`missions/:missionId/claims/new`: Claim Mission, signed in. Without `canClaim` it shows the reason instead of the form. The note, a linked-Entries checkbox list from `missionClaims.linkableEntries` (Tier, `occurredAt` in the Competition's zone, status, **Show more**) and the Evidence picker with thumbnails. The note's length and the image count (`CLAIM_EVIDENCE_MAX`) are checked before any upload; a server refusal shows under the form and the page stays; success opens the claim.<br>`missions/:missionId/claims/:claimId`: MissionClaim detail, gated by `missionClaims.get`, not by Membership: the Team's members and its Reviewers read any status, any signed-in User an approved claim without Evidence, anyone else not-found. The status, the Mission linking back, the rejection reason, the note, the linked Entries (each linking to `entries/:entryId` with its current status) and the Evidence thumbnails opening the Evidence viewer dialog. With `canEdit`/`canWithdraw` (creator or Captain, pending, `active`): **Edit**, an inline form with the note, the links and an optional new Evidence set that replaces the old one (none picked keeps it), its refusal inline; and **Withdraw claim** behind a confirm. With `canReview` (`review` on the Team, `active`): **Approve** on a pending claim, its confirm saying "Approving awards N points." from `points`; **Reject** on a pending or approved claim, a dialog whose reason is required (refused inline when blank) and which warns that an approved claim's points are reversed; **Approve again** on a rejected claim, with the same points sentence. Each sends the status the page showed as `from`, so a claim that changed meanwhile comes back as a "changed in the meantime" toast, and `completionLimitReached` on a re-approval is a toast too.<br>**Record completion** on `missions/:missionId` with `canRecord` (Reviewer and up, an open or closed Mission, `active`): a dialog with a Team select over the live Teams the viewer may review (their own left out unless Admin), a required note on the Ledger's reason rule (refused inline with no write) and that Team's linkable Entries from `missionClaims.linkableEntries`, reset when the Team changes. A refusal such as `completionLimitReached` is a toast with the dialog left open; success opens the recorded claim. |
| **Entries** | Player, Captain | `entries`: the own Team's Entries with a status filter.<br>`entries/new`: Record Entry.<br>`entries/:entryId`: detail, inline edit, Fulfilment for roster members, review actions for Reviewer and up. |
| **Review** | Reviewer, Competition manager, Admin | `review` redirects to `review/entries`.<br>`review/entries`, `review/claims`: the two pending queues. Opening an item goes to its canonical detail route. `review/claims` lists `missionClaims.reviewQueue`, oldest first and without the viewer's own Team unless Admin: each row's Mission title linking to the claim, its Team, when it was claimed, and its linked-Entry and Evidence counts, with **Show more** and an empty state. |
| **Manage** | Competition manager, Admin | `manage`: lifecycle. A **Details** form: the starting Preset (or Blank) read-only, then name, description and the four dates as wall times in the Competition's zone, with `/competitions/new`'s inline checks and a taken name as a toast. Below it the status and its one next step (open registration, start, end), each behind a confirm dialog with advisory warnings: Teams below the minimum size for start, pending Entries and MissionClaims for end, never blocking Confirm. The dialog sends the status it opened on, so a step taken meanwhile comes back as an `invalidTransition` toast and the page follows the stored status. Once `ended` the page is read-only: every field disabled, no save, no step.<br>`manage/configuration`: the editor beside the read-only Configuration version list. The current Configuration is `configVersions.get` of the newest `configVersions.list` row, copied once into a draft held in React state, so a live-query re-run (another client's save included) never overwrites the manager's edits. `configurationIssues` runs on the draft each render: each issue shows inline on its field (matched by `path`) and Save stays disabled while any remain. Save sends the loaded version as `expectedVersion` and adopts the version `updateConfiguration` returns. A `configurationConflict` keeps the draft and shows a `role=alert` banner with Reload, which discards the draft for the latest version: a deliberate exception to section 2's toast convention, since the refusal belongs to the whole form and must stay until acted on. `tierInUse` puts every Tier the draft dropped back at its loaded position and names them in a toast, since the refusal cannot say which one is held. Each version opens as a read-only snapshot in place of the editor, and Restore copies it into the draft for the next Save to write as a new version. The timezone is locked outside `draft`, and on `ended` the form is read-only with no Save or Restore.<br>`manage/missions`: every Mission from `missions.listForManage`, grouped Draft, Open and Closed, each row its points, window in the Competition's zone, limit and pending-claim count, with **New mission**. `manage/missions/new` and `manage/missions/:missionId` share one form: title, criterion, the window as wall times in the Competition's zone (named above the fields), points, and the completion limit (default 1) with an **Unlimited** toggle. `missionIssues` runs on submit and each issue shows inline on its field with no write. The detail page reads its row from `missions.listForManage` and offers the status's steps: **Open** and **Delete draft** on a draft, **Close** when open (its confirm states the pending-claim count), **Reopen** when closed. Each sits behind a confirm dialog that sends the status it opened on as `from`, so a step taken meanwhile comes back as an `invalidTransition` toast ("changed in the meantime"). Deleting returns to the list. Once `ended` every page is read-only: a notice, no New mission, the form disabled, no save and no steps.<br>`manage/roles`: the live role holders, each with a Role select (Reviewer or Competition manager) that changes the role at once and a Revoke button, with no confirm dialog and no last-manager guard. Below it **Add person**: a name-or-email search over `competitionRoles.searchUsers`, a Role to grant picker defaulting to Reviewer, and an Add button per result. Current holders are left out of the results, so Add never silently changes a role. Every write's refusal is a toast and the controls follow the live list. Unlike the rest of Manage the page stays editable once `ended`, as the server allows.<br>`manage/ledger`: the full Ledger from `ledger.listForCompetition`, newest first, each row naming its Team, with a Team filter (the filtered Team's live total beside it), a source filter and **Show more**. **Post adjustment** opens a dialog: a Team select over the live Teams (the filtered one, else the first); a User select of that Team's past and present members from `ledger.adjustmentTargets`, defaulting to **Whole team** and reset when the Team changes; an integer amount; and a reason. Amount and reason are checked against `ADJUSTMENT_AMOUNT_MAX` and `ADJUSTMENT_REASON_MAX` and refused inline with no write; `notOnTeam`, `competitionEnded` and `notFound` are toasts with the dialog left open. Each live, unreversed Adjustment row has **Reverse**, a dialog asking for a reason (refused inline when blank); a refusal such as `alreadyReversed` from a stale dialog is a toast and the dialog closes. Entry and Mission rows have no Reverse. Once `ended` the page is read-only: a notice, no Post and no Reverse. |

**"My Team"** is a pinned shortcut in the shell to the Player's own `teams/:teamId`, not a section of its own.

**Evidence** renders only for the Team's own members, Reviewers, Competition managers and Admin. Public pages never show it.

### Errors and gating

| Case | Result |
|---|---|
| Unknown Competition, or a `draft` the User may not see | **not-found** (drafts do not leak) |
| Role-gated section in a visible Competition | **forbidden** page, not a 404 |
| Spectator on `entries` or `entries/new`, by URL or on losing their membership while there | redirect to the Overview. `entries/:entryId` is exempt: its `entries.get` query gates it, so a reviewer or any signed-in User on an approved Entry reads it, and anyone else gets not-found |
| Soft-deleted Team | not-found, except for Competition manager and Admin, who see it flagged as deleted |
| Signed out on a gated page | `/sign-in?redirect=<path>` |

## 4. Shell

([Prototype: web shell, sidebar vs top nav](https://github.com/andresatierf/urban-legends-v2/issues/39); prototype on branch `prototype/39-web-shell`, not for merge)

A **left sidebar**. The collapse point is the `lg` breakpoint (1024px).

### Desktop (`lg` and up)

- A fixed left **rail**, about 240px wide:
  - **Top**: the Competition switcher (name and status; menu grouped Open / Past / Drafts; "All competitions" leads to `/?all=true`, the home).
  - **Middle**: the section list, grouped:
    1. The public four (Overview, Standings, Teams, Missions), no heading.
    2. **Your team**: My Team, Entries. Players and Captains only.
    3. **Review**: Entries, Claims.
    4. **Manage**: Lifecycle, Configuration, Missions, Roles, Ledger.

    Sub-sections render nested under their group and expand while that group is active. There is no secondary header row.
  - **Footer**: the User avatar (links to `/profile`), or the language toggle and "Sign in" when signed out, and the **inbox bell** with the unread count. Desktop has no header, so the footer holds the signed-out language toggle.
- The main column scrolls independently of the rail.

### Phones (below `lg`)

- **Header**: hamburger, a compact Competition switcher (name and chevron, same menu as the rail's), bell, avatar. Signed out: the language toggle and "Sign in" take the bell and avatar's place.
- **Bottom nav**: the first four public/player sections as tabs, plus **More**, which opens the full rail as a left drawer (switcher, every group including Review and Manage, footer). The hamburger opens the same drawer.
- Role sections never take a bottom tab; they live in the drawer only.

### Outside a Competition

`/`, `/competitions/new`, `/admin/users`, `/inbox` and `/profile` render in the same shell with the switcher showing "All competitions" and no section list. `/sign-in`, `/sign-up`, the provisioning screen and the account-deleted page render with no shell.

## 5. Landing and the Competition switcher

- **`/` signed out**: the Competitions home.
- **`/` signed in**: redirect, client-side in the `/` route component once the Session resolves (the web renders client-side only, [ADR-0010](../adr/0010-web-renders-client-side-only.md)). It cannot be decided before the route renders: at boot, nothing outside a component can reach Clerk, whose session comes from hooks, or an authenticated Convex client. The target is:
  1. the **remembered Competition**, if the User may still see it; else
  2. a Competition where the User holds a live TeamMember or a Competition role; else
  3. the Competitions home.
- **No flash**: until the Session and the signed-in Competition list resolve, `/` shows a full-page loading status and no shell. The home renders only once signed out or once the landing order above returns none.
- **Remembered Competition** is kept in **`localStorage`**, per device. It is written whenever `/c/:competitionId` finds the Competition, never on not-found, so a stale or foreign id cannot replace it.
- **"All competitions"** (the switcher, and the not-found page's link) opens `/?all=true`, which shows the home to a signed-in User without redirecting.
- **Switching Competition** keeps the current section when the User may see it in the target (`/c/A/review/claims` to `/c/B/review/claims`), else falls back to the target's Overview. Detail routes fall back to their section root, since ids never cross Competitions.

## 6. Notifications

- The **inbox** is a top-level destination: the bell in the rail footer (desktop) or header (phones) with the unread count, opening `/inbox`.
- An inbox item links into its Competition by `kind`. All 21 kinds:

| Kinds | Route |
|---|---|
| `joinRequestReceived` | `/c/:id/teams/:teamId/requests` |
| `inviteReceived`, `joinRequestAccepted`, `joinRequestRejected`, `inviteAccepted`, `memberJoined`, `memberLeft`, `memberRemoved`, `captaincyTransferred`, `adjustmentPosted` | `/c/:id/teams/:teamId` |
| `teamDeleted` | `/c/:id/teams` |
| `participationRequested`, `entryApproved`, `entryRejected` | `/c/:id/entries/:entryId` |
| `missionClaimApproved`, `missionClaimRejected` | `/c/:id/missions/:missionId/claims/:claimId` |
| `missionOpened` | `/c/:id/missions/:missionId` |
| `competitionStarted`, `competitionEnded`, `roleGranted` / `roleRevoked` with Competition scope | `/c/:id` |
| `roleGranted` / `roleRevoked` with System scope | `/` |

The mapping is one pure function from the Notification's `kind` and ids to a route, `notificationRoute` in `apps/web/src/lib/notificationRoute.ts`. Its `switch` has no `default`, so a kind added to the domain union fails the typecheck until it is routed. It returns a plain string, so it may point at routes not built yet; those open the not-found page until their screens land. Push is mobile-only; the web receives Notifications through the inbox Channel alone.

- The **bell badge** reads `notifications.unreadCount`: hidden at zero and while loading, capped at `99+`. The badge itself is `aria-hidden`; the link's accessible name carries the count ("Inbox, 5 unread"), and is plain "Inbox" without one.
- **`/inbox`** lists every Competition's Notifications newest first: title and body from the domain's `notificationText` in the current language, the Competition name when the item has one, a relative time and an unread marker. It is one reactive `notifications.list` query: "Show more" raises its `limit` by 20 rather than paginating, and the previous page stays on screen while the larger one loads.
- **Opening an item** marks it read, then navigates to its route; a refused mark shows a toast and still navigates. "Mark all read" clears every unread row at once. Neither is optimistic: the list and the bell update when the query does.
- An item whose kind needs a name that is gone (a hard-deleted row) makes `notificationText` throw and takes the inbox down. That is deliberate, not caught here.

## 7. Language

([i18n approach and language switch placement](https://github.com/andresatierf/urban-legends-v2/issues/41); contract in [ADR-0009](../adr/0009-paraglide-i18n-and-locale-contract.md))

- Two locales, bare tags `en` and `pt`. English is the base locale.
- **Resolution order**: `User.locale` (signed in) → the `locale` cookie → `navigator.languages` → `en`. `User.locale` is the truth; the cookie mirrors it so the first client render is in the right language before Convex resolves. The shared Paraglide strategy is `["cookie", "preferredLanguage", "globalVariable", "baseLocale"]` ([ADR-0009](../adr/0009-paraglide-i18n-and-locale-contract.md)), with the signed-in value written into the cookie. A switch reloads the page.
- **Switch placement**: signed in, `/profile` beside the theme toggle. Signed out, a compact EN/PT toggle in the phone header, the rail footer and on `/sign-in`. It is one component, `LanguageToggle`, which renders nothing unless the Session is `signedOut`, so there is one switch per session state.
- **Switch order**: signed in, the switch saves `User.locale` through `users.updateProfile` first, then writes the cookie and reloads. A refused save shows a toast and changes nothing. Signed out, it writes only the cookie and reloads. `setLocale` in `apps/web/src/lib/locale.ts` reloads through `reloadPage()` (`apps/web/src/lib/reload.ts`, the stub point for tests), and only when the locale actually changed, so the profile handler and `LocaleSync` both calling it after a save still gives one reload.
- **First signed-in page**: a User whose `locale` is unset gets the current resolved locale (cookie, then browser) written to `User.locale` once, by `LocaleSync` in `apps/web/src/convex.tsx`, on whatever route they land. It never writes `timezone`, which stays unset until the User picks one on `/profile`.
- `<html lang>` is set from `getLocale()` on the client at boot. There is no `paraglideMiddleware` and no `server.ts` ([ADR-0010](../adr/0010-web-renders-client-side-only.md)).
- **Translated**: every UI string, including lifecycle labels, role names, Notification kinds, validation and error text. **Never translated**: Competition, Team and Mission names, Mission criteria, Adjustment reasons, Evidence, Tier and Preset names (authored data).
- **Clocks**: scoring-relevant instants (Caps, the Registration period, Mission windows, the scoring window, an Entry's `occurredAt`) render in the **Competition's configured timezone** with the zone shown; personal timestamps ("2h ago", an Entry's recorded-at) render in the viewer's zone. `formatRelative` in `apps/web/src/lib/datetime.ts` gives the relative form up to a week ("now", minutes, hours, days), then a medium date in `User.timezone`, or the device zone while that is unset. Times are computed at render and do not tick.
- `pt` selects the plural category `one` for zero, so zero renders with the singular form ("0 membro"). This is correct CLDR, not a bug.

## 8. Theme and tokens

([Design tokens shared between web and mobile](https://github.com/andresatierf/urban-legends-v2/issues/40), [Spike: shared tokens.css](https://github.com/andresatierf/urban-legends-v2/issues/54); decision in [ADR-0008](../adr/0008-tailwind-v4-uniwind-and-shared-tokens.md))

- **Light / dark / system**, default `system`, one toggle on `/profile`, never in the header.
- The preference is **device-local**, in `localStorage`. A blocking script in the shell's `<head>` sets `dark` on `<html>` before first paint, following `prefers-color-scheme` while the setting is `system` ([ADR-0010](../adr/0010-web-renders-client-side-only.md)). Not stored on the User.
- `apps/web/src/styles.css` (token scope and fonts superseded by [ADR-0012](../adr/0012-shared-tokens-beyond-colour.md) and [`docs/design/tokens.md`](../design/tokens.md)) imports `@urban-legends/tokens/tokens.css` for the shared semantic colours and `--radius`, and keeps its own `@theme inline` mapping, `sidebar-*`, `chart-*`, fonts (`--font-sans` IBM Plex Sans, `--font-heading` Space Grotesk), `tw-animate-css`, the shadcn imports and `@layer base`.
- The dark variant is `@custom-variant dark (&:where(.dark, .dark *));`. The previous `(&:is(.dark *))` never matches the `<html>` element carrying the class and silently breaks the shared tokens.
