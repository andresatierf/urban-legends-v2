---
status: accepted
---

# The web app renders client-side only, with TanStack Start in SPA mode

`apps/web` keeps TanStack Start but runs it in **SPA mode** (`spa: { enabled: true }`): the build prerenders one static HTML shell, and no route is rendered on the server. There is no `server.ts`, no `createServerFn`, and no `paraglideMiddleware`. All data comes through Convex from the client, and Clerk authenticates in the browser, so a render server would only ever have produced an unauthenticated first paint.

This makes the device-local state that SSR used to read client-side too:

- **Theme** (ADR-0008) is kept in `localStorage`. A small blocking script in the shell's `<head>` sets `dark` on `<html>` before first paint, either from the stored `light`/`dark` value or, for `system` (the default), from `matchMedia('(prefers-color-scheme: dark)')`. While `system` is set, it follows OS changes.
- **Locale** (ADR-0009): the `locale` cookie stays as web's mirror of `User.locale`, and Paraglide reads it on the client. The browser preference comes from `navigator.languages` rather than `Accept-Language`. `<html lang>` is set from `getLocale()` when the app boots. A language switch writes the mirror and reloads the page.
- **Remembered Competition** (`docs/layouts/web.md` section 5) is kept in `localStorage`. The signed-in redirect from `/` runs in the `/` route component on the client, since nothing outside a component can reach Clerk (hooks only) or an authenticated Convex client at boot.

Decided while speccing [Spec: Foundations (tokens and i18n packages)](https://github.com/andresatierf/urban-legends-v2/issues/60) on the [MVP map](https://github.com/andresatierf/urban-legends-v2/issues/59).

## Considered options

- **Start in SPA mode** (chosen): the smallest change from today's app, it keeps Start's file routes and Vite plugin, and SSR can come back later by turning the flag off.
- **Plain TanStack Router on Vite**: less machinery, but it rewrites the entry and routing setup for no gain the MVP needs, and it closes the door on SSR.
- **SSR as the layout specs first assumed**: it adds a server runtime, cookie plumbing for every piece of device-local state, and `AsyncLocalStorage` injection for Paraglide, all to server-render pages whose data is behind Clerk and Convex on the client anyway.

## Consequences

- This supersedes the SSR parts of ADR-0008 (the theme cookie read during SSR) and ADR-0009 (the mirror feeding SSR, `paraglideMiddleware`).
- The one server function the UI test seams decision foresaw (the remembered-Competition redirect) no longer exists. The redirect is covered by a screen test like any other route.
- Paraglide's `localStorage` strategy is not used for locale even though web could use it. React Native defines `window`, so the shared runtime would reach for a `localStorage` global mobile does not have. The cookie is guarded by `typeof document` and is safe on all three runtimes.
- A first paint with no JavaScript shows only the static shell. No MVP audience needs more.
