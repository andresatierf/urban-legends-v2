// quality — engineer → code(quality). No agents at all.
//
// Phases: request (engineer) → quality (code)
//
// Here to make one point concretely: `npm run test` is not a judgement call, so
// nothing here needs a model. It also demonstrates the phase/session split that the
// rest of the system depends on — the phase SUCCEEDS (the runner ran, and
// reported honestly) while the SESSION is not accepted (the suite was red). A harness
// that conflated those two would report green and exit 1.
//
// Usage:
//   bun .sandcastle/workflows/quality.mts
//   bun .sandcastle/workflows/quality.mts --adw-id a1b2c3d4   # join a session's trace

import { parseCliArgs } from "sandcastle-factory/core/lib/session/cli.mts";
import { runQuality } from "sandcastle-factory/core/lib/session/quality.mts";
import { newSession } from "sandcastle-factory/core/lib/session/session.mts";
import { inPlace } from "sandcastle-factory/core/lib/repo/workspace.mts";
import { loadProject } from "sandcastle-factory/core/project.mts";

const project = loadProject();
const args = parseCliArgs(project, "quality", { needsRequest: false });
const session = newSession(project, "quality", args.adwId, args.replay);
session.workspace = inPlace(project);

// The engineer's request is the session's first phase here too, even though this
// workflow needs no free-text request to do its job — a sweep still has an origin.
await session.phase(
  {
    name: "request",
    kind: "engineer",
    owner: "engineer",
    description: "Record what was asked for, so the trace shows the origin of everything below it.",
  },
  async (ph) => ph.log({ request: args.request || "(operator-triggered quality sweep)" }),
);

// Everything, including the checks the chains treat as advisory — showing you the
// red is this workflow's whole job.
const names = Object.keys(project.config.checks);

const result = await session.phase(
  {
    name: "quality",
    kind: "code",
    owner: "quality",
    description: "Run every deterministic check and collect all failures in one pass.",
  },
  async (ph) => {
    const quality = runQuality(session, session.workspace!, names, ph.phase.phaseId);
    ph.log({
      passed: quality.passed,
      checks: quality.results.length,
      failed: quality.failures.length,
    });
    return quality;
  },
);

for (const check of result.results) {
  const mark = check.passed ? "✓" : check.advisory ? "·" : "✗";
  const tag = check.passed ? "" : check.advisory ? " (advisory, known red on main)" : "";
  console.log(`  ${mark} ${check.name}${tag} — exit ${check.exitCode}, ${check.artifact}`);
}

// Advisory failures are reported above but do not decide acceptance — only the
// blocking set does. Fix an advisory check and delete its flag in the config.
session.finish(result.passed, `${result.failures.length} blocking check(s) failed`);
