# .sandcastle

This repo's factory layer — what makes `sandcastle-factory` (the machinery) run against
**this** codebase:

```
.sandcastle/
├── sandcastle.config.yaml  roster, deterministic checks, protected paths, worktree hooks
├── prompts/<agent>.md      each agent's identity + output contract
├── workflows/*.mts         the chains: scout, quality, sdlc, triage, spec — import core from the linked package
├── package.json            `link:` dep on sandcastle-factory (bun symlinks it); scripts for typecheck/open-pr
├── sessions/               trace records (gitignored)
└── worktrees/ .env         the framework's own (gitignored)
```

## Set up (once per machine)

```bash
cd <sandcastle-factory> && bun install && bun link   # registers the package by name on this machine
cd <this repo>/.sandcastle && bun install            # `link:sandcastle-factory` resolves to that checkout
```

`package.json` depends on `link:sandcastle-factory`, a name in Bun's per-machine link
registry rather than a path, so the checkout can live anywhere. If `bun install` says the
link failed to resolve, run `bun link` in the sandcastle-factory checkout first. (Bun's
`file:` protocol copies a directory instead of symlinking it, which is why it is not used.)

## First run — fill in the TODOs

`sandcastle.config.yaml` marks what every repo has to decide: its check commands (run
each on the base branch first — anything red is `advisory: true` with a `note`), what a
fresh worktree needs, and where the docs live. The prompts are generic; `CLAUDE.md` is
where repo conventions belong, and every agent reads it.

## Run

```bash
# from the repo root
bun run --cwd .sandcastle typecheck   # the workflows against core's types
bun .sandcastle/workflows/scout.mts "how does X work?"
bun .sandcastle/workflows/triage.mts --issue 142      # read-only: is this actionable?
bun .sandcastle/workflows/triage.mts "the export button 500s"
bun .sandcastle/workflows/sdlc.mts --issue 142
bun .sandcastle/workflows/sdlc.mts "add a /health endpoint"
bun .sandcastle/workflows/spec.mts --issue 12          # one sdlc per ticket of a spec, stacked

bun run --cwd .sandcastle open-pr -- <adwId>   # replay a session's PR after `gh` failed

# the browser viewer serves any number of projects from one tab
cd <sandcastle-factory> && bun run ui -- ../this-repo ../other-repo
```

The design document is `README.md` in `sandcastle-factory`.
