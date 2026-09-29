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

import { parseCliArgs, type WorkflowInputs } from "@sandcastle-factory/core/lib/session/cli.mts";
import { runQuality, type QualityResult } from "@sandcastle-factory/core/lib/session/quality.mts";
import { newSession } from "@sandcastle-factory/core/lib/session/session.mts";
import { inPlace } from "@sandcastle-factory/core/lib/repo/workspace.mts";
import { loadProject } from "@sandcastle-factory/core/project.mts";

/** What this workflow takes on its command line; `parseCliArgs` refuses the rest. */
export const inputs: WorkflowInputs = { request: "optional" };

export async function main(): Promise<void> {
  const project = loadProject();
  const args = parseCliArgs(project, "quality", inputs);
  const session = newSession(project, "quality", args.adwId, args.replay, args.until);
  session.workspace = inPlace(project);

  // Hoisted above the try so the `--until` branch below can read whatever the run got as
  // far as: a stop after `request` has no result at all, and that is an answer.
  let result: QualityResult | undefined;

  // One guard around the whole chain, the same shape sdlc uses: `--until` raises a stop
  // from inside session.phase, and a throw that escaped would leave the trace at RUNNING
  // with a stack trace where the banner should be.
  try {
    // The engineer's request is the session's first phase here too, even though this
    // workflow needs no free-text request to do its job — a sweep still has an origin.
    await session.phase(
      {
        name: "request",
        kind: "engineer",
        owner: "engineer",
        description:
          "Record what was asked for, so the trace shows the origin of everything below it.",
      },
      async (ph) => ph.log({ request: args.request || "(operator-triggered quality sweep)" }),
    );

    // Everything, including the checks the chains treat as advisory — showing you the
    // red is this workflow's whole job.
    const names = Object.keys(project.config.checks);

    // Assigned INSIDE the body, not out of the await: `--until quality` raises its stop
    // from session.phase itself, after the body has returned and the phase is recorded a
    // success — so the outer assignment never runs, and the catch below would be left
    // reporting a phase that passed as having produced nothing.
    const outcome = await session.phase(
      {
        name: "quality",
        kind: "code",
        owner: "quality",
        description: "Run every deterministic check and collect all failures in one pass.",
      },
      async (ph) => {
        result = runQuality(session, session.workspace!, names, ph.phase.phaseId);
        ph.log({
          passed: result.passed,
          checks: result.results.length,
          failed: result.failures.length,
        });
        return result;
      },
    );

    for (const check of outcome.results) {
      const mark = check.passed ? "✓" : check.advisory ? "·" : "✗";
      const tag = check.passed ? "" : check.advisory ? " (advisory, known red on main)" : "";
      console.log(`  ${mark} ${check.name}${tag} — exit ${check.exitCode}, ${check.artifact}`);
    }

    // Advisory failures are reported above but do not decide acceptance — only the
    // blocking set does. Fix an advisory check and delete its flag in the config.
    session.finish(outcome.passed, `${outcome.failures.length} blocking check(s) failed`);
  } catch (error) {
    if (session.isStop(error)) {
      // Not a failure — the chain was asked to go this far. Acceptance is whatever the run
      // actually earned before stopping, which is nothing at all when the checks never ran.
      session.finish(Boolean(result?.passed), `stopped at --until ${error.phase}`);
    } else {
      const failed = session.phases.filter((p) => p.status === "fail");
      session.finish(
        false,
        failed.length > 0
          ? failed
              .map((p) => `phase "${p.params.name}" failed: ${p.error ?? "no error recorded"}`)
              .join("; ")
          : String(error),
      );
    }
  }
}

// Run only as the entry module: importing this file defines `main` and does nothing else.
if (import.meta.main) await main();
