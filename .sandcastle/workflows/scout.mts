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

import { requireAgents } from "sandcastle-factory/core/lib/agent/agents.mts";
import { parseCliArgs } from "sandcastle-factory/core/lib/session/cli.mts";
import { scoutEnvelope } from "sandcastle-factory/core/lib/agent/envelopes.mts";
import { statusIsSuccess } from "sandcastle-factory/core/lib/agent/gates.mts";
import { newSession } from "sandcastle-factory/core/lib/session/session.mts";
import { inPlace } from "sandcastle-factory/core/lib/repo/workspace.mts";
import { loadProject } from "sandcastle-factory/core/project.mts";

const project = loadProject();
requireAgents(project, ["scout"]);
const args = parseCliArgs(project, "scout");
const session = newSession(project, "scout", args.adwId, args.replay);

// No worktree: a read-only pass has nothing to isolate, and skipping worktree
// creation skips a multi-minute npm install.
session.workspace = inPlace(project);

await session.phase(
  {
    name: "request",
    kind: "engineer",
    owner: "engineer",
    description: "Record the question the engineer asked, verbatim, as the run's origin.",
  },
  async (ph) => ph.log({ request: args.request, branch: session.workspace!.branch }),
);

const found = await session.phase(
  {
    name: "scout",
    kind: "agent",
    owner: "scout",
    description: "Read the repo and answer the question with located, concrete evidence.",
  },
  (ph) =>
    ph.call({
      agent: "scout",
      outputType: scoutEnvelope,
      task: args.request,
      gates: [statusIsSuccess],
    }),
);

console.log("");
for (const finding of found.findings) console.log(`  • ${finding}`);

// Acceptance is not "the agent finished". A scout that read the repo and found
// nothing to say did its phase correctly and answered nothing.
session.finish(found.findings.length > 0, "the scout returned no findings");
