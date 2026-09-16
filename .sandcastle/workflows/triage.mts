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

import { requireAgents } from "sandcastle-factory/core/lib/agent/agents.mts";
import { parseCliArgs } from "sandcastle-factory/core/lib/session/cli.mts";
import { triageEnvelope } from "sandcastle-factory/core/lib/agent/envelopes.mts";
import {
  statusIsSuccess,
  triageVerdictSupported,
} from "sandcastle-factory/core/lib/agent/gates.mts";
import { fetchIssue, issueText } from "sandcastle-factory/core/lib/repo/issue.mts";
import { newSession } from "sandcastle-factory/core/lib/session/session.mts";
import { inPlace } from "sandcastle-factory/core/lib/repo/workspace.mts";
import { loadProject } from "sandcastle-factory/core/project.mts";

const project = loadProject();
requireAgents(project, ["triage"]);
const args = parseCliArgs(project, "triage");

// The same fetch every other chain uses, so an issue that does not exist or is already
// closed fails here exactly as it does there — before a session is minted.
const issue = args.issue ? fetchIssue(args.issue) : undefined;
const request = issue ? issueText(issue) : args.request;

const session = newSession(project, "triage", args.adwId);

// No worktree: nothing is written, so there is nothing to isolate — and skipping
// worktree creation skips a multi-minute npm install.
session.workspace = inPlace(project);

await session.phase(
  {
    name: "request",
    kind: "engineer",
    owner: "engineer",
    description: "Record what was asked about, verbatim, as the run's origin.",
  },
  async (ph) => ph.log({ issue: issue?.number ?? "none", request }),
);

const found = await session.phase(
  {
    name: "triage",
    kind: "agent",
    owner: "triage",
    description: "Read the repo and judge whether work can start, with the evidence behind it.",
  },
  (ph) =>
    ph.call({
      agent: "triage",
      outputType: triageEnvelope,
      task: request,
      gates: [statusIsSuccess, triageVerdictSupported],
    }),
);

// A one-phase run is not worth opening the viewer for: the verdict, what it rests on,
// and whatever the verdict itself promised, on the console.
const supporting: Record<string, string[]> = {
  "needs-info": found.openQuestions,
  duplicate: found.duplicateOf ? [`duplicate of ${found.duplicateOf}`] : [],
  "already-fixed": found.fixReference ? [`fixed by ${found.fixReference}`] : [],
};

console.log("");
console.log(`  ${found.verdict} — ${found.summary}`);
for (const evidence of found.evidence) console.log(`  • ${evidence}`);
for (const line of supporting[found.verdict] ?? []) console.log(`  → ${line}`);

// Acceptance is not "the agent finished", and it is not a second opinion either: the
// chain accepts exactly what the gate accepted. The gate reads the envelope alone, so
// the context it is handed here carries nothing — there is no diff to look at.
const unsupported = triageVerdictSupported(found, {
  path: session.workspace.path,
  touched: [],
}).violations;
session.finish(unsupported.length === 0, `the verdict is not supported: ${unsupported.join("; ")}`);
