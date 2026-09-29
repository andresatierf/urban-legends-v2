// scout — engineer → scout. Read-only recon; nothing in the repo changes.
//
// Phases: request (engineer) → scout (agent)
//
// The cheapest end-to-end path through the whole system, which is exactly what
// makes it the smoke test: config validated, run minted, agent spawned, envelope
// parsed, gates run, permissions enforced, trace written. Everything larger rides
// this same path, so make this green before composing anything.
//
// Usage:
//   bun .sandcastle/workflows/scout.mts "how does auth token refresh work?"
//   bun .sandcastle/workflows/scout.mts "..." --adw-id a1b2c3d4

import { requireAgents } from "@sandcastle-factory/core/lib/agent/agents.mts";
import { parseCliArgs, type WorkflowInputs } from "@sandcastle-factory/core/lib/session/cli.mts";
import { scoutEnvelope, type ScoutOutput } from "@sandcastle-factory/core/lib/agent/envelopes.mts";
import { statusIsSuccess } from "@sandcastle-factory/core/lib/agent/gates.mts";
import { newSession } from "@sandcastle-factory/core/lib/session/session.mts";
import { inPlace } from "@sandcastle-factory/core/lib/repo/workspace.mts";
import { loadProject } from "@sandcastle-factory/core/project.mts";

/** What this workflow takes on its command line; `parseCliArgs` refuses the rest. */
export const inputs: WorkflowInputs = { request: "required" };

export async function main(): Promise<void> {
  const project = loadProject();
  requireAgents(project, ["scout"]);
  const args = parseCliArgs(project, "scout", inputs);
  const session = newSession(project, "scout", args.adwId, args.replay, args.until);

  // No worktree: a read-only pass has nothing to isolate, and skipping worktree
  // creation skips a multi-minute npm install.
  session.workspace = inPlace(project);

  // Hoisted above the try so the `--until` branch can read whatever the run got as far as:
  // a stop after `request` has no findings, and that is an answer rather than a failure.
  let found: ScoutOutput | undefined;

  // One guard around the whole chain, the same shape sdlc uses: `--until` raises a stop
  // from inside session.phase, and a throw that escaped would leave the trace at RUNNING
  // with a stack trace where the banner should be.
  try {
    await session.phase(
      {
        name: "request",
        kind: "engineer",
        owner: "engineer",
        description: "Record the question the engineer asked, verbatim, as the run's origin.",
      },
      async (ph) => ph.log({ request: args.request, branch: session.workspace!.branch }),
    );

    // Assigned INSIDE the body, not out of the await: `--until scout` raises its stop from
    // session.phase itself, after the body has returned and the phase is recorded a success
    // — so the outer assignment never runs, and the catch below would be left reporting a
    // phase that passed as having found nothing.
    const scouted = await session.phase(
      {
        name: "scout",
        kind: "agent",
        owner: "scout",
        description: "Read the repo and answer the question with located, concrete evidence.",
      },
      async (ph) => {
        found = await ph.call({
          agent: "scout",
          outputType: scoutEnvelope,
          task: args.request,
          gates: [statusIsSuccess],
        });
        return found;
      },
    );

    console.log("");
    for (const finding of scouted.findings) console.log(`  • ${finding}`);

    // Acceptance is not "the agent finished". A scout that read the repo and found
    // nothing to say did its phase correctly and answered nothing.
    session.finish(scouted.findings.length > 0, "the scout returned no findings");
  } catch (error) {
    if (session.isStop(error)) {
      // Not a failure — the chain was asked to go this far. Acceptance is the same question
      // as ever, asked of whatever the run earned before the stop.
      session.finish(
        Boolean(found && found.findings.length > 0),
        `stopped at --until ${error.phase}`,
      );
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
