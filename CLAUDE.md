## Agent skills

### Issue tracker

Issues are tracked in this repo's GitHub Issues via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Quality gate

Before finishing a task, run `bun run fallow` alongside `bun run typecheck` and `bun run test`. It runs three fallow analyses — dead code (unused files, exports, types and dependencies), duplication (clone groups) and complexity (cyclomatic, cognitive and CRAP per function, at fallow's default thresholds; test files are exempt) — and exits non-zero on any finding, printing only what fails the gate. (`bun run fallow:report` prints fallow's full report, whose health scores, hotspots and refactoring targets are advice.) Fix findings rather than suppress them: delete the dead code or drop the `export`, extract the shared code, split the complex function. `bunx fallow fix --dry-run` previews mechanical removal of unused exports and dependencies (`bunx fallow fix` applies it). The config is `.fallowrc.jsonc` at the repo root; an ignore there, or an inline `// fallow-ignore-next-line <rule>` comment, is a last resort and carries a one-line reason.

`duplicates.ignoredClones` entries are keyed by fingerprint and instance count (`dup:<fingerprint>:<instances>`), so editing a suppressed block (or adding a copy) makes fallow report the group again and turns the gate red: rerun `bunx fallow dupes`, which prints the group as `dup:<fingerprint>` with its instance count, and replace the old key with the new one after reviewing it.
