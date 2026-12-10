# Research: Expo Router on SDK 57 and push deep links

Resolves [#34](https://github.com/andresatierf/urban-legends-v2/issues/34), part of the
[app layouts map (#32)](https://github.com/andresatierf/urban-legends-v2/issues/32).
Researched 2026-09-18 against primary sources only: the versioned Expo SDK 57 reference at
`docs.expo.dev/versions/v57.0.0/`, the Expo Router guides, the `expo/expo` repo at the
`sdk-57` branch (package.json, CHANGELOGs, `expo-router` source, the default template), the
npm registry, Clerk's Expo docs, and Convex's Clerk docs source. The push payload assumed
throughout is `data: { notificationId, kind, competitionId? }` from
[`convex-expo-push-notifications.md`](./convex-expo-push-notifications.md).

## TL;DR

- **Versions.** SDK 57 is `expo@57.0.23`, `expo-router@57.0.21`, `expo-notifications@57.0.19`,
  React Native 0.86. Since SDK 55 Expo packages carry the SDK number as their major, so
  `expo-router` is 57.x, not 3.x/4.x/5.x. SDK 57 is npm `latest`; SDK 58 is `next`
  (`expo@58.0.0-preview.3`, `expo-router@58.0.4`) and is a large router rewrite. [S1][S2][S3]
- **Docs caveat.** Only `/versions/v57.0.0/` is pinned. The unversioned `/router/...` guides
  already describe SDK 58 in places and flag it with "Available in SDK 58 and later"; those
  flags are load-bearing (`redirectTo`, `expo-router/native-tabs`). [S4][S5]
- **Conventions.** Routes live in `src/app/` (template default since SDK 55; `src/app` wins
  over `app`). `package.json` `main` is `"expo-router/entry"`, so `App.tsx` and
  `registerRootComponent` go away; the root `src/app/_layout.tsx` replaces `App.tsx`.
  `_layout.tsx` returns `<Stack />`, `<Tabs />`, `<NativeTabs />` or `<Slot />`; `(group)`
  directories are invisible to the URL; `[param].tsx` is dynamic; `+not-found.tsx` and
  `+native-intent.tsx` are special. [S6][S7][S8][S9]
- **Native tabs on SDK 57** import from `expo-router/unstable-native-tabs` (the default
  template does this); `expo-router/native-tabs` is SDK 58. [S10][S11]
- **Typed routes** are opt-in via `experiments.typedRoutes: true` (the template sets it);
  types are generated on `npx expo start`, or `npx expo customize tsconfig.json` in CI, into
  a git-ignored `expo-env.d.ts` plus `.expo/types`. Dynamic hrefs must be objects
  `{ pathname: '/competitions/[competitionId]', params: { competitionId } }`. [S12][S13]
- **Auth gating** is `<Stack.Protected guard={...}>` (SDK 53+); a failing guard sends the user
  to the anchor route or the first accessible screen, and `redirectTo` is **SDK 58 only**.
  The `Redirect`-in-a-layout pattern is the SDK <= 52 approach. With Clerk the guard must
  wait for `isLoaded`; Clerk's Expo package is now `@clerk/expo` (v4.6.8, peer
  `expo >=54 <58`), `@clerk/clerk-expo` is deprecated. [S14][S15][S16][S17]
- **Push to screen.** Expo Router's native linking reads only the launch URL
  (`Linking.getLinkingURL()` on iOS, `getInitialURL` with a timeout on Android) and its
  source carries a `TODO(EvanBacon): define some policy around notifications`; it does
  **not** look at notification responses. The app bridges: on mount read
  `Notifications.getLastNotificationResponse()` (cold start), subscribe with
  `addNotificationResponseReceivedListener` (warm/foreground), map `data` to an `Href`,
  call `router.push`, then `clearLastNotificationResponse()`. The async variants are
  deprecated. [S18][S19][S20][S21]
- **Push needs a development build**; remote notifications do not work in Expo Go on Android
  since SDK 53. In SDK 57 a foreground notification is hidden unless
  `setNotificationHandler` says otherwise; SDK 58 flips that default. [S20][S22]

## 1. Versions and what "SDK 57" pins

| Package              | SDK 57 version                                         | Source |
| -------------------- | ------------------------------------------------------ | ------ |
| `expo`               | 57.0.23 (`sdk-57` and `latest` dist-tags)              | [S1]   |
| `expo-router`        | 57.0.21 (`sdk-57` and `latest`); 58.0.4 is `next`      | [S2]   |
| `expo-notifications` | 57.0.19                                                | [S3]   |
| `expo-linking`       | ~57.0.10 (template)                                    | [S11]  |
| React Native         | 0.86, "intended to have no breaking changes from 0.85" | [S23]  |
| `@clerk/expo`        | 4.6.8 (2026-09-15), peer `expo >=54 <58`               | [S17]  |

`expo-router` 57.0.0 (2026-06-25) itself has a single changelog line (a type fix); the
57.x patch line added `expo-router/native-stack` and `expo-router/js-stack` subpaths, screen
error boundaries, `LocaleProvider`, and native-tabs fixes. The SDK 57 release post's only
router item is `Stack.Toolbar.Badge` placement on Android. In other words the SDK 56 -> 57
router is incremental; the disruptive changes are SDK 56 (react-navigation import ban) behind
us and SDK 58 (state rewrite) ahead. [S24][S23][S25][S26]

The docs site serves Markdown for agents: append `.md` or send `Accept: text/markdown`;
`https://docs.expo.dev/llms.txt` is the page map. The `/versions/latest/` prefix currently
resolves to v57.0.0, but unversioned guide pages are edited ahead of releases, so treat any
"SDK 58 and later" callout as not available to us. [S27][S4]

## 2. File conventions

### Entry point and directory

- `package.json` `"main": "expo-router/entry"`. A custom entry (`index.js` that imports
  side effects then `import 'expo-router/entry'` last) is allowed for polyfills/analytics.
  `apps/mobile/index.ts` (`registerRootComponent(App)`) and `App.tsx` are replaced by the
  root layout. [S7]
- Routes go in `src/app/` (top-level `src` is the template default since SDK 55; `src/app`
  takes precedence over `app`; config files, `public`, `app.json` stay at the root). Set
  `"paths": { "@/*": ["./src/*"] }` in `tsconfig.json`. Changing the routes root via the
  plugin `root` option is "highly discouraged". [S8]
- Only routes go under `src/app`; anything else there is treated as a route. Components,
  hooks, constants live in `src/components`, `src/hooks`, etc. [S6]
- Install set for an existing project: `expo-router react-native-safe-area-context
  react-native-screens expo-linking expo-constants expo-status-bar` via `expo install`;
  add `"expo-router"` to `plugins`, a `scheme`, and `experiments.typedRoutes`. [S7][S9]

### Notation

| Name                                       | Meaning                                                                                        | Source    |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------- | --------- |
| `home.tsx`, `feed/favorites.tsx`           | static route `/home`, `/feed/favorites`                                                        | [S6]      |
| `[competitionId].tsx`                      | dynamic segment; read with `useLocalSearchParams`                                              | [S6]      |
| `[...rest].tsx`                            | catch-all; value is `string[]`                                                                 | [S28]     |
| `(tabs)/`                                  | route group, omitted from the URL; `(a,b)` shares one screen between groups                    | [S6][S29] |
| `index.tsx`                                | default route of its directory; the first `index.tsx` matching `/` is the app's initial screen | [S6][S30] |
| `_layout.tsx`                              | not a page; declares how sibling routes relate (Stack/Tabs/Slot); rendered before its children | [S6]      |
| `+not-found.tsx`                           | unmatched routes                                                                               | [S6]      |
| `+native-intent.tsx`                       | exports `redirectSystemPath({ path, initial })` to rewrite incoming native URLs                | [S6][S31] |
| `+html.tsx`, `+middleware.ts`              | web-only                                                                                       | [S6]      |
| `*.native.tsx` / `*.web.tsx` / `*.ios.tsx` | platform-specific modules (also for route files when `platformRoutes` is on)                   | [S30][S9] |

Reserved param names (never put them in a payload or href): `screen`, `params`, `initial`,
`state`. Our `notificationId`, `kind`, `competitionId` are fine. [S28]

### Layouts

- **Root layout** (`src/app/_layout.tsx`) is "where you would put the initialization code
  that may have previously gone inside an App.jsx": fonts, splash screen, providers. It must
  render a navigator (or `<Slot />`) on the first render; conditionally returning a loading
  view from the root layout and then navigating throws `Attempted to navigate before
  mounting the Root Layout component`. Push the conditional down into a nested group layout,
  or keep the splash screen up instead of returning early. [S30][S32]
- **Stack**: `import { Stack } from 'expo-router'` renders React Navigation's native stack.
  Files in the directory are automatically screens; `<Stack.Screen name="[competitionId]"
  options={...} />` only sets options and `name` is the file name without extension. Do not
  add a nested `_layout` just to add a URL segment. [S30]
- **JavaScript tabs**: `import { Tabs } from 'expo-router'` (bottom tabs); declare
  `<Tabs.Screen>` entries to control order, title, icon. `options={{ href: null }}` hides a
  route from the bar. [S30][S26]
- **Native tabs** (Android/iOS): `import { NativeTabs } from 'expo-router/unstable-native-tabs'`
  on SDK 54-57, `<NativeTabs.Trigger name="index"><NativeTabs.Trigger.Label/>
  <NativeTabs.Trigger.Icon src=.../></NativeTabs.Trigger>`. The default template pairs
  `app-tabs.tsx` (native tabs) with `app-tabs.web.tsx` (headless `expo-router/ui` tabs) and
  renders `<AppTabs />` from the root layout. With native tabs every tab mounts eagerly,
  so a tab's inner stack already sits at its first screen when you link into it. [S10][S11][S29]
- **Slot**: layout without a navigator (header/footer around the child). [S30]
- **`unstable_settings`**: `export const unstable_settings = { anchor: 'index' }` in a
  stack's layout gives deep links a back destination; `initialRouteName` is deprecated in
  favour of `anchor` and the prop is removed in SDK 58. `withAnchor` on `Link`/`router.push`
  loads the anchor under the target when navigating into a new layout. `unstable_settings`
  does not work with async routes. [S33][S26]

### Recommended shape (input for #38 and #42, not a decision)

Following the "stacks inside tabs" and "detail above the tab bar" patterns the docs
recommend for iOS-like back behaviour [S29]:

```text
apps/mobile/
  package.json                      "main": "expo-router/entry"
  app.json                          plugins: ["expo-router", ...], scheme, experiments.typedRoutes
  src/app/_layout.tsx               ClerkProvider > ConvexProviderWithClerk > splash controller > RootNavigator (Stack + Protected)
  src/app/sign-in.tsx               accessible only while signed out
  src/app/(app)/_layout.tsx         Stack: "(tabs)" + detail screens pushed above the tab bar; notification observer lives here
  src/app/(app)/(tabs)/_layout.tsx  NativeTabs (native) / Tabs or expo-router/ui (web)
  src/app/(app)/(tabs)/index.tsx    competitions list
  src/app/(app)/(tabs)/notifications.tsx
  src/app/(app)/(tabs)/profile.tsx
  src/app/(app)/competitions/[competitionId].tsx
  src/app/+not-found.tsx
```

Keeping `competitions/[competitionId]` in the `(app)` stack rather than inside a tab means a
push from any tab (or from a notification) lands above whichever tab is open and back returns
to it; putting it inside a tab's stack switches tabs instead. [S29]

## 3. Typed routes

- Enable with `experiments.typedRoutes: true` in `app.json` (docs still call it beta; the
  SDK 57 default template enables it together with `reactCompiler`). [S12][S11]
- Types are generated when the dev server starts. For CI type checks without a dev server run
  `npx expo customize tsconfig.json`; this also adds `expo-env.d.ts` and `.expo/types/**/*.ts`
  to `include`, creates the git-ignored `expo-env.d.ts`, and updates `.gitignore`. The
  current `apps/mobile` `typecheck` script (`tsc --noEmit`) needs that generation step first
  or `Href` collapses to `string`. [S12][S7]
- With types on, `<Link href>` and `router.push/navigate/replace` accept only real routes.
  Dynamic routes must be objects: `router.push({ pathname: '/competitions/[competitionId]',
  params: { competitionId } })`; a string `/competitions/${id}` also typechecks, `"/competitions/[competitionId]"`
  as a string does not. Relative paths (`./x`) are not typed; use `useSegments()` to build
  tab-relative hrefs. `Href` and `Route` types are exported from `expo-router`. [S12][S34]
- Params: `useLocalSearchParams<'/competitions/[competitionId]'>()` types route params from
  the path; search params are typed with a second generic
  `useLocalSearchParams<'/x/[id]', { tab?: string }>()`. Prefer `useLocalSearchParams` in
  stacks (updates only while focused); `useGlobalSearchParams` re-renders every mounted
  screen on every URL change. [S12][S28]
- `experiments.typedRoutes` also adds global types (`process.env.NODE_ENV`, CSS module
  imports, Metro `require.context`) and augments `react-native` types for web props. [S12]

## 4. Protected routes and Clerk

### Expo Router side

- `<Stack.Protected guard={bool}>` wraps `<Stack.Screen>` children. When the guard is false
  the screens are inaccessible; navigating to one (including via deep link or cold-start URL)
  redirects to the anchor route or the first accessible screen; when a guard flips true ->
  false while the user is inside, they are redirected and those history entries are removed.
  Guards nest. A screen may be declared once only. `Tabs.Protected` exists for tabs. [S14]
- `redirectTo="/sign-in"` on `Protected` is **SDK 58 and later**. On SDK 57 order the screens
  so the desired fallback is the first accessible one (the docs' example: `index` protected,
  `login` next, so `login` is where the router lands). [S14][S26]
- Protected routes are client-side only; they control navigation, not data. Convex-side
  authorization still applies. [S14]
- The canonical layout (docs' authentication guide): root `_layout.tsx` provides the session
  context and a `SplashScreenController` that keeps the splash screen visible until auth has
  loaded, then `RootNavigator` renders `<Stack>` with `<Stack.Protected guard={!!session}>
  <Stack.Screen name="(app)"/></Stack.Protected>` and `<Stack.Protected guard={!session}>
  <Stack.Screen name="sign-in"/></Stack.Protected>`. Both `SplashScreen.preventAutoHideAsync()`
  and the guard evaluation must not run before the auth state is known. [S15]
- The older pattern, `if (!session) return <Redirect href="/sign-in" />` in `(app)/_layout.tsx`,
  is documented as "SDK 52 and earlier". It still works (`Redirect` is
  `router.replace` inside `useFocusEffect`) but agents should not reach for it first. [S16][S35]

### Clerk side

- Package: `@clerk/expo` (Core 3). `@clerk/clerk-expo` is marked deprecated on npm with
  "Migrate to @clerk/expo". Install `@clerk/expo expo-secure-store` (plus
  `expo-auth-session expo-crypto expo-web-browser` for hosted auth, or `expo-dev-client`
  for native components, which cannot run in Expo Go). [S17][S36]
- Provider in `src/app/_layout.tsx`: `<ClerkProvider publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY}
  tokenCache={tokenCache}>` with `import { tokenCache } from '@clerk/expo/token-cache'`;
  without `tokenCache` sessions are in-memory only. [S36][S37]
- Gating: `const { isLoaded, isSignedIn } = useAuth()`. Clerk's own guidance for Expo Router:
  "Always check isLoaded before isSignedIn. Skipping this check causes premature redirects on
  every cold start"; with `Stack.Protected` keep the splash screen up while `!isLoaded`,
  and call `SplashScreen.preventAutoHideAsync()` at module scope. [S38]
- Convex wiring: replace `<ConvexProvider>` with `<ConvexProviderWithClerk client={convex}
  useAuth={useAuth}>` inside `<ClerkProvider>`. For data-loading UI use Convex's
  `<Authenticated>/<Unauthenticated>/<AuthLoading>` or `useConvexAuth()`, because Clerk's
  `isSignedIn` turns true before Convex has fetched and validated the JWT. Route guards can
  key off Clerk's `isSignedIn` (navigation) while screens key off Convex (data). [S39]

## 5. From push payload to screen

### What Expo Router does on its own

On native, Expo Router's linking config supplies its own `getInitialURL`: on iOS it returns
`Linking.getLinkingURL()` (the URL the app was launched or resumed with), on Android
`getInitialURLWithTimeout()`; if that is null (launched from the home screen) it falls back
to the root URL. The fallback sites are annotated `// TODO(EvanBacon): define some policy
around notifications.` Subsequent URLs come from `Linking.addEventListener('url', ...)`;
both paths run `+native-intent`'s `redirectSystemPath` if present. Nothing in this code
consults `expo-notifications`. A tap on a push notification is therefore **not** a deep link
as far as the router is concerned, unless the app turns it into one. [S18][S19]

There is no `linking` prop to configure: Expo Router owns the `NavigationContainer` and
`LinkingOptions` (SDK 58 removes even the compat exports). The React Navigation
`linking.getInitialURL/subscribe` recipe in the notifications docs applies only to apps
that render `NavigationContainer` themselves. [S20][S26]

### The bridge (the documented pattern)

The SDK 57 notifications reference gives an Expo Router recipe: a hook in a layout that
(1) reads `Notifications.getLastNotificationResponse()` synchronously on mount and redirects
if present, and (2) subscribes with `Notifications.addNotificationResponseReceivedListener`
for later taps, calling `router.push(url)` in both cases. [S20]

Adapted to our payload, which carries no URL:

```tsx
// src/lib/notification-href.ts  (pure, unit-testable, shared with the in-app list)
import type { Href } from "expo-router";

export function hrefForNotification(data: unknown): Href | null {
  if (!data || typeof data !== "object") return null;
  const { kind, competitionId } = data as { kind?: string; competitionId?: string };
  switch (
    kind // kind values are placeholders; the real vocabulary is decided in the notifications spec
  ) {
    case "competition.started":
    case "competition.reviewed":
      return competitionId
        ? { pathname: "/competitions/[competitionId]", params: { competitionId } }
        : "/notifications";
    default:
      return "/notifications";
  }
}
```

```tsx
// src/app/(app)/_layout.tsx  (inside the signed-in group, so auth is already loaded)
import * as Notifications from "expo-notifications";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { hrefForNotification } from "@/lib/notification-href";

function useNotificationNavigation() {
  const router = useRouter();
  useEffect(() => {
    const handle = (response: Notifications.NotificationResponse | null) => {
      if (!response) return;
      if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return; // plain tap only
      const href = hrefForNotification(response.notification.request.content.data);
      if (href) router.push(href, { withAnchor: true });
      Notifications.clearLastNotificationResponse();
    };
    handle(Notifications.getLastNotificationResponse()); // cold start: app was launched by the tap
    const sub = Notifications.addNotificationResponseReceivedListener(handle); // warm: background or foreground
    return () => sub.remove();
  }, [router]);
}

export default function AppLayout() {
  useNotificationNavigation();
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="competitions/[competitionId]" />
    </Stack>
  );
}
```

Why each piece:

- **Cold start** (app terminated, launched by the tap). The response listener may fire
  before JS subscribes, so Expo says to "register `NotificationResponseReceivedListener` as
  early as possible (at module top-level) on iOS" and, rather than relying on the listener
  alone, check `useLastNotificationResponse` / `getLastNotificationResponse` during startup.
  `getLastNotificationResponse()` is synchronous and returns `null` when there is none;
  `getLastNotificationResponseAsync` is deprecated (since expo-notifications 0.32.7,
  2025-08-31). [S21][S20][S40]
- **Warm start** (backgrounded) and **foreground**: the listener fires with the
  `NotificationResponse` (`{ actionIdentifier, notification, userText? }`). A plain tap has
  `actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER`
  (`'expo.modules.notifications.actions.DEFAULT'`); action buttons carry their own ids. [S20][S21]
- **Clearing.** `clearLastNotificationResponse()` exists precisely for "when an app selects a
  route based on the notification response, and it is undesirable to continue selecting the
  route after the response has already been handled"; it also resets
  `useLastNotificationResponse()`. Without it a remount of the observing layout (for example
  after the auth guard flips) re-navigates. [S20]
- **Placement.** The docs put the observer in the root layout above `<Slot />`; effects run
  after mount so `router.push` is safe there. Placing it in `(app)/_layout.tsx` instead
  means it runs only once Clerk `isLoaded && isSignedIn`, which sidesteps the case where a
  signed-out cold start would `push` a protected href and be bounced to `sign-in` with the
  intent lost. If the observer must live in the root layout, hold the href in state until
  `isSignedIn` and push then. [S20][S14][S38]
- **`withAnchor: true`** loads `(tabs)` under the pushed detail so back works when the stack
  was empty (cold start). `useRouter()` is used rather than the module `router` to stay
  SDK 58-compatible (the module-level `router` throws before the first router render
  there). [S33][S26]
- **Hook alternative.** `useLastNotificationResponse()` returns `undefined` until known,
  `null` if none, else the response; the docs' example gates on `DEFAULT_ACTION_IDENTIFIER`
  and calls `Linking.openURL(data.url)`. Opening a URL round-trips through the OS and needs a
  `scheme`; calling `router.push` with a typed `Href` is more direct and typechecks. [S20]
- **Payload shape.** `content.data` arrives as a plain object on both platforms (iOS nests it
  under `request.trigger.payload.body`, Android under `request.trigger.remoteMessage.data`,
  but `request.content.data` is normalised). Keep everything the mapping needs (`kind`,
  `competitionId`) in `data`; do not rely on `title/body`. The whole Expo message must stay
  under 4 KiB. [S22][S41]
- **Foreground presentation.** In SDK 57 a notification arriving while the app is foregrounded
  is not shown unless `Notifications.setNotificationHandler({ handleNotification: async () =>
  ({ shouldShowBanner, shouldShowList, shouldPlaySound, shouldSetBadge }) })` says so
  (`shouldShowAlert` is deprecated). The handler has 3 seconds. SDK 58 shows foreground
  notifications by default. Decide explicitly per `kind`. [S22][S20]
- **`+native-intent`** is for rewriting real incoming URLs (third-party or stale links) and
  runs outside app context (no auth state); it is not the place for notification handling,
  which never arrives as a URL. [S31]
- **Scheme and testing.** Add `"scheme"` to `app.json` (the template uses the app name); without
  it the default schemes are `android.package` / `ios.bundleIdentifier`. Test routes with
  `npx uri-scheme open <scheme>://competitions/123 --ios|--android`. Push itself needs a
  development build; on Android, remote notifications are unavailable in Expo Go since SDK
  53, and the known issue list notes the splash screen misbehaves in Android **debug** builds
  launched from a notification (test in release). [S42][S22][S20]

### Push and auth interplay, summarised

| App state at tap | Delivered via                                                     | Router state                                                          | Handling                                                                                                |
| ---------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Terminated       | `getLastNotificationResponse()` at startup (listener may miss it) | fresh; initial URL is the root URL, guards evaluated once Clerk loads | observer in `(app)/_layout` runs after sign-in is known; `push(href, { withAnchor: true })`, then clear |
| Background       | `addNotificationResponseReceivedListener`                         | intact                                                                | `push(href)`, then clear                                                                                |
| Foreground       | listener (if the handler chose to show the notification)          | intact                                                                | same; consider in-app UI instead of a push for some kinds                                               |
| Signed out (any) | as above                                                          | `(app)` guard false, push to a protected href redirects to `sign-in`  | hold the href until `isSignedIn`, or drop it                                                            |

Sources: [S20][S21][S14][S38].

## 6. What an agent trained on older docs gets wrong

1. **Versions.** Expects `expo-router@3/4/5` and `expo-notifications@0.2x`; SDK 57 ships
   `expo-router@57.0.21` and `expo-notifications@57.0.19`. [S2][S3]
2. **Imports from `@react-navigation/*` in app code fail the bundler since SDK 56.** Use
   `expo-router` (`ThemeProvider`, `DarkTheme`, `DefaultTheme`, `useFocusEffect`),
   `expo-router/react-navigation`, `expo-router/js-tabs`, `expo-router/js-stack`,
   `expo-router/js-top-tabs`, `expo-router/native-stack`. Codemod:
   `npx expo-codemod sdk-56-expo-router-react-navigation-replace src`. Escape hatch
   `EXPO_ROUTER_DISABLE_RN_NAVIGATION_CHECK=1`. [S43][S25]
3. **Auth by `Redirect` in a layout** is the SDK <= 52 pattern; use `Stack.Protected`. But
   `redirectTo` is SDK 58 only, so on 57 the fallback screen is chosen by declaration order. [S14][S16]
4. **`initialRouteName`** is deprecated for `unstable_settings.anchor`; SDK 58 removes the prop. [S33][S26]
5. **`app/` at the project root** still works but `src/app/` is the default and takes
   precedence; alias `@/*` to `./src/*`. [S8]
6. **Native tabs** exist but on SDK 57 come from `expo-router/unstable-native-tabs`, and
   `Icon`/`Label` are `NativeTabs.Trigger.Icon` / `.Label` (SDK 55+). [S10]
7. **`getLastNotificationResponseAsync` / `clearLastNotificationResponseAsync`** are
   deprecated for the synchronous variants; `shouldShowAlert` is deprecated for
   `shouldShowBanner` + `shouldShowList`. [S20][S40]
8. **Foreground default** differs by SDK: hidden on 57, shown on 58. [S22]
9. **Clerk's package is `@clerk/expo`**, not `@clerk/clerk-expo`; `tokenCache` comes from
   `@clerk/expo/token-cache`, not a hand-rolled `expo-secure-store` wrapper. [S17][S36]
10. **Expo Go cannot receive push on Android**; use a development build. "Eject" and
    "managed vs bare" no longer exist. [S22][S27]
11. **SDK 58 is close** (`next` on npm, migration guide published). Write SDK 57 code that
    survives it: navigate with complete hrefs (`screen`/`params` nesting is gone), prefer
    `useRouter()` over the module `router`, declare every tab screen in the layout, avoid
    `Screen redirect`/`initialParams`/`navigationKey`, avoid `freezeOnBlur`, and avoid
    reading raw navigation state. [S26]
12. **Typed routes need a generation step** in CI (`npx expo customize tsconfig.json`)
    before `tsc --noEmit`; otherwise route strings are untyped and typos pass. [S12]
13. **Docs drift.** Unversioned `/router/*` pages are edited for SDK 58 ahead of release;
    only `/versions/v57.0.0/*` is pinned. Check every "Available in SDK 58 and later" note. [S4][S14]

## Sources

- [S1] npm registry, `https://registry.npmjs.org/expo` (dist-tags `sdk-57: 57.0.23`,
  `latest: 57.0.23`, `next: 58.0.0-preview.3`); `packages/expo/package.json` on `sdk-57`.
- [S2] npm registry, `https://registry.npmjs.org/expo-router` (`sdk-57: 57.0.21`,
  `latest: 57.0.21`, `next: 58.0.4`, `sdk-56: 56.2.21`, `sdk-55: 55.0.18`, `sdk-54: 6.0.24`);
  `https://github.com/expo/expo/blob/sdk-57/packages/expo-router/package.json`.
- [S3] `https://github.com/expo/expo/blob/sdk-57/packages/expo-notifications/package.json`
  (`57.0.19`).
- [S4] `https://docs.expo.dev/versions/v57.0.0/sdk/router.md` (frontmatter `sourceCodeUrl:
  .../tree/sdk-57/...`; `/versions/latest/sdk/router.md` resolves to "Reference (v57.0.0)").
- [S5] `https://docs.expo.dev/router/advanced/native-tabs.md` ("The examples use
  `expo-router/native-tabs`, available in SDK 58 and later. In SDK 54 through 57, use
  `expo-router/unstable-native-tabs` instead.").
- [S6] `https://docs.expo.dev/router/basics/core-concepts.md` and
  `https://docs.expo.dev/router/basics/notation.md`.
- [S7] `https://docs.expo.dev/router/installation.md` (dependencies, `main:
  "expo-router/entry"`, custom entry, `scheme`, `experiments.typedRoutes`, tsconfig
  `include` and `paths`).
- [S8] `https://docs.expo.dev/router/reference/src-directory.md`.
- [S9] `https://docs.expo.dev/versions/v57.0.0/sdk/router.md#configurable-properties`
  (plugin options `root`, `platformRoutes`, `partialRouteTypes`, `redirects`, ...).
- [S10] `https://docs.expo.dev/versions/v57.0.0/sdk/router/native-tabs.md` (`import {
  NativeTabs } from 'expo-router/unstable-native-tabs'`) and [S5] (`NativeTabs.Trigger.Icon`
  "available in SDK 55 and later").
- [S11] `https://github.com/expo/expo/tree/sdk-57/templates/expo-template-default`
  (`app.json`: `scheme`, `plugins: ["expo-router", ...]`, `experiments.typedRoutes: true`,
  `reactCompiler: true`; `package.json`: `main: "expo-router/entry"`, `expo-router ~57.0.21`,
  `expo-linking ~57.0.10`; `src/app/_layout.tsx`; `src/components/app-tabs.tsx` importing
  `expo-router/unstable-native-tabs`; `app-tabs.web.tsx`).
- [S12] `https://docs.expo.dev/router/reference/typed-routes.md`.
- [S13] `https://docs.expo.dev/versions/v57.0.0/config/app.md#typedroutes`.
- [S14] `https://docs.expo.dev/router/advanced/protected.md` (guard semantics, anchor/first
  available fallback, history removal, "Redirect to a specific route: Available in SDK 58
  and later", `Tabs.Protected`, client-side only).
- [S15] `https://docs.expo.dev/router/advanced/authentication.md` (SessionProvider,
  SplashScreenController, `RootNavigator` with `Stack.Protected`).
- [S16] `https://docs.expo.dev/router/advanced/authentication-rewrites.md` ("SDK 53
  introduced Protected routes ... follow this guide if you are using SDK 52 and earlier";
  "Attempted to navigate before mounting the Root Layout component").
- [S17] npm registry, `https://registry.npmjs.org/@clerk/expo` (`latest: 4.6.8`, published
  2026-09-15, `peerDependencies.expo: ">=54 <58"`, `expo-secure-store >=12.4.0`) and
  `https://registry.npmjs.org/@clerk/clerk-expo` (deprecated: "Migrate to @clerk/expo by
  following the Core 3 upgrade guide").
- [S18] `https://github.com/expo/expo/blob/sdk-57/packages/expo-router/src/link/linking.ts`
  (`getInitialURL`: `Linking.getLinkingURL()` on iOS, `getInitialURLWithTimeout()` otherwise,
  `getRootURL()` fallback, two `TODO(EvanBacon): define some policy around notifications`
  comments; `subscribe` using `Linking.addEventListener('url')` and `redirectSystemPath`).
- [S19] `https://github.com/expo/expo/blob/sdk-57/packages/expo-router/src/getLinkingConfig.ts`
  (`prefixes: []`, custom `getInitialURL` called twice, `redirectSystemPath({ initial: true })`).
- [S20] `https://docs.expo.dev/versions/v57.0.0/sdk/notifications.md` ("Handle push
  notifications with navigation > Expo Router" recipe; `addNotificationResponseReceivedListener`;
  `useLastNotificationResponse` (`undefined | null | NotificationResponse`);
  `getLastNotificationResponse()` with `getLastNotificationResponseAsync` marked deprecated;
  `clearLastNotificationResponse()` rationale; `DEFAULT_ACTION_IDENTIFIER =
  'expo.modules.notifications.actions.DEFAULT'`; `NotificationResponse` shape;
  `setNotificationHandler` 3 s timeout; `shouldShowAlert` deprecated; "Push notifications
  ... unavailable in Expo Go on Android from SDK 53"; Android debug-build splash known issue).
- [S21] `https://docs.expo.dev/push-notifications/what-you-need-to-know.md` (application
  states table; "register `NotificationResponseReceivedListener` as early as possible (at
  module top-level) on iOS ... also checking `useLastNotificationResponse` or
  `getLastNotificationResponse` during startup"; development build required).
- [S22] `https://docs.expo.dev/push-notifications/receiving-notifications.md` (Android and
  iOS notification object samples with `request.content.data`; "In SDK 57 and earlier, a
  foreground notification is not shown at all by default ... In SDK 58 and later ... shown by
  default"; handler options; `setNotificationHandler(null)`).
- [S23] `https://expo.dev/changelog/sdk-57` (2026-06-30; React Native 0.86 "intended to have
  no breaking changes from 0.85"; router item `Stack.Toolbar.Badge`; Expo Go for SDK 57 via
  `eas go` on iOS).
- [S24] `https://github.com/expo/expo/blob/sdk-57/packages/expo-router/CHANGELOG.md`
  (57.0.0 2026-06-25; 57.0.20 `expo-router/native-stack`, `expo-router/js-stack` re-export;
  57.0.17 screen error boundaries; 57.0.21 `LocaleProvider`).
- [S25] `https://docs.expo.dev/router/migrate/sdk-55-to-56.md` (react-navigation import ban,
  codemod, mapping table, `EXPO_ROUTER_DISABLE_RN_NAVIGATION_CHECK`).
- [S26] `https://docs.expo.dev/router/migrate/sdk-57-to-58.md` (complete hrefs, `useRouter`
  over module `router`, `initialRouteName` removed for `unstable_settings.anchor`, `Screen
  redirect`/`initialParams`/`navigationKey` removed, tabs show only declared screens,
  `redirectTo`, `freezeOnBlur` no-op, removed `expo-router/react-navigation` exports
  including `LinkingOptions.getActionFromState`, `NavigationContainer`).
- [S27] `https://docs.expo.dev/llms.txt` (Markdown access via `.md` / `Accept: text/markdown`;
  "ejecting does not exist", "managed vs bare is outdated").
- [S28] `https://docs.expo.dev/router/reference/url-parameters.md` (local vs global params,
  typed generics, rest params as `string[]`, reserved parameters `screen`, `params`,
  `initial`, `state`).
- [S29] `https://docs.expo.dev/router/basics/common-navigation-patterns.md` (stacks inside
  tabs, `withAnchor` + `anchor`, "Going back to the tab you came from", native tabs mount
  every tab eagerly, detail route pushed from the outer stack, protected-routes example).
- [S30] `https://docs.expo.dev/router/basics/navigation-layouts.md` (root layout, Stack,
  Tabs, NativeTabs, platform-specific tabs, Slot).
- [S31] `https://docs.expo.dev/router/advanced/native-intent.md` and the `NativeIntent` type
  in `https://docs.expo.dev/versions/v57.0.0/sdk/router.md#nativeintent`.
- [S32] [S16] "Navigating without navigation" section.
- [S33] `https://docs.expo.dev/router/advanced/router-settings.md` (`anchor`, `withAnchor`,
  `initialRouteName` deprecated, async-routes caveat).
- [S34] `https://docs.expo.dev/versions/v57.0.0/sdk/router.md` (`Href<T>`, `HrefObject`,
  `ImperativeRouter` methods, `useRouter`, `useLocalSearchParams`, `useGlobalSearchParams`,
  `useSegments`, `useRootNavigationState`).
- [S35] `https://github.com/expo/expo/blob/sdk-57/packages/expo-router/src/link/Redirect.tsx`
  (`router.replace(href, { relativeToDirectory, withAnchor })` inside `useFocusEffect`).
- [S36] Clerk, `https://clerk.com/docs/expo/getting-started/quickstart` (`npx expo install
  @clerk/expo expo-secure-store ...`; `src/app/_layout.tsx` with `ClerkProvider`,
  `tokenCache` from `@clerk/expo/token-cache`, `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`;
  `useAuth().isLoaded/isSignedIn`; native components cannot run in Expo Go).
- [S37] Clerk, `https://clerk.com/docs/expo/reference/components/clerk-provider` (`tokenCache`
  recommended for production; default is in-memory).
- [S38] Clerk, `https://clerk.com/articles/how-to-protect-routes-in-expo-router-with-clerk`
  (`Stack.Protected guard={isSignedIn === true}`; "Always check isLoaded before isSignedIn.
  Skipping this check causes premature redirects on every cold start"; splash
  `preventAutoHideAsync` at module scope; "Stack.Protected is client-side only").
- [S39] Convex docs source,
  `https://github.com/get-convex/convex-backend/blob/main/npm-packages/docs/docs/auth/clerk.mdx`
  (`ConvexProviderWithClerk` "works with any of Clerk's React-based SDKs, such as the Next.js
  and Expo SDKs"; pass Clerk's `useAuth`; `Authenticated`/`Unauthenticated`/`AuthLoading`;
  "use the `useConvexAuth()` hook instead of Clerk's `useAuth()` hook when you need to check
  whether the user is logged in").
- [S40] `https://github.com/expo/expo/blob/sdk-57/packages/expo-notifications/CHANGELOG.md`
  (0.32.7, 2025-08-31: "deprecate two async functions in favor of their sync variants";
  0.31.3: `getLastNotificationResponseAsync` iOS fix; earlier: "throw instead of logging a
  warning when attempting to use push notifications with Expo Go" on Android).
- [S41] `https://docs.expo.dev/push-notifications/sending-notifications.md` (4096-byte
  payload cap; `data` field), as cited in `convex-expo-push-notifications.md`.
- [S42] `https://docs.expo.dev/linking/into-your-app.md` (`scheme`, default schemes from
  `android.package` / `ios.bundleIdentifier`, `npx uri-scheme open`, Expo Go `/--/` prefix,
  "If you are using Expo Router, you can ignore this section" for manual URL handling).
- [S43] [S25] and `https://docs.expo.dev/versions/v57.0.0/sdk/router.md` ("In SDK 56 and
  later, Expo Router no longer supports importing from external `@react-navigation/*`
  packages in application code").
