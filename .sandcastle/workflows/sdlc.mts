// sdlc — the full chain: plan → build → verify → review → document → PR.
//
// Phases: request (engineer) → name (namer) → worktree (code)
//         → plan (planner) → build (builder) → commit-build (git)
//         → verify (quality) → [fix (builder) → commit → verify]×n
//         → review (three reviewers, concurrently) → [revise (builder) → commit → review]×n
//         → verify-final (quality) → document (documenter) → commit-docs
//         → [review-final (one reviewer, only when the revise loop gave up)] → open-pr
//
// Four things about this chain worth knowing before editing it:
//
// 1. THE PLAN HAS NO FILE. The planner's write boundary is closed: the plan comes
//    back in the envelope, code renders it once, and the same text is injected into
//    the builder's and every reviewer's prompt. It is kept as `plan.md` in the RUN
//    directory, so it stays readable in the trace without landing a `specs/*.md` in
//    the repo that nobody opens again. Two commits per run, not three: the code and
//    the write-up, each in the words of the agent that produced it. No agent ever
//    runs `git commit` here.
//
//    What is lost is real and small: a spec on the branch that a human can read in
//    the PR. The acceptance criteria are repeated in the PR body instead, so the PR
//    stands on its own once the run directory is gone.
//
// 2. A MULTIPLEXER TAB. When herdr is installed AND its server is running, the run
//    opens a tab on the worktree so the work is one keystroke away while it happens.
//    Best-effort by construction: no herdr, a stopped server, or any failure at all
//    logs `tab: skipped` and the chain carries on.
//
// 3. A REJECTED COMMIT IS FED BACK, not fatal. When a pre-commit hook refuses a
//    commit, the hook's own output goes to the agent that wrote the change and the
//    same commit is retried, up to `maxFixRounds`.
//
// 4. THE REVISE LOOP GETS ONE LAST CHANCE, and only when it needs it. A run can spend
//    its final round on a finding whose fix is a paragraph of prose — issue #4's own
//    run died with the code green and a README omission as its only open item, which
//    the documenter then went and wrote about anyway. So when the loop gives up, what
//    is still outstanding rides into the `document` phase, and afterwards ONE reviewer
//    is asked the narrow question "are these resolved now?". See `outstanding` below.
//
// Both loops are bounded (defaults.maxFixRounds) and both are cheap to repeat: the
// builder RESUMES its session, so a fix round costs one message instead of a cold
// restart that throws away everything it learned building the thing.
//
// Usage:
//   bun .sandcastle/workflows/sdlc.mts --issue 142
//   bun .sandcastle/workflows/sdlc.mts --issue 142 --base staging
//   bun .sandcastle/workflows/sdlc.mts "add a /health endpoint"
//   bun .sandcastle/workflows/sdlc.mts --issue 142 --adw-id 3f9c1a02 --replay
//   bun .sandcastle/workflows/sdlc.mts --issue 142 --until plan      # stop after plan
//
// `--until <phase>` runs the chain up to and including the phase of that name and stops
// there: the phase is recorded a success, the trace is closed, and nothing after it runs
// — so `--until document` on a green run never pushes and never opens a PR. A name no
// phase in the run answers to is refused at the end, naming the phases that did run.
//
// `--replay` resumes a run that died partway: each phase the recorded trace already got
// an envelope out of is handed straight back instead of being called again, and the
// chain carries on from the first phase that has no recorded answer. Code phases always
// run for real — so does every repair phase, whose value is the write it makes — and
// the first phase to run for real ends replay for everything after it, since the
// recorded reports describe the tree as it was before that phase touched it. The run
// refuses outright if the worktree's head moved between the runs.
//
// To make a shorter chain, copy this file and delete phases. That is the intended
// way to add a workflow — there is no chain DSL to learn.

import { requireAgents } from "@sandcastle-factory/core/lib/agent/agents.mts";
import { parseCliArgs, type WorkflowInputs } from "@sandcastle-factory/core/lib/session/cli.mts";
import {
  buildEnvelope,
  docEnvelope,
  nameEnvelope,
  reviewEnvelope,
  sketchEnvelope,
  type BuildOutput,
  type ReviewOutput,
  type SketchOutput,
} from "@sandcastle-factory/core/lib/agent/envelopes.mts";
import { mergeReviews, rejudged } from "@sandcastle-factory/core/lib/agent/review.mts";
import {
  acceptanceCriteriaPresent,
  artifactsExist,
  branchWellFormed,
  changedFilesTouched,
  filesNonEmpty,
  statusIsSuccess,
  verdictConsistent,
} from "@sandcastle-factory/core/lib/agent/gates.mts";
import { tryCommitAll } from "@sandcastle-factory/core/lib/repo/git.mts";
import { openPr, PR_BODY } from "@sandcastle-factory/core/lib/repo/pr.mts";
import {
  branchFor,
  branchProblem,
  existingBranchFor,
  fetchIssue,
  issueText,
} from "@sandcastle-factory/core/lib/repo/issue.mts";
import { openTab } from "@sandcastle-factory/core/lib/repo/multiplexer.mts";
import { inPlace, worktree } from "@sandcastle-factory/core/lib/repo/workspace.mts";
import {
  failureText,
  runQuality,
  type QualityResult,
} from "@sandcastle-factory/core/lib/session/quality.mts";
import { newSession } from "@sandcastle-factory/core/lib/session/session.mts";
import { say } from "@sandcastle-factory/core/lib/trace/trace.mts";
import { loadProject } from "@sandcastle-factory/core/project.mts";

/**
 * The review fans out over one reviewer per LENS, each with its own prompt file.
 *
 * One reviewer asked to look for everything at once reads the diff once and answers
 * on the first thing it notices; three narrow ones each read the whole diff for one
 * thing. The lens lives in the PROMPT, not in a template variable — an agent told
 * "you are the security reviewer" in its own identity file behaves like one, and a
 * roster entry per lens is what gives each its own model, effort and trace lane.
 *
 * All three are read-only, which is the only reason they may run at the same time:
 * `session.parallel` refuses an agent whose roster `writes` is not `[]`.
 */
const REVIEWERS = [
  {
    agent: "reviewer-correctness",
    lens: "correctness",
    description:
      "Judge the change against the acceptance criteria and hunt logic bugs, unable to fix any.",
  },
  {
    agent: "reviewer-security",
    lens: "security",
    description:
      "Read the same diff for security defects alone — injection, authz, secrets, unsafe input.",
  },
  {
    agent: "reviewer-compat",
    lens: "compat",
    description:
      "Read the same diff for what it does to the public API and to the callers that exist today.",
  },
] as const;

/**
 * The lens that answers the re-judge, when there is one to answer.
 *
 * It is ONE reviewer, not the fan-out again: the diff was read by three lenses already
 * and nothing outside the documentation has moved since, so a second full review would
 * pay three calls to re-answer a question about a handful of named items — and could
 * raise new findings with no rounds left to fix them. Correctness is the lens that owns
 * "does this change do what was asked", which is what an unresolved finding is.
 *
 * It is handed the outstanding items with `mergeReviews`' attribution intact, so it can
 * see which lens raised each one.
 */
const JUDGE = REVIEWERS[0];

/**
 * The plan as one block of text, rendered ONCE. The builder and every reviewer read
 * this same string, so the criteria they are held to and the criteria they are judged
 * against cannot drift apart.
 */
const planText = (s: SketchOutput): string =>
  [
    `APPROACH\n${s.approach}`,
    `FILES\n${s.files.map((f) => `- ${f}`).join("\n")}`,
    `ACCEPTANCE CRITERIA\n${s.acceptanceCriteria.map((c, i) => `${i + 1}. ${c}`).join("\n")}`,
    ...(s.outOfScope.length > 0
      ? [`OUT OF SCOPE\n${s.outOfScope.map((o) => `- ${o}`).join("\n")}`]
      : []),
    ...(s.risks.length > 0 ? [`RISKS\n${s.risks.map((r) => `- ${r}`).join("\n")}`] : []),
    ...(s.notesForNextAgent ? [`NOTES\n${s.notesForNextAgent}`] : []),
  ].join("\n\n");

/** Everything a verdict is holding against the change, as flat lines an agent can be
 *  handed. The revise loop and the last-chance re-judge read the same list, so what the
 *  builder was asked to fix and what the judge is asked about cannot drift. */
const problemsIn = (verdict: ReviewOutput): string[] => [
  ...verdict.blocking.map((b) => `[blocking] ${b}`),
  ...verdict.findings.filter((f) => !f.met).map((f) => `[unmet] ${f.requirement} — ${f.note}`),
];

/** What this workflow takes on its command line; `parseCliArgs` refuses the rest. */
export const inputs: WorkflowInputs = {
  request: "unless-issue",
  issue: "optional",
  base: "optional",
};

export async function main(): Promise<void> {
  const project = loadProject();
  const { defaults } = project;
  const { blockingChecks } = project.config;

  requireAgents(project, [
    "namer",
    "planner",
    "builder",
    ...REVIEWERS.map((r) => r.agent),
    "documenter",
  ]);

  const args = parseCliArgs(project, "sdlc", inputs);
  const issue = args.issue ? fetchIssue(args.issue) : undefined;
  const request = issue ? issueText(issue) : args.request;
  const base = args.base ?? "main";

  const session = newSession(project, "sdlc", args.adwId, args.replay, args.until);

  // Hoisted above the try so the `--until` branch in the catch can ask the same acceptance
  // question the real path asks, of whatever the run earned before it stopped. Every use
  // on the real path still comes after its assignment.
  let quality: QualityResult | undefined;
  let review: ReviewOutput | undefined;
  let reJudged = false;

  // One guard around the whole phase chain. A required commit that finds nothing to
  // commit throws (commit-build, below) — the right call, a no-op phase has failed — but
  // session.phase re-throws it, and without this try that crashes Node before
  // session.finish() runs: the trace stuck at RUNNING, a raw stack trace instead of the
  // NOT ACCEPTED banner. The catch closes the trace the same way every other exit does.
  try {
    // ── request ─────────────────────────────────────────────────────────────────────
    //
    // The engineer's request is the run's first phase, unconditionally — before the
    // branch is named or the worktree exists — so the trace's very first entry is the
    // origin everything below it hangs off.

    await session.phase(
      {
        name: "request",
        kind: "engineer",
        owner: "engineer",
        description:
          "Record what was asked for, so the trace shows the origin of everything below it.",
      },
      async (ph) => ph.log({ issue: issue?.number ?? "none", request }),
    );

    // ── where the work happens ─────────────────────────────────────────────────────
    //
    // Named after the work, never after the run id, then an isolated checkout on that
    // branch. The name phase runs before the worktree exists — there is no branch yet to
    // open one on — so it works in the current checkout, read-only. An existing branch
    // for the issue wins outright: rejoining the earlier run's work is a git fact, and no
    // agent is asked about it.

    const existing = issue ? existingBranchFor(project.root, issue.number) : undefined;

    const branch =
      existing ??
      (await (async () => {
        session.workspace = inPlace(project);
        const named = await session.phase(
          {
            name: "name",
            kind: "agent",
            owner: "namer",
            description:
              "Name the branch after the work, in the words a reviewer would recognise it by.",
          },
          (ph) =>
            ph.call({
              agent: "namer",
              outputType: nameEnvelope,
              task: request,
              context: issue
                ? `This is issue #${issue.number}. The slug must start with "${issue.number}-".`
                : "There is no issue — the slug is just the work.",
              gates: [statusIsSuccess, branchWellFormed(issue?.number)],
            }),
        );
        // Belt and braces: the gate already refused a malformed name, and this string
        // is about to become a git ref. A name that still fails here (gates exhausted
        // their corrections) loses to the deterministic one rather than the run dying.
        const problem = branchProblem(named.branch, issue?.number);
        if (!problem) return named.branch;
        const fallback = issue ? branchFor(issue, project.root) : `feat/sc-${session.adwId}`;
        say.warn(`namer returned an unusable branch (${problem}); using ${fallback}`);
        return fallback;
      })());

    if (existing)
      say.note(`branch ${existing} already exists for #${issue!.number} — rejoining it`);

    const ws = await session.phase(
      {
        name: "worktree",
        kind: "code",
        owner: "git",
        description:
          "Open an isolated checkout on the run's branch so your own working tree is never touched.",
      },
      async (ph) => {
        // `ph.log` goes IN, so the fetch, the checkout and the ready hooks each report
        // as they start. This phase can run for minutes on a cold worktree and used to
        // say nothing at all until it was over.
        const opened = await worktree(project, branch, args.base, ph.log);
        // The tab is an affordance of opening the worktree, not a step of its own, so
        // it rides this phase's log. Its layout is the config's `multiplexer.panes`, it
        // lands in the PROJECT's workspace (not whichever one is focused by now) and it
        // is entirely best-effort — see core/lib/repo/multiplexer.mts.
        const tab = openTab(project.config.multiplexer, opened.path, opened.branch, project.root);
        ph.log({
          branch: opened.branch,
          path: opened.path,
          base,
          ...(tab ? { tab } : { tab: "skipped", why: "herdr is not installed or not running" }),
        });
        // Inside the phase, before it ends: a code phase records the head of the
        // workspace it ends on, and that commit is what a later `--replay` measures the
        // tree against. Assigned after the phase, this one would record the pre-worktree
        // in-place checkout — whichever commit `main` happens to be sitting on.
        session.workspace = opened;
        return opened;
      },
    );

    /** Every builder envelope this run produced, including the repair rounds. */
    const builds: BuildOutput[] = [];

    /**
     * Commit, and when the commit is REJECTED — a pre-commit hook, almost always —
     * hand its verbatim output back to `repair` and try the same commit again. A
     * rejected commit is the PREVIOUS phase's problem: the agent that wrote the code
     * is the only thing in this chain that can make the hook happy, and killing the
     * run instead throws away a worktree that is one lint fix from green. Bounded by
     * `maxFixRounds`; the last attempt fails its phase for real.
     *
     * `required` says whether an empty tree is a failure: a build that changed nothing
     * has failed, while a fix round that changed nothing is merely a dead end the loop
     * will notice on its own. A REPLAYED build is the third case — see its call site.
     */
    const commit = async (
      name: string,
      message: string,
      description: string,
      repair: (error: string, round: number) => Promise<void>,
      required = false,
    ): Promise<string | null> => {
      for (let round = 0; ; round++) {
        const lastChance = round >= defaults.maxFixRounds;
        const attempt = await session.phase(
          {
            name: round === 0 ? name : `${name}-retry-r${round}`,
            kind: "code",
            owner: "git",
            description,
          },
          async (ph) => {
            // Before the commit, because a pre-commit hook can run the whole suite —
            // and a phase that is waiting on one looks identical to a hung one.
            ph.log({ step: "commit", message: message.split("\n")[0] });
            const result = tryCommitAll(ws.path, message);
            if (result.error) {
              if (lastChance)
                throw new Error(`commit rejected after ${round} repair round(s):\n${result.error}`);
              ph.log({ commit: "rejected", roundsLeft: defaults.maxFixRounds - round });
              say.warn(result.error);
            } else if (result.sha === null && required) {
              throw new Error("nothing to commit — the phase before it produced no change");
            } else {
              ph.log(result.sha === null ? { sha: "none" } : { sha: result.sha, message });
            }
            return result;
          },
        );
        if (!attempt.error) return attempt.sha;
        await repair(attempt.error, round + 1);
      }
    };

    /** The builder wrote the code the hook rejected, so the builder repairs it. */
    const builderRepair = (label: string) => async (error: string, round: number) => {
      const fix = await session.phase(
        {
          name: `${label}-repair-r${round}`,
          kind: "agent",
          owner: "builder",
          description:
            "Give the rejected commit's own output back to the builder so the next attempt lands.",
        },
        (ph) =>
          ph.call({
            agent: "builder",
            outputType: buildEnvelope,
            resume: true, // same session: it wrote the code the hook just refused
            task: "`git commit` REJECTED your change. The output below is the commit's own, almost certainly a pre-commit hook. Fix the cause in the code. Do not disable, skip or edit the hook, and never reach for --no-verify.",
            context: error,
            gates: [statusIsSuccess],
          }),
      );
      builds.push(fix);
    };

    /** Same bargain for the docs commit, whose author is the documenter. */
    const documenterRepair = async (error: string, round: number): Promise<void> => {
      await session.phase(
        {
          name: `commit-docs-repair-r${round}`,
          kind: "agent",
          owner: "documenter",
          description:
            "Give the rejected commit's own output back to the documenter so the docs can land.",
        },
        (ph) =>
          ph.call({
            agent: "documenter",
            outputType: docEnvelope,
            resume: true,
            task: "`git commit` REJECTED the documentation you wrote. The output below is the commit's own, almost certainly a pre-commit hook. Fix the cause in the files you touched. Do not disable, skip or edit the hook, and never reach for --no-verify.",
            context: error,
            promptArgs: { BASE: base },
            gates: [statusIsSuccess],
          }),
      );
    };

    const verify = (label: string): Promise<QualityResult> =>
      session.phase(
        {
          name: label,
          kind: "code",
          owner: "quality",
          description:
            "Run the repo's real test and lint tasks; a red suite is the code failing, not this phase.",
        },
        async (ph) => {
          // The blocking set: the checks that are green on main, so a failure here
          // means this change caused it. The red-on-main ones are declared advisory in
          // the config and never enter the fix loop.
          const result = runQuality(session, ws, blockingChecks, ph.phase.phaseId);
          ph.log({
            passed: result.passed,
            failed: result.failures.length,
            advisory: result.advisories.length,
          });
          for (const advisory of result.advisories) say.warn(advisory);
          // Assigned HERE rather than at each `quality = await verify(...)` call site: a
          // `--until verify-final` raises its stop from session.phase after this body has
          // returned, so the call site's assignment never runs and the catch would judge a
          // green run on a `quality` that is still undefined.
          quality = result;
          return result;
        },
      );

    // ── plan: in the envelope, with no file behind it ──────────────────────────────

    const planned = await session.phase(
      {
        name: "plan",
        kind: "agent",
        owner: "planner",
        description:
          "Decide the approach and the checkable acceptance criteria, and report them instead of writing a spec.",
      },
      (ph) =>
        ph.call({
          agent: "planner",
          outputType: sketchEnvelope,
          task: request,
          gates: [statusIsSuccess, acceptanceCriteriaPresent],
        }),
    );

    const plan = planText(planned);
    // Into the RUN directory, not the repo: readable in the trace and in the viewer,
    // and it never becomes a file someone has to review, merge, or delete.
    const planPath = session.tracer.artifact("plan.md", `# ${planned.summary}\n\n${plan}\n`);

    // ── build ──────────────────────────────────────────────────────────────────────

    const build = await session.phase(
      {
        name: "build",
        kind: "agent",
        owner: "builder",
        description:
          "Implement the plan test-first and leave the change in the tree for code to commit.",
      },
      (ph) =>
        ph.call({
          agent: "builder",
          outputType: buildEnvelope,
          task: "Implement the plan below. THERE IS NO SPEC FILE — the plan in WHAT CAME BEFORE is the whole contract, and its acceptance criteria are what you will be judged on. Do not write a spec, and do not go looking for one.",
          context: plan,
          gates: [statusIsSuccess, changedFilesTouched],
        }),
    );

    const buildMessage = build.commitMessage || `feat: ${build.summary}`;
    await commit(
      "commit-build",
      buildMessage,
      "Commit the implementation using the message the builder proposed.",
      builderRepair("commit-build"),
      // An empty tree means the builder produced no change — UNLESS the build replayed,
      // in which case the recorded run already committed it and the tree guard has just
      // confirmed the worktree still holds that commit. Then finding nothing to commit is
      // the expected outcome, and demanding a commit here would kill every resume of a
      // run that died after this point — which is most of them.
      !session.wasReplayed("build"),
    );

    // ── verify, with a bounded repair loop ─────────────────────────────────────────

    // Every builder envelope, oldest first. A fix or revise round may restate the PR
    // narrative once it knows more; the newest non-empty answer is the one that ships.
    builds.push(build);

    quality = await verify("verify");
    for (let round = 1; !quality.passed && round <= defaults.maxFixRounds; round++) {
      const fix = await session.phase(
        {
          name: `fix-r${round}`,
          kind: "agent",
          owner: "builder",
          description:
            "Hand the verbatim command output back to the builder and have it repair the failures.",
        },
        (ph) =>
          ph.call({
            agent: "builder",
            outputType: buildEnvelope,
            resume: true, // same session: it already knows why it wrote this code
            task: "The deterministic checks below failed. Fix every one of them. Do not change the checks, and do not weaken a test to make it pass. Re-emit prSummary and testPlan if this round changed what the PR should say.",
            context: failureText(quality!),
            gates: [statusIsSuccess, changedFilesTouched],
          }),
      );
      builds.push(fix);
      await commit(
        `commit-fix-r${round}`,
        fix.commitMessage || `fix: repair failing checks (round ${round})`,
        "Commit the repair so the next verification measures the fixed tree.",
        builderRepair(`commit-fix-r${round}`),
      );
      quality = await verify(`verify-r${round}`);
    }

    // ── review, with a bounded revise loop ────────────────────────────────────────

    // One task and one context for all three lenses: what differs between them is WHO
    // they are, which is their own prompt's business. A lens passed in as text here
    // would be a fourth place the roster has to agree with.
    const reviewTask =
      "Judge the change on this branch against the acceptance criteria in the plan below, and then through your own lens.";
    const reviewContext = `${plan}\n\nThere is no spec file — the plan above is it. Your findings must map one for one onto the acceptance criteria your lens can judge.\n\nBUILDER NOTES: ${build.notesForNextAgent}`;

    /**
     * The review, once per round: three lenses at the same time, then one verdict.
     *
     * Each reviewer is a FULL PHASE of its own — its own lane in the trace, its own
     * gates, its own envelope — because a lens that cannot fail on its own tells you
     * nothing about which lens failed. They run concurrently because they are read-only
     * (`session.parallel` refuses anything else), and `mergeReviews` folds the three
     * envelopes into the same `ReviewOutput` a single reviewer used to return, so the
     * revise loop below cannot tell how many reviewers there were.
     */
    const reviewPhase = async (label: string): Promise<ReviewOutput> => {
      const reviews = await session.parallel(
        REVIEWERS.map(({ agent, lens, description }) => ({
          agent,
          params: { name: `${label}-${lens}`, kind: "agent" as const, owner: agent, description },
          body: (ph) =>
            ph.call({
              agent,
              outputType: reviewEnvelope,
              task: reviewTask,
              context: reviewContext,
              promptArgs: { BASE: base },
              gates: [statusIsSuccess, verdictConsistent],
            }),
        })),
      );
      return mergeReviews(reviews.map((one, i) => ({ agent: REVIEWERS[i]!.agent, review: one })));
    };

    review = await reviewPhase("review");
    let revised = false;
    for (let round = 1; !review.approved && round <= defaults.maxFixRounds; round++) {
      const problems = problemsIn(review);
      const revise = await session.phase(
        {
          name: `revise-r${round}`,
          kind: "agent",
          owner: "builder",
          description:
            "Give the reviewer's findings back to the builder to address, not to argue with.",
        },
        (ph) =>
          ph.call({
            agent: "builder",
            outputType: buildEnvelope,
            resume: true,
            task: "A reviewer found the problems below. Fix each one. Add or adjust a test whenever you fix a correctness finding, so the bug cannot silently return. Re-emit prSummary and testPlan if this round changed what the PR should say.",
            context: problems.map((p, i) => `${i + 1}. ${p}`).join("\n"),
            gates: [statusIsSuccess, changedFilesTouched],
          }),
      );
      builds.push(revise);
      await commit(
        `commit-revise-r${round}`,
        revise.commitMessage || `fix: address review round ${round}`,
        "Commit the revision so the next review reads the corrected diff.",
        builderRepair(`commit-revise-r${round}`),
      );
      revised = true;
      review = await reviewPhase(`review-r${round}`);
    }

    // Only re-verify when a revision actually touched the code — otherwise this is a
    // second full test run for no new information.
    if (revised) quality = await verify("verify-final");

    // ── document, and whatever the revise loop ran out of rounds to fix ────────────
    //
    // Empty on the happy path, so the documenter's task and context are exactly what they
    // always were and the phase after this one never runs. Non-empty only when the loop
    // gave up, which is the case that used to end the run outright.

    const outstanding = review.approved ? [] : problemsIn(review);

    const docs = await session.phase(
      {
        name: "document",
        kind: "agent",
        owner: "documenter",
        description: "Update the runbook artifacts this repo mandates for a change of this shape.",
      },
      (ph) =>
        ph.call({
          agent: "documenter",
          outputType: docEnvelope,
          task:
            outstanding.length === 0
              ? "Document what shipped on this branch, following the runbook obligations in CLAUDE.md."
              : "Document what shipped on this branch, following the runbook obligations in CLAUDE.md. THEN: the review below never converged, and the problems listed are what is still open. Fix every one that lies INSIDE your write boundary and list those in `resolved`, quoted verbatim from the list. Leave every other one alone and do not mention it in `resolved` — a problem in source belongs to the builder, and touching a file outside your boundary fails this phase outright.",
          context: [
            `WHAT SHIPPED: ${build.summary}`,
            `REVIEWER: ${review!.summary}`,
            "",
            "THE PLAN IT WAS BUILT FROM",
            plan,
            ...(outstanding.length === 0
              ? []
              : [
                  "",
                  "STILL OPEN AFTER THE LAST REVIEW",
                  outstanding.map((p, i) => `${i + 1}. ${p}`).join("\n"),
                ]),
          ].join("\n"),
          promptArgs: { BASE: base },
          gates: [statusIsSuccess, artifactsExist, filesNonEmpty],
        }),
    );

    await commit(
      "commit-docs",
      docs.commitMessage || `docs: ${docs.summary}`,
      "Commit the write-up separately, so the docs carry their own authorship.",
      documenterRepair,
    );

    // ── the last chance: one narrow question, not a second review ─────────────────
    //
    // Only reachable when the revise loop gave up. The documenter has since committed, so
    // ask ONE reviewer whether the open items are closed — and nothing else. It cannot
    // rescue a code finding by accident: the documenter's write boundary is enforced
    // after its call, so anything outside `docs/`, `README.md` and `CLAUDE.md` is still
    // open when the judge looks, and the judge says so.
    //
    // Skipped when the checks are red, because acceptance needs both and no verdict can
    // turn a failing suite green — spending a call to be told that would be theatre.
    //
    // The documenter's `resolved` is a CLAIM and is passed as one. The judge is told to
    // verify it rather than count it, so a documenter that forgot the field (an older
    // prompt: it defaults to `[]`) costs nothing, and one that overstates gets refused.

    if (outstanding.length > 0 && quality.passed) {
      const judge = await session.phase(
        {
          name: "review-final",
          kind: "agent",
          owner: JUDGE.agent,
          description:
            "Ask one reviewer whether the problems the revise loop ran out of rounds for are closed now.",
        },
        (ph) =>
          ph.call({
            agent: JUDGE.agent,
            outputType: reviewEnvelope,
            task: "Judge ONLY whether each problem below is resolved on this branch as it now stands. Do not review the rest of the change — three lenses already have, and nothing outside the documentation has moved since. Emit one `findings` entry per problem: `requirement` is the problem verbatim, `met` is whether it is resolved. Every problem that is NOT resolved must also appear in `blocking`. Approve only when all of them are closed.",
            context: [
              "STILL OPEN AFTER THE LAST REVIEW",
              outstanding.map((p, i) => `${i + 1}. ${p}`).join("\n"),
              "",
              "WHAT THE DOCUMENTER CLAIMS IT CLOSED — verify each against the tree, do not take its word",
              docs.resolved.length > 0
                ? docs.resolved.map((r) => `- ${r}`).join("\n")
                : "- nothing; it reported closing none of them",
            ].join("\n"),
            promptArgs: { BASE: base },
            gates: [statusIsSuccess, verdictConsistent],
          }),
      );
      review = rejudged(review, judge, JUDGE.agent);
      reJudged = true;
    }

    // ── acceptance, then the PR ───────────────────────────────────────────────────
    //
    // Phases passing is not the same as this being shippable. Both questions are
    // asked here, and the PR is opened only when both hold.

    const accepted = review.approved && quality.passed;

    if (accepted) {
      await session.phase(
        {
          name: "open-pr",
          kind: "code",
          owner: "git",
          description:
            "Push the branch and open a draft PR, now that the review converged and the suite is green.",
        },
        async (ph) => {
          // This repo's PR shape: `Closes #N`, then `## Summary`, then a `## Test plan`
          // checklist. Written for the person who has to test the change by hand, so
          // the builder's own words carry it and the machinery is a footnote.
          const latest = <K extends "prSummary" | "testPlan">(
            field: K,
          ): BuildOutput[K] | undefined =>
            builds
              .toReversed()
              .find((b) => (Array.isArray(b[field]) ? b[field].length > 0 : b[field] !== ""))?.[
              field
            ];
          const testPlan = latest("testPlan") ?? [];
          const body = [
            ...(issue ? [`Closes #${issue.number}`, ""] : []),
            "## Summary",
            "",
            latest("prSummary") || `- ${build.summary}`,
            "",
            "## Test plan",
            "",
            testPlan.length > 0
              ? testPlan.map((t) => `- [ ] ${t}`).join("\n")
              : "- [ ] _The builder proposed no test plan — verify by hand before merging._",
            "",
            "---",
            "",
            // No `Spec:` line — there is no spec. The plan is in the trace instead, and
            // the acceptance criteria are repeated here so the PR stands on its own once
            // the run directory is gone.
            "<details><summary>Acceptance criteria this was built against</summary>",
            "",
            planned.acceptanceCriteria.map((c, i) => `${i + 1}. ${c}`).join("\n"),
            "",
            "</details>",
            "",
            `Reviewer: ${review!.summary}`,
            `sdlc run \`${session.adwId}\` · trace \`${session.dir}\` · plan \`${planPath}\``,
          ].join("\n");
          session.tracer.artifact(PR_BODY, body);
          // `ws.branch`, not the name we asked for: the workspace is the authority on
          // what was actually checked out. openPr saves this request as `pr.json` first,
          // so a refused `gh` can be replayed: `bun run --cwd .sandcastle open-pr -- <adwId>`.
          const result = openPr(
            session.dir,
            { branch: ws.branch, base, title: buildMessage.split("\n")[0]!, cwd: ws.path },
            ph.log, // the push and the `gh` call, each announced before it runs
          );
          if (result.error) {
            ph.log({ pr: "not created", retry: `open-pr ${session.adwId}` });
            throw new Error(result.error);
          }
          ph.log({ pr: "created", url: result.url });
        },
      );
    }

    session.finish(
      accepted,
      !review.approved
        ? `the reviewers never all approved after ${defaults.maxFixRounds} revise round(s)` +
            (reJudged ? `, nor did ${JUDGE.agent} once the docs had landed` : "")
        : "the deterministic checks never went green",
    );
  } catch (error) {
    if (session.isStop(error)) {
      // `--until` reached its phase. Not a failure: the phase it names is recorded a
      // success and the trace is closed here exactly as a finished run's is. Acceptance is
      // the SAME question the real path asks — `review.approved && quality.passed` — asked
      // of whatever the run got as far as, so `--until open-pr` on a green run closes
      // accepted and `--until plan` closes not accepted, having no verdict to accept with.
      session.finish(
        Boolean(review?.approved) && Boolean(quality?.passed),
        `stopped at --until ${error.phase}`,
      );
    } else {
      // EVERY failed phase, not the last one pushed. The review phase fans out (three
      // reviewers at once), so "the last phase pushed" is no longer necessarily the one
      // that threw — two lenses can fail in the same round, and reporting one of them
      // sends the reader hunting for a failure the banner never named. session.phase
      // already recorded each phase's name and truncated error before re-throwing, so the
      // list is right here for the reading. This closes the trace and prints NOT ACCEPTED
      // instead of letting the throw escape session.finish.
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
