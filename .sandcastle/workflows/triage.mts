// triage — engineer → triager. Read-only: can work start on this issue?
//
// Phases: request (engineer) → triage (agent)
//
// The cheapest chain in the factory, and the one that protects the expensive ones: a
// builder that spends a whole sdlc run discovering the reporter never said which
// endpoint they meant has burned the most expensive path here on a question one
// read-only phase could have answered. Same shape as `scout` — no worktree, the
// project's own checkout, current branch — so it costs no dependency install and runs
// on any branch at any time.
//
// It POSTS NOTHING. No comment, no label, no state change: the moment a chain writes to
// the tracker, running it becomes an outward-facing act, and running it costing nothing
// is the whole reason it gets run. The output is the console, the trace, and the exit
// code.
//
// Usage:
//   bun .sandcastle/workflows/triage.mts --issue 142
//   bun .sandcastle/workflows/triage.mts "the export button 500s for a large tenant"
//   bun .sandcastle/workflows/triage.mts --issue 142 --adw-id a1b2c3d4

import { requireAgents } from "@sandcastle-factory/core/lib/agent/agents.mts";
import { parseCliArgs, type WorkflowInputs } from "@sandcastle-factory/core/lib/session/cli.mts";
import { triageEnvelope, type TriageOutput } from "@sandcastle-factory/core/lib/agent/envelopes.mts";
import {
  statusIsSuccess,
  triageVerdictSupported,
} from "@sandcastle-factory/core/lib/agent/gates.mts";
import { fetchIssue, issueText } from "@sandcastle-factory/core/lib/repo/issue.mts";
import { newSession } from "@sandcastle-factory/core/lib/session/session.mts";
import { inPlace } from "@sandcastle-factory/core/lib/repo/workspace.mts";
import { loadProject } from "@sandcastle-factory/core/project.mts";

/** What this workflow takes on its command line; `parseCliArgs` refuses the rest. */
export const inputs: WorkflowInputs = { request: "unless-issue", issue: "optional" };

export async function main(): Promise<void> {
  const project = loadProject();
  requireAgents(project, ["triage"]);
  const args = parseCliArgs(project, "triage", inputs);

  // The same fetch every other chain uses, so an issue that does not exist or is already
  // closed fails here exactly as it does there — before a session is minted.
  const issue = args.issue ? fetchIssue(args.issue) : undefined;
  const request = issue ? issueText(issue) : args.request;

  const session = newSession(project, "triage", args.adwId, false, args.until);

  // No worktree: nothing is written, so there is nothing to isolate — and skipping
  // worktree creation skips a multi-minute npm install.
  session.workspace = inPlace(project);

  // Hoisted above the try so the `--until` branch can read whatever the run got as far as:
  // a stop after `request` has no verdict, and that is an answer rather than a failure.
  let found: TriageOutput | undefined;

  // One guard around the whole chain, the same shape sdlc uses: `--until` raises a stop
  // from inside session.phase, and a throw that escaped would leave the trace at RUNNING
  // with a stack trace where the banner should be.
  try {
    await session.phase(
      {
        name: "request",
        kind: "engineer",
        owner: "engineer",
        description: "Record what was asked about, verbatim, as the run's origin.",
      },
      async (ph) => ph.log({ issue: issue?.number ?? "none", request }),
    );

    // Assigned INSIDE the body, not out of the await: `--until triage` raises its stop from
    // session.phase itself, after the body has returned and the phase is recorded a success
    // — so the outer assignment never runs, and the catch below would be left reporting a
    // phase that passed as having reached no verdict.
    const verdict = await session.phase(
      {
        name: "triage",
        kind: "agent",
        owner: "triage",
        description: "Read the repo and judge whether work can start, with the evidence behind it.",
      },
      async (ph) => {
        found = await ph.call({
          agent: "triage",
          outputType: triageEnvelope,
          task: request,
          gates: [statusIsSuccess, triageVerdictSupported],
        });
        return found;
      },
    );

    // A one-phase run is not worth opening the viewer for: the verdict, what it rests on,
    // and whatever the verdict itself promised, on the console.
    const supporting: Record<string, string[]> = {
      "needs-info": verdict.openQuestions,
      duplicate: verdict.duplicateOf ? [`duplicate of ${verdict.duplicateOf}`] : [],
      "already-fixed": verdict.fixReference ? [`fixed by ${verdict.fixReference}`] : [],
    };

    console.log("");
    console.log(`  ${verdict.verdict} — ${verdict.summary}`);
    for (const evidence of verdict.evidence) console.log(`  • ${evidence}`);
    for (const line of supporting[verdict.verdict] ?? []) console.log(`  → ${line}`);

    // Acceptance is not "the agent finished", and it is not a second opinion either: the
    // chain accepts exactly what the gate accepted. The gate reads the envelope alone, so
    // the context it is handed here carries nothing — there is no diff to look at.
    const unsupported = triageVerdictSupported(verdict, {
      path: session.workspace.path,
      touched: [],
    }).violations;
    session.finish(
      unsupported.length === 0,
      `the verdict is not supported: ${unsupported.join("; ")}`,
    );
  } catch (error) {
    if (session.isStop(error)) {
      // Not a failure — the chain was asked to go this far. The same acceptance question
      // as the real path asks, of whatever verdict the run earned before the stop.
      session.finish(
        found !== undefined &&
          triageVerdictSupported(found, { path: session.workspace.path, touched: [] }).violations
            .length === 0,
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
