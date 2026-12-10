# Spike: Paraglide compiled output on Hermes and in the Convex bundle

Resolves [#55](https://github.com/andresatierf/urban-legends-v2/issues/55), part of the
[app layouts map (#32)](https://github.com/andresatierf/urban-legends-v2/issues/32).
Run 2026-09-21 against `@inlang/paraglide-js` 2.25.4, Expo SDK 57 / React Native 0.86,
Convex local backend `precompiled-2026-09-18-cf8398b`, Bun 1.4.2.

Branch: `spike/55-paraglide-i18n`.

## Verdict

**Paraglide stands.** Three of the four steps pass outright and the fourth passes as far as
a headless machine can take it. The i18next fallback named in [#41](https://github.com/andresatierf/urban-legends-v2/issues/41)
is not needed. Nothing found here forces a workaround; the adjustments below are
configuration, not escape hatches.

| Step                           | Result                                                                                                                                                            |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Hermes / `import.meta`      | **Pass.** No `import.meta` anywhere in the compiled output or in the Metro bundle; hermesc compiled the whole bundle to bytecode.                                 |
| 2. `Intl.PluralRules` polyfill | **Pass, simulated.** `polyfill-force.js` + `en`/`pt` data restores correct `one`/`other` for both locales. Not yet run on a real device.                          |
| 3. Convex runtime              | **Pass, better than expected.** The default runtime has `Intl.PluralRules`, `DateTimeFormat` and `NumberFormat`, with real `pt` data. No backend polyfill needed. |
| 4. Expo bundling               | **Pass.** `@urban-legends/i18n` resolves through Metro with Bun workspaces, no resolver changes.                                                                  |

## What was built

A real `packages/i18n` (`@urban-legends/i18n`) in the shape the research note proposed,
with three probe messages: a constant (`appName`), one with a parameter
(`pushEntryApproved`) and one with a plural (`teamMemberCount`). `apps/mobile` renders all
three; `packages/backend/convex/i18nSmoke.ts` is a query that returns them plus `typeof`
probes for the `Intl` constructors. `bun run typecheck` (7 tasks) and `bun run test`
(115 tests) both pass with the package wired into mobile and backend.

## Step 1 — Hermes and `import.meta`

`grep -rn "import\.meta" src/paraglide` → no hits. `grep -rn "async_hooks"` → **no hits
either**, including in `server.js`: 2.25.4 never imports `node:async_hooks` itself, it
exposes `overwriteServerAsyncLocalStorage()` and lets the adapter inject it. The compiled
output is therefore zero-dependency ESM with no Node builtins at all, which is why the
same files feed Vite, Metro and esbuild unchanged.

`runtime.js:111` reads `export const isServer = typeof window === 'undefined';` —
inlang [#445](https://github.com/opral/paraglide-js/issues/445) is fixed. The only place
`import.meta.env.SSR` appears in the whole package is the `--is-server` help text, as a
suggested opt-in.

> **Guardrail for #42:** do not pass `--is-server 'import.meta.env.SSR'` (or the Vite
> plugin's equivalent) when web, mobile and Convex share one `outdir`. It is opt-in, and
> opting in is exactly what re-breaks Hermes and Convex.

The stronger evidence is the bundle, not the grep: `expo export --platform android`
produced `index-*.hbc`, 1.9 MB of **Hermes bytecode**. hermesc parsed and compiled every
module of the bundle — Paraglide runtime, registry, compiled messages and the FormatJS
polyfill — so nothing in there is syntax Hermes rejects. The same export with
`--no-bytecode` gives a 1.2 MB JS bundle with zero `import.meta` occurrences and both the
`pt` strings present.

**Not proven:** execution on a real Hermes VM. This machine has no Hermes runtime (only
`hermesc`, via `hermes-compiler`), and an Expo dev build needs a device or emulator.
Bytecode compilation proves the syntax, not the behaviour. See the handoff below.

## Step 2 — `Intl.PluralRules` on Hermes

Compiled plurals go through `registry.plural()`, which is
`new Intl.PluralRules(locale, options).select(Number(input))` — so the Hermes gap is real
and load-bearing, exactly as the research note said.

Simulated by deleting `Intl.PluralRules` from a live VM and importing the message module:

- Before the polyfill: `TypeError: undefined is not a constructor (evaluating 'new Intl.PluralRules(locale, options)')`. It throws at **call** time, not import time, because `registry.js` only touches `Intl` inside function bodies. A missing polyfill therefore fails on the first plural rendered, not at startup.
- After `@formatjs/intl-pluralrules/polyfill-force.js` + `locale-data/en.js` + `locale-data/pt.js`: `Intl.PluralRules.polyfilled === true` and every case is right.

| locale | count 0   | count 1  | count 4   |
| ------ | --------- | -------- | --------- |
| `en`   | 0 members | 1 member | 4 members |
| `pt`   | 0 membro  | 1 membro | 4 membros |

`pt` selects `one` for zero — that is correct CLDR, and it is the kind of thing that looks
like a bug in review. Worth a line in the spec so nobody "fixes" it.

Two details the research note's snippet got slightly wrong, both now corrected in
`apps/mobile/index.ts`:

- The subpaths need the `.js` extension. The package's `exports` map lists
  `"./polyfill-force.js"` and `"./locale-data/*"`, so extensionless imports typecheck-fail
  with `TS2882: Cannot find module or type declarations for side-effect import`.
- `Intl.DateTimeFormat` keeps working after the polyfill loads; it only defines `PluralRules`.

## Step 3 — Convex default runtime

`bunx convex run i18nSmoke:probe '{"locale":"pt"}'` against the local backend:

```json
{
  "hasPluralRules": true,
  "hasDateTimeFormat": true,
  "hasNumberFormat": true,
  "appName": "Urban Legends",
  "push": "A tua entrada para Rooftop foi aprovada",
  "memberOne": "1 membro",
  "memberMany": "4 membros",
  "formattedDate": "21 de set. de 2026"
}
```

The `en` run is the mirror image (`"Sep 21, 2026"`). So:

- `Intl` is present in Convex's default runtime despite being absent from the documented
  globals list, and it carries real `pt` locale data, not an `en`-only stub.
- **No `@formatjs` polyfill is needed in `packages/backend`**, which retires the research
  note's contingency ("add the polyfill to the backend's i18n entry and keep date
  formatting out of push text").
- esbuild bundles `@urban-legends/i18n` out of the workspace with no `external` config and
  no bundling complaints.

Caveat: this is the local precompiled backend, which is the same runtime image as cloud
but not the same deployment. Cheap to re-confirm once a cloud deployment exists — it is one
`convex run` — and the guard belongs in code anyway, since the docs still do not promise
`Intl`.

## Step 4 — Expo bundling through Bun workspaces

`@urban-legends/i18n` resolves through Metro with **no changes** to `metro.config.js`: the
existing `watchFolders` + `nodeModulesPaths` setup from the monorepo already covers it, and
Metro's default `package.json#exports` support (RN ≥ 0.79) picks up the `"."` →
`./src/index.ts` entry. 669 modules, bundled clean. `tsc --noEmit` passes in `apps/mobile`,
`packages/backend` and `packages/web` against the emitted `.d.ts` files.

## Adjustments the implementation ticket must carry

1. **`--no-emit-git-ignore`.** Paraglide writes a `.gitignore` containing `*` into the
   outdir on every compile. The plan is to commit the output (like `convex/_generated`), so
   the flag is mandatory — deleting the file by hand loses the race with the next codegen.
   Final script:
   `paraglide-js compile --project ./project.inlang --outdir ./src/paraglide --emit-ts-declarations --no-emit-git-ignore`
2. **Turbo `outputs`.** `codegen` declared only `convex/_generated/**`, so the new task
   logged `no output files found`. Now `["convex/_generated/**", "src/paraglide/**"]`. The
   existing `typecheck: dependsOn ["^codegen"]` ordering needed nothing else.
3. **inlang working files.** `packages/i18n/.gitignore` keeps `project.inlang/cache/`,
   `project.inlang/.lix/` and inlang's self-managed `project.inlang/.gitignore` out of git;
   only `settings.json` is tracked under `project.inlang/`.
4. **Message format is not ICU.** `{count, plural, one {...} other {...}}` compiles
   without error and silently renders `undefined other }`. A complex message is an **array**
   whose first element carries `declarations` / `selectors` / `match`:

   ```json
   "teamMemberCount": [
     {
       "declarations": ["input count", "local countPlural = count: plural"],
       "selectors": ["countPlural"],
       "match": {
         "countPlural=one": "{count} member",
         "countPlural=other": "{count} members"
       }
     }
   ]
   ```

   Silent-wrong output is the worst failure mode here, so the key-set `codegen` check #41
   already asks for in CI should also render every message once and fail on a `}` in the
   result.

## Handoff: the one leg a machine could not walk

Everything above is headless. Execution on a real Hermes VM needs a device or emulator, so
before #42's ADR is final, someone should run the dev build once:

1. `bun run --filter @urban-legends/mobile dev` on the `spike/55-paraglide-i18n` branch, in a **dev build** (not Expo Go, per the Expo Router research note).
2. On the probe screen, confirm: `pt` renders `1 membro` / `4 membros`, `en` renders `1 member` / `4 members`, and `typeof Intl.PluralRules` shows `function`.
3. Comment out the three polyfill imports at the top of `apps/mobile/index.ts` and reload. Expect the plural rows to throw and the constant and parameter messages to still render — that is the confirmation that the polyfill is what is doing the work, and that the gap is real on this OS/Hermes pair.

If step 2 renders and step 3 throws, the spike is closed on all four counts.
