// spec — one sdlc per ticket of a spec, stacked along the blocking edges.
//
// Phases: request (engineer) → graph (code/github) → sdlc-<n> (code/sdlc-<n>, lane sdlc) × tickets, overlapping
//
// Owners and lanes on purpose: the viewer draws one lane per role and one row per
// owner inside it. The GitHub read sits in the `code` lane; every child run is a row
// of its own under one `sdlc` lane — the same way each reviewer lens is a row under
// `reviewer` in an sdlc run. Two children on one row would draw over each other, since
// they overlap in time by design.
//
// `/to-spec` writes a spec issue; `/to-tickets` hangs sub-issues off it, each with
// GitHub's native blocking edges. This chain takes the spec's number and runs the
// tickets: an sdlc per ticket, as many at once as `--max` allows, each one launched the
// moment its blockers are out of the way. No agent runs in THIS process — the decisions
// are a pure function over the graph (core/lib/repo/frontier.mts), and the work happens
// in the child sdlc runs, each its own session in the viewer.
//
// Three things about this chain worth knowing before editing it:
//
// 1. A PR IS A BASE. sdlc never merges: it leaves a draft PR. If "done" meant merged,
//    this chain could only ever run the first layer and go home. So a ticket whose
//    blocker has an open PR branches off THAT branch — `--base <blocker-branch>` — and
//    its PR stacks on top; GitHub retargets it to main when the branch under it merges.
//    A closed blocker's work is on main already, so its dependents base on the root.
//    A stack has one base: a ticket with two unmerged blockers is held, and the table
//    says a human has to merge one first. No integration branches.
//
// 2. THE CHILDREN ARE CHILDREN. Each sdlc is an awaited child process, not a detached
//    one: the parent is the sequencer, and a Ctrl-C here takes the whole tree down with
//    every child closing its own trace. The parent reads the PR URL straight out of the
//    child's trace afterwards — it minted the child's id, and open-pr logs the URL.
//    Their consoles land in their own session directories, not here.
//
// 3. RERUNNABLE BY CONSTRUCTION. The frontier is computed from what GitHub and the
//    local branches say, the same way on the first run and the fifth: a ticket with an
//    open PR is done and never relaunched; a branch with no PR is an earlier run that
//    died, and is relaunched (sdlc rejoins its branch); a child that fails strands its
//    subtree and the rest carries on. Exit 0 only when every ticket ended with a PR.
//
// It POSTS NOTHING to the tracker. Console, trace and exit code are the output.
//
// Usage:
//   bun .sandcastle/workflows/spec.mts --issue 12
//   bun .sandcastle/workflows/spec.mts --issue 12 --base develop --max 2

import { setTimeout as sleep } from "node:timers/promises";
import {
  allDone,
  decide,
  launchable,
  settled,
  type Decision,
  type Ticket,
  type TicketState,
} from "@sandcastle-factory/core/lib/repo/frontier.mts";
import {
  existingBranchFor,
  fetchIssue,
  fetchSubIssues,
  issueText,
  openPrFor,
} from "@sandcastle-factory/core/lib/repo/issue.mts";
import { inPlace } from "@sandcastle-factory/core/lib/repo/workspace.mts";
import { parseCliArgs, type WorkflowInputs } from "@sandcastle-factory/core/lib/session/cli.mts";
import { mintAdwId, runChild } from "@sandcastle-factory/core/lib/session/runs.mts";
import { newSession } from "@sandcastle-factory/core/lib/session/session.mts";
import { recordedPrUrl } from "@sandcastle-factory/core/lib/trace/sessions.mts";
import { say } from "@sandcastle-factory/core/lib/trace/trace.mts";
import { loadProject } from "@sandcastle-factory/core/project.mts";

/** Seconds between two launches in one wave: two sdlc processes opening their sandboxes
 *  at the same instant contend on the host's global git config lock. */
const STAGGER_S = 5;

const row = (d: Decision): Record<string, unknown> => ({
  ticket: `#${d.number}`,
  ...d,
  number: undefined,
});

/** What this workflow takes on its command line; `parseCliArgs` refuses the rest. The
 *  `--issue` is the spec, whose sub-issues are the tickets. */
export const inputs: WorkflowInputs = { issue: "required", base: "optional", max: "optional" };

export async function main(): Promise<void> {
  const project = loadProject();
  const args = parseCliArgs(project, "spec", inputs);
  const root = args.base ?? "main";
  const max = args.max ?? 3;

  // The same fetch every other chain uses, so a closed or missing spec fails here — and a
  // ticket handed in by mistake fails one line later, before a session directory exists.
  const spec = fetchIssue(args.issue!);
  const subIssues = fetchSubIssues(spec.number);
  if (subIssues.length === 0) {
    console.error(`issue #${spec.number} has no sub-issues — spec wants the spec, not a ticket`);
    process.exit(1);
  }

  const tickets: Ticket[] = subIssues.map((s) => ({
    number: s.number,
    title: s.title,
    ready: s.labels.includes("ready-for-agent"),
    blockedBy: s.blockedBy.map((b) => b.number),
  }));

  /** What GitHub and the local branches say about one issue, right now. */
  const observe = (number: string, state: string): TicketState => {
    if (state !== "OPEN") return { kind: "closed" };
    const branch = existingBranchFor(project.root, number);
    if (!branch) return { kind: "fresh" };
    const pr = openPrFor(branch);
    return pr ? { kind: "pr", branch, url: pr.url } : { kind: "branch", branch };
  };

  const states = new Map<string, TicketState>();
  for (const s of subIssues) {
    states.set(s.number, observe(s.number, s.state));
    // Blockers outside the spec gate exactly like siblings; they just cannot be launched.
    for (const b of s.blockedBy)
      if (!states.has(b.number)) states.set(b.number, observe(b.number, b.state));
  }

  const session = newSession(project, "spec", args.adwId, false, args.until);
  // Nothing is written here — the children make their own worktrees.
  session.workspace = inPlace(project);

  /**
   * Where every ticket stands right now. THE ONE acceptance question — `allDone(frontier())`
   * — asked by the real path and by the `--until` branch alike, so naming the chain's last
   * phase answers exactly as not naming it does.
   *
   * It needs no second condition to refuse a stop half way down the spec: a ticket the pool
   * never reached is not `done`, so the same call that accepts a finished run refuses a
   * truncated one.
   */
  const frontier = (): Decision[] => decide(tickets, { states, root });

  const table = (decisions: readonly Decision[]) =>
    decisions.map((d) => {
      const t = tickets.find((x) => x.number === d.number)!;
      const detail =
        d.verdict === "launch"
          ? `launch from ${d.base}`
          : d.verdict === "running"
            ? "in flight"
            : `${d.verdict}: ${d.reason}`;
      return `  #${d.number} ${t.title} — ${detail}`;
    });

  try {
    await session.phase(
      {
        name: "request",
        kind: "engineer",
        owner: "engineer",
        description: "Record which spec was handed in, verbatim, as the run's origin.",
      },
      async (ph) => ph.log({ issue: spec.number, request: issueText(spec), base: root, max }),
    );

    await session.phase(
      {
        name: "graph",
        kind: "code",
        owner: "github",
        description: "Read the spec's tickets and their blocking edges, and where each stands.",
      },
      async (ph) => {
        const decisions = decide(tickets, { states, root });
        ph.log({
          tickets: tickets.map((t) => ({ ...t, state: states.get(t.number)!.kind })),
          decisions: decisions.map(row),
        });
        for (const line of table(decisions)) say.note(line.trim());
      },
    );

    // ── the pool ──────────────────────────────────────────────────────────────────────
    //
    // Recompute the frontier, fill the free slots, wait for ONE child to come back,
    // repeat. Each child is a code phase of this session that stays open for as long as
    // the child runs, so the viewer shows N lanes in flight — the same overlap
    // `session.parallel` uses, without an agent in sight.
    const running = new Map<string, Promise<void>>();

    const launch = async (number: string, base: string): Promise<void> => {
      const adwId = mintAdwId();
      states.set(number, { kind: "running" });
      say.note(`#${number} → sdlc ${adwId} from ${base}`);
      try {
        await session.phase(
          {
            name: `sdlc-${number}`,
            kind: "code",
            // One owner per child, one lane for all of them: N rows under `sdlc`.
            owner: `sdlc-${number}`,
            lane: "sdlc",
            description: `Run sdlc on ticket #${number} as a child process, based on ${base}.`,
          },
          async (ph) => {
            // `session:` is the key the viewer renders as a link to that session; `parent`
            // rides in the child's run.json so its page links back here.
            ph.log({ step: "sdlc", issue: number, session: adwId, base });
            const exit = await runChild(project, adwId, {
              workflow: "sdlc",
              issue: number,
              base,
              parent: session.adwId,
            });
            // The branch is the namer's, not ours: look it up after the fact. The URL
            // is what open-pr logged into the child's own trace.
            const branch = existingBranchFor(project.root, number);
            const url = recordedPrUrl(project, adwId);
            ph.log({ exit, branch: branch ?? "none", pr: url ?? "none" });
            if (exit !== 0 || !branch || !url)
              throw new Error(
                `sdlc ${adwId} for #${number} exited ${exit}` +
                  (url ? "" : " without opening a PR"),
              );
            states.set(number, { kind: "pr", branch, url });
            say.note(`#${number} ✓ ${url}`);
          },
        );
      } catch (error) {
        // A `--until` stop is NOT a ticket that failed, and this catch would happily
        // swallow it: the ticket that just stopped the run would be marked `failed`, its
        // dependents held, and the pool would launch every remaining ticket. Out it goes,
        // to the chain's own guard at the bottom of the file.
        if (session.isStop(error)) throw error;
        // The phase already recorded the failure; the frontier records the consequence.
        states.set(number, { kind: "failed" });
        say.warn(`#${number} ✗ not accepted — its dependents are held`);
      } finally {
        running.delete(number);
      }
    };

    for (;;) {
      const decisions = decide(tickets, { states, root });
      const next = launchable(decisions, max - running.size);
      for (const [i, d] of next.entries()) {
        if (i > 0) await sleep(STAGGER_S * 1000);
        running.set(d.number, launch(d.number, d.base));
      }
      if (running.size === 0) break;
      await Promise.race(running.values());
    }

    const final = frontier();
    if (!settled(final)) throw new Error("the pool stopped with work still launchable");

    console.log("");
    for (const line of table(final)) console.log(line);
    console.log("");

    const open = final.filter((d) => d.verdict !== "done");
    session.finish(
      allDone(final),
      open.length > 0
        ? `${open.length} ticket(s) did not end with a PR: ${open.map((d) => `#${d.number}`).join(", ")}`
        : "",
    );
  } catch (error) {
    if (session.isStop(error)) {
      // `--until` reached its phase. Not a failure, and not a verdict of its own either:
      // the same question the real path asks, asked of what the run got as far as. A stop
      // AFTER the last ticket therefore answers exactly as no `--until` would, and a stop
      // with tickets still to run is refused by that very same call.
      session.finish(allDone(frontier()), `stopped at --until ${error.phase}`);
    } else {
      const failed = session.phases.find((p) => p.status === "fail");
      session.finish(
        false,
        `phase "${failed?.params.name ?? "?"}" failed: ${failed?.error ?? String(error)}`,
      );
    }
  }
}

// Run only as the entry module: importing this file defines `main` and does nothing else.
if (import.meta.main) await main();
