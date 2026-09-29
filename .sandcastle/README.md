# .sandcastle

This repo's factory layer — what makes `sandcastle-factory` (the machinery) run against
**this** codebase:

```
.sandcastle/
├── sandcastle.config.yaml  roster, deterministic checks, protected paths, worktree hooks
├── prompts/<agent>.md      optional: only the prompts this repo shadows — every other one is the shared set's
├── workflows/*.mts         optional: a workflow of this repo's own, or its own copy of a shared one — which it then runs instead
├── package.json            `file:` dep on @sandcastle-factory/core (npm symlinks it); scripts for wf/typecheck/open-pr/eject
├── sessions/               trace records (gitignored)
└── worktrees/ .env         the framework's own (gitignored)
```

## Set up (once per machine)

```bash
cd <sandcastle-factory> && bun install       # the factory workspace is the only bun user
cd <this repo>/.sandcastle && npm install    # symlinks @sandcastle-factory/core
```

The `file:` path in `package.json` is relative to this directory. It was written by
`packages/core/init.mts` for the machine that created it; on another machine, point it
at that machine's checkout of `packages/core` and `npm install` again.

## First run — fill in the TODOs

`sandcastle.config.yaml` marks what every repo has to decide: its check commands (run
each on the base branch first — anything red is `advisory: true` with a `note`), what a
fresh worktree needs, and where the docs live. The prompts are generic and shared — this
layer holds none, and each agent reads its prompt from `prompts/` in `sandcastle-factory`.
To override one, add `prompts/<agent>.md` here: a file of the same name shadows the shared
one for this repo only, and must keep its `<envelope>` output contract. Otherwise
`CLAUDE.md` is where repo conventions belong, and every agent reads it.

## Run

```bash
# from the repo root
# every workflow listed in sandcastle.config.yaml, by name — this repo's own
# workflows/<name>.mts when there is one, else sandcastle-factory's shared one
bun run --cwd .sandcastle typecheck   # this repo's own workflows against core's types
bun run --cwd .sandcastle wf scout "how does X work?"
bun run --cwd .sandcastle wf triage --issue 142      # read-only: is this actionable?
bun run --cwd .sandcastle wf triage "the export button 500s"
bun run --cwd .sandcastle wf sdlc --issue 142
bun run --cwd .sandcastle wf sdlc "add a /health endpoint"
bun run --cwd .sandcastle wf spec --issue 12          # one sdlc per ticket of a spec, stacked
bun run --cwd .sandcastle wf revise --pr 42            # judge a PR's review comments, fix the real ones, reply
bun run --cwd .sandcastle wf revise-all --pr 21 --pr 23  # one revise per PR you name (see gh pr list)

bun run --cwd .sandcastle open-pr -- <adwId>   # replay a session's PR after `gh` failed

# take this repo's own copy of a shared workflow or agent prompt, to edit here — the
# config needs no change, the copy shadows the shared one by name; refused if one exists
bun run --cwd .sandcastle eject sdlc              # → workflows/sdlc.mts
bun run --cwd .sandcastle eject --prompt builder  # → prompts/builder.md (the builder agent's prompt)

# the browser viewer serves any number of projects from one tab
cd <sandcastle-factory> && bun run ui -- ../this-repo ../other-repo
```

The design document is `README.md` in `sandcastle-factory`.
