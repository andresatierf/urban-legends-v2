# Mobile layout spec

The screen tree, shell and navigation states of `apps/mobile` (Expo SDK 57, React Native 0.86, Expo Router, Uniwind). The mobile app serves **Players, Captains and Spectators** in **one selected Competition at a time**. There is no review or manage surface on mobile; those live on the web. This spec names screens and where they sit; it does not design their flows or their queries.

Terms follow `CONTEXT.md`. "Home", "Inbox", "Profile", "Settings", "tab bar" and "header" are UI names, not domain terms.

Decided on the [app layouts map](https://github.com/andresatierf/urban-legends-v2/issues/32); each section links the ticket that holds the reasoning. The web counterpart is [`web.md`](web.md). Tooling decisions: [ADR-0007](../adr/0007-expo-router-for-mobile-navigation.md) (navigation), [ADR-0008](../adr/0008-tailwind-v4-uniwind-and-shared-tokens.md) (styling and tokens), [ADR-0009](../adr/0009-paraglide-i18n-and-locale-contract.md) (i18n).

## 1. Navigation state

([Navigation states and gating across both apps](https://github.com/andresatierf/urban-legends-v2/issues/36))

State is **composed from three axes**, evaluated against the selected Competition. It is never a flat enum.

| Axis                                       | Values                                          | Source                                                    |
| ------------------------------------------ | ----------------------------------------------- | --------------------------------------------------------- |
| **Session**                                | `signedOut`, `provisioning`, `signedIn`         | Clerk session plus the `users` row                        |
| **Membership** in the selected Competition | **Spectator**, **Player**, **Captain**          | the User's live TeamMember (`teamMembers`)                |
| **Roles** overlay                          | Reviewer, Competition manager, Organizer, Admin | the role grants; on mobile they only add one line to Home |

- **Captain** is a Membership value, not a separate shell: same tabs, with Captain actions on the Team screen.
- **Competition `status`** gates write affordances. On `ended` the tab set does not change; the write actions disappear.

### Per state

| State                                                | What the app shows                                                                                                                                               |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `signedOut`                                          | **Sign in** only. Nothing is browsable signed out.                                                                                                               |
| `provisioning` (Clerk signed in, no `users` row yet) | A loading screen until the lazy upsert lands. No screen renders with a null User.                                                                                |
| Signed in, no Competition to select                  | **No Competition open**: an empty state with Switch Competition and Profile.                                                                                     |
| **Spectator**                                        | Four tabs: Home, Missions (read-only), Teams, Standings. During `registration`: the create-or-join path on Home, join and request actions on Teams, Create Team. |
| **Player**                                           | Five tabs: Home, Entries, Missions, My Team, Standings. Mission claiming, Recording Entries, Fulfilment.                                                         |
| **Captain**                                          | Player tabs; Captain actions on the My Team screen.                                                                                                              |
| Role holder                                          | Their Membership's tabs, plus one line on Home: "You review this Competition on the web", with a link.                                                           |
| Deleted mid-session                                  | The first authenticated query that finds `deletedAt` set forces sign-out to **Account no longer exists**.                                                        |

A Spectator gains the Entries tab and My Team the moment a live TeamMember exists.

### Selected Competition

- The selected Competition is **app state**, not a path segment: every screen reads it from one provider in the signed-in layout.
- **Default**, in order:
  1. the remembered Competition (device storage);
  2. an `active`/`registration` Competition with a live TeamMember;
  3. the most recent Competition in `registration`;
  4. none: the **No Competition open** state.
- `draft` Competitions never appear. `registration` and `active` appear in Switch Competition; `ended` appears under **Past**, read-only.
- **Switch Competition** is a full screen reached from Profile. Switching resets every tab's stack to its root.

## 2. Shell

([Prototype: mobile shell and tab structure](https://github.com/andresatierf/urban-legends-v2/issues/43); prototype on branch `prototype/43-mobile-shell`, not for merge)

- **Tab bar**, five section tabs in this order: **Home**, **Entries**, **Missions**, **My Team**, **Standings**. Spectators get **Home**, **Missions**, **Teams**, **Standings**.
- **Header** on every section screen: on the left a labelled **Menu** button that opens a modal drawer on `--scrim` (the Competition's name, Switch Competition, Inbox, Profile, Settings, and a visible Close); on the right the **Inbox bell** with the unread count, then the **Profile avatar**. None is a tab.
- **Detail and modal screens push above the tab bar** from the signed-in stack, so back returns to whichever tab was open.
- The headers and the shell's icons read the `--background` and `--foreground` tokens through `useCSSVariable`; each is listed in `src/theme/chromeTokens.ts`. The tab bar (`src/shell/TabBar.tsx`) is the app's own component, so it takes the same tokens as classes: `--background`, `--border`, `--primary` (active tab) and `--muted-foreground` (inactive tab). `Switch` (`src/components/Switch.tsx`) tints its track `--primary` / `--input` and its thumb `--primary-foreground`.

## 3. Screens

([Mobile screen inventory and tab structure](https://github.com/andresatierf/urban-legends-v2/issues/38))

### Tabs

| Tab               | Screen        | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home              | **Home**      | Status and dates; my Team's rank and points; what needs me (unfulfilled Participations; pending JoinRequests for Captains); the role-holder line. Spectator: the same overview, with create-or-join during `registration`.                                                                                                                                                                                                                                                                                                                          |
| Entries           | **Entries**   | The Team's Entries grouped Needs your part, Waiting for review and Done. Rejected Entries stay listed under Done with their reason.                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Missions          | **Missions**  | `missions.list`: `open` Missions ending soonest first, then `closed` ones most recently ended first; never drafts. Each row its title, points, window in the Competition's zone and status; a Player's row also its Team's state (Claimable, N left, Pending, Completed). A **Show** filter (all, open, closed) opens a Sheet of radios. A row pushes the Mission.                                                                                                                                                                                  |
| My Team           | **My Team**   | Roster with the Captain marked, JoinPolicy, the Team's **Ledger** last (`ledger.listForTeam`, newest first, **Show more** raising the limit; each row its date, User or "Team", source or `label`, signed amount muted on a Reversal, reason and a **Reversed** marker; `?focus=ledger` scrolls to it; no Adjustment authoring), Leave Team. Captain only: pending JoinRequests (accept, reject), send invite, Edit Team, Transfer captaincy, remove member.                                                                                        |
| Teams (Spectator) | **Teams**     | Team list with join/request actions during `registration`, and Create Team.                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Standings         | **Standings** | Teams ranked from `standings.forCompetition`: each row its rank (`#k`), name, total in points and, below the leader, the gap to the row above ("−10 to #1"). Tied Teams share a rank; a soft-deleted Team never appears. The viewer's own Team is marked **Your team** (`selected`). Headed **Final standings** once `ended`; an empty state with no live Teams. Every ledger write re-ranks the list live. A row pushes that Team's public **Team** screen. No separate per-User standings screen; other Teams are reached only through Standings. |

### Pushed above the tab bar

| Screen                   | Presentation | From                                    | Content                                                                                                                                                                                                                                                                                     |
| ------------------------ | ------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Entry**                | card         | Entries, Home, Inbox                    | Roster, Participations, Evidence, review status                                                                                                                                                                                                                                             |
| **Record Entry**         | modal        | Entries                                 | Tier, when, description, roster and Evidence                                                                                                                                                                                                                                                |
| **Fulfil Participation** | modal        | Entry, Home, Inbox                      | Evidence upload                                                                                                                                                                                                                                                                             |
| **Edit Entry**           | modal        | Entry (creator or Captain)              | Tier, when, description; remove members, add Teammates                                                                                                                                                                                                                                      |
| **Mission**              | card         | Missions, Inbox                         | Criterion, window in the Competition's zone, points, Teams completed. A Player also gets "N of M completions left", the Team's MissionClaims (each pushing the MissionClaim) and **Claim**, disabled with its reason (`claimBlockedBy`). No Record completion.                              |
| **Claim Mission**        | modal        | Mission (Players only)                  | Note, linked Entries, up to 10 images of Evidence                                                                                                                                                                                                                                           |
| **MissionClaim**         | card         | Mission, Inbox                          | `missionClaims.get`: status, rejection reason, note, linked Entries (each with its current status, pushing the Entry), Evidence (behind `viewEvidence`, opening the viewer). **Edit** and **Withdraw** (a `ConfirmSheet`) for the creator or Captain on a pending claim. No review actions. |
| **Edit claim**           | modal        | MissionClaim (creator or Captain)       | Note, linked Entries, replace Evidence                                                                                                                                                                                                                                                      |
| **Team**                 | card         | Standings, Teams                        | Public roster and per-User points breakdown                                                                                                                                                                                                                                                 |
| **Create Team**          | modal        | Teams, Home (Spectator, `registration`) | Name, JoinPolicy                                                                                                                                                                                                                                                                            |
| **Edit Team**            | modal        | My Team (Captain)                       | Name, JoinPolicy                                                                                                                                                                                                                                                                            |
| **Evidence viewer**      | modal        | Entry, MissionClaim, Participation      | One item of Evidence                                                                                                                                                                                                                                                                        |
| **Inbox**                | card         | header bell                             | The Notification inbox across every Competition                                                                                                                                                                                                                                             |
| **Profile**              | card         | header avatar                           | Clerk identity (read-only), display timezone; links to Settings and Switch Competition; Sign out                                                                                                                                                                                            |
| **Settings**             | card         | Profile                                 | Theme (light/dark/system), language (EN/PT), Notification preferences per Category with the push toggle                                                                                                                                                                                     |
| **Switch Competition**   | card         | Profile, No Competition open            | `registration`/`active` Competitions, `ended` under Past                                                                                                                                                                                                                                    |

Single-decision writes (accept, reject, join, leave, transfer captaincy, remove member) are actions or confirmation sheets on the owning screen, not screens.

- **Refusals are inline**, never a toast. A control that writes runs it through `useInlineRefusal()` (`src/components/InlineRefusal.tsx`) and renders `<InlineRefusal>` under itself; `run` resolves `true` only once the backend has accepted the write, and local state changes only then. Nothing is optimistic.
- **Joining** shows only in `registration`, when the backend still lets a JoinRequest land. That covers the Teams tab's per-row actions, Home's invites, requests and Captain's **Needs you** count, and the Captain's section on My Team (Join requests, Sent invites, Send invite). The Captain's pieces mount only for `membership === "captain"`: `teams.requests` and `teams.searchInvitees` refuse anyone else, and `useQuery` throws that refusal to the `(app)` error boundary. The request and invite inputs are `Sheet`s (`src/components/Sheet.tsx`), mounted only while open. `/teams?invite=<joinRequestId>` marks that Team's row `selected` and scrolls to it once the row reports its layout.
- **A Team's points** come from `standings.forTeam`, read in `TeamDetails` beside `teams.get`, so the Team screen and My Team show the same thing: the rank (absent on a deleted Team) and total under the head count, each roster row's points, a **Former members** group (only when someone left with points still on the Team), and a **Team awards** line. The lines add up to the total. Home's Team card shows the same rank and total.
- **My Team's roster actions** hang off the one `teams.get` read in `TeamDetails`, through its `memberActions` (in each roster row) and `children` (after the roster) slots; the public Team screen passes neither. Each write asks first in a `ConfirmSheet` (`src/components/ConfirmSheet.tsx`), which keeps its refusal inline and closes only once the write lands. Leave has three variants: a member gets **Leave team**; a Captain with others on the Team gets it disabled, with **Transfer captaincy first** under it; a Captain alone gets **Leave and disband**. All three send `teams.leave`. The Captain's rows for the other members carry **Transfer captaincy** and **Remove**. **Edit team** opens `/team/edit`, which shares its Name and JoinPolicy fields and client-side name check with Create Team (`src/teams/TeamFormSheet.tsx`, a Sheet). While the Team is under `teamSize.min`, a notice says how many more it needs. On `ended` none of this shows, only the roster. Once the viewer has no `teamId` (they left, disbanded, or were removed or had the Team deleted elsewhere), My Team, while focused, `<Redirect>`s to Home. It never reads `teams.get` itself, so the viewer's update unmounts `TeamDetails` before a deleted Team's `notFound` can reach the error boundary.
- **Entries** is grouped by status ([`screens.md`](../design/screens.md#lists-grouped-for-your-own-work-flat-with-filters-otherwise)): **Needs your part** (open Entries still waiting on the viewer's Fulfilment, each with an outline **Confirm my part** opening Fulfil Participation), **Waiting for review** (every other open Entry, pending or waiting on a Teammate), then **Done** (approved and rejected, with status Badges). An empty section is left out. The two open sections read `entries.listForTeam` whole (`incomplete` and `pending`, at the server's cap); Done is the newest-first `all` read less its open rows, ten more per "Show more", the only paged section. Home's **See all** opens the tab, Needs your part first. The tab sends a viewer with no live Team Home, as My Team does, because `listForTeam` refuses them. **Record entry** shows only while the Competition is `active`. Every `occurredAt` renders in the Competition's timezone, with the zone named.
- **The Entry screen** is gated by `entries.get`, not by Membership: the Team's members and reviewers read it at any status, any signed-in User once `approved`, and anyone else gets `notFound` through the `(app)` error boundary. Thumbnails show only when `get` returns Evidence ids (`viewEvidence`), each opening the **Evidence viewer** over `evidence.url`; a `null` url says the image is gone. `canFulfil` adds **Fulfil**, or **Replace evidence** once the viewer's Participation is fulfilled, both opening `/entries/[entryId]/fulfil`.
- **Record Entry** takes the Tier, the day and time, a description, the roster from the live Team (the viewer fixed first) and the creator's Evidence. Tiers and the Evidence range come from `entries.formOptions`. The date picker runs in the Competition's zone (`timeZoneName`), so it hands back the instant with no device-zone conversion, and the zone is named under the fields. Client checks (description length, image count) run before any upload; the server's refusals show inline under the button, `capReached` as its sentence. On success it replaces itself with the new Entry. Its fields are `EntryFields` and `RosterPicker` in `src/entries/EntryFields.tsx`, which Edit Entry reuses.
- **The Entry screen's writes** are `src/entries/EntryEditing.tsx`'s `EntryActions`. `canEdit` (the creator, or `captainTeam`) adds **Edit**, opening Edit Entry, and **Delete entry**; `canWithdraw` (a non-creator's own unfulfilled Participation) adds **Withdraw**. Both flags need an open Entry in an `active` Competition, so an approved or rejected Entry, or an ended Competition, shows none. Delete and Withdraw are `ConfirmSheet`s whose refusals stay inline in the sheet, `invalidTransition` worded as the Entry having changed meanwhile. Delete `dismissTo`s the Entries tab; while it runs the screen holds back its own `notFound` instead of throwing it to the boundary.
- **Edit Entry** (`/entries/[entryId]/edit`) says there is nothing to edit unless `canEdit`. It reuses `EntryFields`, seeded from the Entry, and Save sends `entries.update` with only what changed (Caps are re-checked when `occurredAt` moves), then `entries.addMembers` for the picked Teammates not yet on the roster, then `dismissTo`s the Entry. Refusals show under Save, `capReached` naming the member. Each roster member but the creator has **Remove {name}**, a `ConfirmSheet` over `entries.removeMember`, applied at once since it deletes their Evidence.
- **Claim Mission** (`/missions/[missionId]/claim`) and **Edit claim** (`/claims/[claimId]/edit`) share `ClaimForm` (`src/missions/ClaimForm.tsx`): the note, the Team's `missionClaims.linkableEntries` as checkboxes (newest first, "Show more entries" a page at a time) and Evidence through `EvidencePicker` and `uploadImage`, up to `CLAIM_EVIDENCE_MAX` (10). Client checks (note length, image count: the domain's `claimIssue`) run before any upload; the server's refusals show under the button through the domain's `claimRefusalText`, which web shares, `invalidTransition` as a closed Mission when claiming and as the claim having changed meanwhile when editing. Once the form is up it stays, so a claim made or reviewed meanwhile is refused inline rather than swapping the form away. Claim Mission says why when `canClaim` is false and on success replaces itself with the new MissionClaim. Edit claim says there is nothing to edit unless `canEdit`; it shows the claim's Evidence until **Replace evidence**, after which the picked images are the claim's whole set, and Save sends `missionClaims.update` with only what changed, then `dismissTo`s the MissionClaim.
- **Fulfil Participation** reads `entries.get` and finds the viewer's own Participation. It says there is nothing to fulfil unless `canFulfil`. Submitting replaces any earlier set, then `dismissTo`s the Entry.
- **Evidence** goes through `EvidencePicker` (`src/entries/EvidencePicker.tsx`): an Add evidence sheet with **Take photo** or **Choose from library**, multi-select limited to what is left of the allowance, and thumbnails with remove. `src/entries/uploadImage.ts` shrinks each image to 2048 px on the long edge as JPEG at 0.8 with `expo-image-manipulator`, posts it to `evidence.generateUploadUrl`, then calls the `registerUpload` action. Screen tests replace that module with `test/fakeUploadImage.ts`; `test/setup.ts` mocks the picker, the manipulator and the date picker.
- **Home's Needs you card** mounts while the Competition is `active` and the viewer has a live Team. It reads `listForTeam({ filter: "needsMe", limit: 3 })`, shows nothing when that is empty, and each row opens Fulfil Participation.
- **Display timezone** on Profile searches the domain's `TIMEZONES` list and stores the chosen zone; "Device timezone" clears it with `updateProfile({ timezone: null })`. The device zone (`expo-localization` `getCalendars()`) is only ever a label, never submitted, because the runtime can report legacy names the list refuses ([storage schema](../storage-schema.md)).
- **Push notifications** on Settings is five switches: **All categories** plus one per Category (team, review, competition, roles). Each switch writes `setNotificationPreferences` and has its own inline refusal. Each `value` comes straight from `getNotificationPreferences`, so a refused write snaps the switch back. All categories is on only when all four are; pressing it writes all four to the opposite value, so with some off it turns them all on. It has no mixed look (RN `Switch` has none). When `Notifications.getPermissionsAsync()` reports exactly `denied`, a line under the switches says push is off in system settings, with an **Open system settings** button (`Linking.openSettings()`). The status is re-read whenever the app becomes `active` again. The switches stay editable while denied. Settings does not request permission or register a token; `usePushRegistration()` does, after sign-in (section 5). Every route file is loaded when the router starts, so `test/setup.ts` mocks `expo-notifications` for every screen test. A screen that calls another `Notifications` function must add it to that mock.
- **Sign out** asks first with `Alert.alert` (Cancel / destructive Sign out). Confirming awaits `removePushToken({})`, ignores its failure, then calls `signOut()`: the token goes while the User can still be named, and a failed removal never keeps anyone signed in. The forced sign-out to Account no longer exists skips this; the deletion already removed the token.

### Outside the shell

**Sign in** (Clerk, sign-up included), **Provisioning**, **No Competition open**, **Account no longer exists**, **Not found**.

There are **no deep-link-only screens**: every push lands on a screen reachable by navigation.

## 4. Route tree

([Research: Expo Router on SDK 57 and push deep links](https://github.com/andresatierf/urban-legends-v2/issues/34), [ADR-0007](../adr/0007-expo-router-for-mobile-navigation.md))

Routes live in `src/app/`; `App.tsx` goes away. `package.json` `main` points at a small `index.ts` entry that imports, in this order, the plural polyfill (section 6), `./global.css` (section 7), then `expo-router/entry`. Nothing else lives in it. This is Expo's custom-entry pattern; a bare `"main": "expo-router/entry"` would leave no place that is guaranteed to run before the first route module.

File names below are the intended shape; the skeleton may rename a file but not move a screen between the tab bar and the stack.

```text
src/app/
  _layout.tsx                        providers (Clerk, Convex, theme, i18n), splash, root Stack with Stack.Protected guards
  sign-in.tsx                        guard: signed out
  account-deleted.tsx                guard: the forced sign-out (set by the (app) gate before signOut())
  +not-found.tsx
  (app)/_layout.tsx                  guard: signed in; provisioning gate; selected-Competition provider; push bridge; Stack
  (app)/no-competition.tsx           guard: no selected Competition
  (app)/(tabs)/_layout.tsx           tab bar; every tab screen declared, hidden per Membership
  (app)/(tabs)/index.tsx             Home
  (app)/(tabs)/entries.tsx           Entries           (Player, Captain)
  (app)/(tabs)/missions.tsx          Missions
  (app)/(tabs)/team.tsx              My Team           (Player, Captain)
  (app)/(tabs)/teams.tsx             Teams             (Spectator)
  (app)/(tabs)/standings.tsx         Standings
  (app)/entries/[entryId].tsx        Entry
  (app)/entries/new.tsx              Record Entry          (modal)
  (app)/entries/[entryId]/fulfil.tsx                  Fulfil Participation (modal)
  (app)/entries/[entryId]/edit.tsx                    Edit Entry           (modal)
  (app)/missions/[missionId].tsx     Mission
  (app)/missions/[missionId]/claim.tsx                Claim Mission (modal)
  (app)/claims/[claimId].tsx         MissionClaim
  (app)/claims/[claimId]/edit.tsx                     Edit claim           (modal)
  (app)/teams/[teamId].tsx           Team
  (app)/teams/new.tsx                Create Team           (modal)
  (app)/team/edit.tsx                Edit Team             (modal)
  (app)/evidence/[evidenceId].tsx    Evidence viewer       (modal)
  (app)/inbox.tsx                    Inbox
  (app)/profile.tsx                  Profile
  (app)/settings.tsx                 Settings
  (app)/switch-competition.tsx       Switch Competition
```

- **Guards** use `<Stack.Protected guard>`, never `Redirect` in a layout. The root guard waits for Clerk's `isLoaded` with the splash screen up. The root layout always renders a navigator on first render; the provisioning loading view lives in `(app)/_layout.tsx`, never in the root.
- **Fulfil Participation is keyed by Entry**, not Participation: the `participationRequested` payload carries only `entryId`, and a Participation is unique per (Entry, User), so the screen finds the viewer's own from the Entry.
- `(app)/_layout.tsx` sets `unstable_settings = { anchor: "(tabs)" }` so a deep-linked detail screen has the tab bar beneath it.
- **Hiding tabs**: every tab screen stays declared; Membership hides Entries and My Team for Spectators and Teams for Players (`href: null` on JS `Tabs`, the hidden option on native tabs). Whether the bar is `NativeTabs` or JS `Tabs` is the skeleton's call, as long as each section screen gets the header with bell and avatar.
- **Typed routes** on (`experiments.typedRoutes: true`); CI generates the route types before `tsc --noEmit`. Dynamic hrefs are objects: `{ pathname: "/entries/[entryId]", params: { entryId } }`.
- Import navigation from `expo-router/*` only; `@react-navigation/*` imports fail the SDK 57 bundler. Section 6 of the [Expo Router research note](../research/expo-router-sdk57.md) lists the traps older docs lead into.

## 5. Push taps and Inbox taps

- **One pure function**, `notificationHref` in `src/notifications/href.ts`, maps a flat `{ kind, competitionId, ...ids }` to `{ competitionId, href }` with a typed `Href`. Push taps pass the push `data`; Inbox taps pass `{ ...item.event, competitionId: item.competitionId }`.
- If the payload's Competition differs from the selected one, **switch the selected Competition first**, then navigate.
- Anything unmappable falls back to the Inbox: a role kind, an unknown kind, a missing or non-string id, or no `competitionId`. The fallback carries no Competition, so nothing is selected.
- **An Inbox tap** awaits `markRead` and ignores a refusal, then navigates, so a tap always goes somewhere. The shared step never marks read; its caller does.
- **The bridge**, `usePushBridge()` in `src/notifications/push.ts`, is called at the top of `ShellNavigator` in `(app)/_layout.tsx`: under the auth guard, so a signed-out cold start that bounces to Sign in does not consume the tap, and inside the selected-Competition provider. Its effect runs once; it reads the latest `navigate` and `markRead` from a ref, because `navigate` changes with the selected Competition and re-subscribing would re-read the last response.
  1. On mount, read `Notifications.getLastNotificationResponse()` (cold start; synchronous in SDK 57).
  2. Subscribe with `Notifications.addNotificationResponseReceivedListener` (warm and foreground).
  3. Act only on `DEFAULT_ACTION_IDENTIFIER`, and once per `request.identifier`, since the cold-start read and the listener can deliver the same response.
  4. If the push `data` carries a string `notificationId`, await `markRead` and ignore a refusal, as an Inbox tap does.
  5. Call `useNotificationNavigation()`'s step, the one Inbox taps use: select the Competition if it differs, then `router.push(href)`. Not `withAnchor`: the (app) stack sets no anchor, so it would only write `initial: false` into the target's params.
  6. Call `Notifications.clearLastNotificationResponseAsync()`. The sync `clearLastNotificationResponse` is deprecated in SDK 57.

  Expo Router's linking never reads notification responses, so nothing else does this.

- **Registration**, `usePushRegistration()` in the same module, runs in `SignedIn`, so only after provisioning, once per mount; signing in as another User in the same launch registers again. It asks for permission only while it is `undetermined`, and stops unless the answer is `granted`. On Android it creates the `default` channel first, since a token needs one. It reads the EAS projectId from `Constants.expoConfig.extra.eas.projectId`, falling back to `Constants.easConfig.projectId`, then sends `getExpoPushTokenAsync({ projectId })`'s token to `registerPushToken`. A missing projectId, or any failure, logs one `console.warn` and the app carries on without push. No build sets a projectId yet (no `eas init`), so today every build lands on that warning.
- SDK 57 hides foreground notifications unless `setNotificationHandler` says otherwise; `push.ts` sets it at module scope to show a banner and a list entry, with no sound and no badge. The `expo-notifications` config plugin is in `app.json`. Push needs a development build, not Expo Go. `app.json` sets a `scheme`.
- **Tests** get a default `expo-notifications` mock from `test/setup.ts`: permission `denied`, no last response, a token request that rejects. Screen tests that count mutations rely on this, since a `granted` default would send `registerPushToken` in every one. A test that needs a projectId sets `Constants.__rawManifest_TEST` and restores it afterwards; under jest-expo the manifest is `{}`.

All 21 kinds:

| Kinds                                                                                                                                 | Lands on                                   |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `joinRequestReceived`, `joinRequestAccepted`, `inviteAccepted`, `memberJoined`, `memberLeft`, `memberRemoved`, `captaincyTransferred` | My Team                                    |
| `inviteReceived`                                                                                                                      | Teams, with the invite highlighted         |
| `joinRequestRejected`, `teamDeleted`                                                                                                  | Teams                                      |
| `participationRequested`                                                                                                              | Fulfil Participation for that Entry        |
| `entryApproved`, `entryRejected`                                                                                                      | Entry                                      |
| `missionClaimApproved`, `missionClaimRejected`                                                                                        | MissionClaim                               |
| `adjustmentPosted`                                                                                                                    | My Team, scrolled to the Ledger            |
| `missionOpened`                                                                                                                       | Mission                                    |
| `competitionStarted`                                                                                                                  | Home                                       |
| `competitionEnded`                                                                                                                    | Standings                                  |
| `roleGranted`, `roleRevoked`                                                                                                          | Inbox (there is no role surface on mobile) |

"Highlighted" and "scrolled to" are search params on the tab route (`/teams?invite=<joinRequestId>`, `/team?focus=ledger`), so the target stays a normal, typed `Href`.

## 6. Language

([i18n approach and language switch placement](https://github.com/andresatierf/urban-legends-v2/issues/41), [Task: confirm Paraglide plurals on a real Hermes device build](https://github.com/andresatierf/urban-legends-v2/issues/56); contract in [ADR-0009](../adr/0009-paraglide-i18n-and-locale-contract.md))

- Two locales, bare tags `en` and `pt`. English is the base locale.
- **Resolution order**: `User.locale` (once signed in) → the device-storage mirror → `Localization.getLocales()` → `en`. `User.locale` is the truth; the mirror lets the first frame render in the right language before Convex resolves. The switch writes both.
- **Switch** in Settings, beside theme. It saves first: `users.updateProfile({ locale })` must succeed before `setLocale` applies the language and writes the mirror, so a refused save leaves the screen, the mirror and `User.locale` unchanged. Theme, being device-local, applies at once.
- **First sign-in** stores the locale the app opened in: when the signed-in `User` has no `locale`, `SignedIn` in `(app)/_layout.tsx` calls `updateProfile({ locale })` once, after the provider's `ready` flag says the mirror or device locale has been restored. Without that wait, a `pt` mirror would remount the gate (the provider keys its subtree on the locale) after the default `en` had already been stored. A failed write is ignored; the next launch retries it.
- **Re-rendering is mobile's job**: Paraglide's `setLocale()` has no React binding, so the i18n provider in the root layout holds the locale in React state and re-renders the tree when it changes.
- **The plural polyfill is required.** Hermes has no `Intl.PluralRules`, and without it the first plural throws at render time, which no type check catches. The `index.ts` entry (section 4) imports `@formatjs/intl-pluralrules/polyfill-force.js` and `@formatjs/intl-pluralrules/locale-data/en.js` / `pt.js` **first**, before anything imports `@urban-legends/i18n`, **never lazily**. The `.js` extensions are needed.
- **Relative time** in the Inbox ("5 minutes ago") goes through Paraglide plural messages (`inbox.minutesAgo`, `inbox.hoursAgo`, `inbox.daysAgo`), then a date in the User's time zone past 7 days. Never `Intl.RelativeTimeFormat`: Hermes lacks it, so it passes jest on Node and crashes on device.
- **Push text** is rendered by Convex at send time in `user.locale ?? "en"` and frozen in the payload; the Inbox re-renders in the current language. After a language switch, the tray and the Inbox can disagree. This is accepted, not a bug.
- **Translated** vs **never translated**, clocks and the `pt`-zero plural: as in [`web.md` section 7](web.md#7-language).

## 7. Theme, tokens and fonts

([Design tokens shared between web and mobile](https://github.com/andresatierf/urban-legends-v2/issues/40), [Spike: shared tokens.css](https://github.com/andresatierf/urban-legends-v2/issues/54); decision in [ADR-0008](../adr/0008-tailwind-v4-uniwind-and-shared-tokens.md))

- **Light / dark / system**, default `system`, one toggle in Settings.
- The preference is **device-local**, in on-device storage, restored at launch before `Uniwind.setTheme(...)`. Not stored on the User. `app.json` `userInterfaceStyle` becomes `automatic`.
- `global.css`: `@import "tailwindcss"; @import "uniwind"; @import "@urban-legends/tokens/tokens.css";` then mobile's own `@theme inline` mapping and font tokens. No `sidebar-*` or `chart-*`.
- The stored preference lives under the key `theme` (the same key as web), read by the pure resolver in `src/theme/preference.ts`; anything but `light`, `dark` or `system`, or a failed read, resolves to `system`. `ThemeProvider` passes it straight to `Uniwind.setTheme`, which takes `system` itself and also sets `Appearance`, so `<StatusBar style="auto">` follows. `useTheme()` exposes `{ preference, setTheme }` for the Settings toggle.
- **The splash hides the unthemed frames.** `ThemeProvider` holds the splash from module scope and hides it only after `Uniwind.setTheme` has run with the stored preference and React has committed. It renders its children on the first render, never `null`, so it can sit in the root layout (section 4). The i18n provider will hold the splash too; whichever lands second makes `hideAsync` wait for both, or the first one ready releases it early.
- **Fonts** ([ADR-0012](../adr/0012-shared-tokens-beyond-colour.md), [`docs/design/tokens.md`](../design/tokens.md#per-app)): one family, `--font-sans: "Atkinson Hyperlegible Next"`, no `--font-heading`, no fallback list and no per-platform (iOS/Android) values. Weight comes from `font-regular` and `font-semibold` (Tailwind's other weights and sizes are reset in `global.css`), never from a per-weight family name; under iOS Bold Text `src/theme/boldText.ts` steps `--weight-regular` up to 600. Static 400 and 600 from `@expo-google-fonts/atkinson-hyperlegible-next`, embedded at build time by the `expo-font` config plugin in `app.json`: iOS takes the family name from the TTF, and Android uses the plugin's object syntax with `fontFamily` set to the same name, so it is one XML font family that selects by weight. Adding a weight means adding its TTF to both the `ios` and `android` lists. No runtime `useFonts`, no variable TTFs, no italics.
- Config-plugin fonts are only in a **dev build**; Expo Go shows the system font, which is expected.
- `uniwind-types.d.ts` is generated and committed so `bun run typecheck` passes on a fresh clone without starting Metro. Never hand-edit it; after changing the themes in `global.css`, regenerate it in `apps/mobile` with `bunx uniwind generate-artifacts --css ./global.css` and commit the result.
- Three Uniwind traps from the spike:
  - `cssEntryFile` in `metro.config.js` must be **project-relative** (`"./global.css"`). An absolute path bundles without error and every className silently resolves to nothing.
  - `global.css` is imported from the `index.ts` entry; the Metro config alone does not pull it in.
  - `apps/mobile` has a `uniwind-env.d.ts` with `/// <reference types="uniwind/types" />` and `declare module "*.css";`.
- Avoid `ios:` / `android:` variants until Uniwind #668 is fixed.
