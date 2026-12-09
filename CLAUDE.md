## Agent skills

### Issue tracker

Issues are tracked in this repo's GitHub Issues via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Quality gate

Before finishing a task, run `bun run fallow` (dead code: unused files, exports, types and dependencies) alongside `bun run typecheck` and `bun run test`; it exits non-zero on any finding. Fix findings rather than suppress them: delete the dead code, or drop the `export`. `bunx fallow fix --dry-run` previews mechanical removal of unused exports and dependencies. The config is `.fallowrc.jsonc` at the repo root; an ignore there, or an inline `// fallow-ignore-next-line <rule>` comment, is a last resort and carries a one-line reason.
