---
status: accepted
---

# Expo Router for mobile navigation, with push taps bridged by hand

`apps/mobile` navigates with **Expo Router** on SDK 57: file-based routes in `src/app/`, an `(app)` signed-in stack holding a `(tabs)` group, detail and modal screens pushed above the tab bar, and auth gating through `<Stack.Protected guard>`. It is the SDK's own router, already bundled with the version we pin, it gives typed routes (`experiments.typedRoutes`), and its file tree reads the same way as the web app's file-based TanStack routes. The selected Competition is app state, not a path segment, because mobile shows one Competition at a time.

Expo Router's native linking does not handle notifications: it reads only the launch URL and never looks at `expo-notifications`. The signed-in layout therefore bridges push taps itself: it reads `getLastNotificationResponse()` on mount (cold start), subscribes with `addNotificationResponseReceivedListener` (warm), maps the payload's `{ kind, competitionId, ...ids }` to a typed `Href` in one pure function that the Inbox also uses, switches the selected Competition if the payload names another, pushes with `withAnchor`, and clears the response. The bridge sits under the auth guard so a signed-out cold start does not use up the tap.

Decided on the [app layouts map](https://github.com/andresatierf/urban-legends-v2/issues/32), on the findings of [Research: Expo Router on SDK 57 and push deep links](https://github.com/andresatierf/urban-legends-v2/issues/34) ([note](../research/expo-router-sdk57.md)); the screen tree is in [`docs/layouts/mobile.md`](../layouts/mobile.md).

## Considered options

- **Expo Router** (chosen): the SDK's default, typed routes, `Stack.Protected` for Clerk gating, a documented pattern for notification taps.
- **React Navigation directly**: the same native navigators underneath, but hand-written linking config and route types. Since SDK 56 the bundler rejects `@react-navigation/*` imports inside an Expo Router app, so mixing the two is not an option either.
- **A Competition id in every mobile path** (`/c/[competitionId]/...`), mirroring web: rejected. Mobile has no URL bar or share links, and one selected Competition held in app state keeps every tab's href short. The one place a Competition crosses in from outside, a push payload, switches the selection before navigating.

## Consequences

- `apps/mobile` loses `App.tsx`; `package.json` `main` points at a small `index.ts` that imports the `Intl.PluralRules` polyfill and `global.css` before `expo-router/entry` (ADR-0008, ADR-0009).
- Write code SDK 58 will accept now, since SDK 58 rewrites the router: complete hrefs, `useRouter()` instead of the module-level `router`, every tab screen declared (hidden per Membership, never conditionally omitted), `unstable_settings.anchor` instead of `initialRouteName`, no `redirectTo` on `Stack.Protected` (SDK 58 only). Only `/versions/v57.0.0/` docs apply.
- CI must generate route types before `tsc --noEmit`.
- Push needs a development build; Expo Go cannot receive push on Android. SDK 57 hides foreground notifications unless `setNotificationHandler` shows them.
- Clerk's package is `@clerk/expo` (not the deprecated `@clerk/clerk-expo`). The root guard waits for `isLoaded` with the splash screen up, and the root layout always renders a navigator on first render.
