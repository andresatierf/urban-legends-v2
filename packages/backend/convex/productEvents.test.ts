import type { Configuration } from "@urban-legends/domain";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { connectPosthog, sentEvents } from "../testing/posthog";
import { api, internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { PRESETS } from "./presets";

declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

// What recording, fulfilling and reviewing Entries and MissionClaims sends to PostHog: one product
// event per transition, whichever call makes it, and the business fields on the call's wide event.

const modules = import.meta.glob("./**/*.*s");

const HOUR = 60 * 60 * 1000;
// Friday 2023-11-17, 12:00 UTC.
const NOW = Date.UTC(2023, 10, 17, 12);

const fetchStub = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  vi.spyOn(console, "log").mockImplementation(() => {});
  fetchStub.mockImplementation(async () => Response.json({ results: {} }));
  vi.stubGlobal("fetch", fetchStub);
});

afterEach(() => {
  fetchStub.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

// A regular Entry is worth 2 points, or 20 once two members make it group.
const MANUAL: Configuration = { ...PRESETS["2026"].config, caps: [] };
const AUTO: Configuration = { ...MANUAL, review: { entries: "auto", missionClaims: "auto" } };

/**
 * An `active` Competition with the Team of Ana (its Captain), Bia and Caio, and one open Mission worth
 * 50 points. Rex reviews and Mia manages.
 */
async function seedWorld(config = MANUAL) {
  const t = testConvex(modules);
  connectPosthog(t);
  const world = await t.run(async (ctx) => {
    const user = (name: string) =>
      ctx.db.insert("users", {
        clerkUserId: `user_${name}`,
        clerkUpdatedAt: 1000,
        updatedAt: 1000,
      });
    const [ana, bia, caio, rex, mia] = [
      await user("ana"),
      await user("bia"),
      await user("caio"),
      await user("rex"),
      await user("mia"),
    ];
    const audit = { createdBy: mia, updatedAt: 1000 };
    const competitionId = await ctx.db.insert("competitions", {
      name: "Urban Legends",
      description: "The annual run.",
      status: "active",
      startsAt: NOW - 100 * HOUR,
      endsAt: NOW + 1000 * HOUR,
      registrationOpensAt: 1000,
      registrationClosesAt: 2000,
      config,
      configVersion: 1,
      ...audit,
    });
    const role = (userId: Id<"users">, role: Doc<"competitionRoles">["role"]) =>
      ctx.db.insert("competitionRoles", { userId, competitionId, role, ...audit });
    await role(rex, "reviewer");
    await role(mia, "competition_manager");
    const teamId = await ctx.db.insert("teams", {
      competitionId,
      name: "Night Owls",
      joinPolicy: "open",
      ...audit,
    });
    for (const userId of [ana, bia, caio]) {
      await ctx.db.insert("teamMembers", {
        teamId,
        userId,
        competitionId,
        role: userId === ana ? "captain" : "member",
        joinedAt: 1000,
        ...audit,
      });
    }
    const missionId = await ctx.db.insert("missions", {
      competitionId,
      title: "Climb the tower",
      description: "All the way up.",
      startsAt: NOW - 100 * HOUR,
      endsAt: NOW + 1000 * HOUR,
      points: 50,
      maxCompletionsPerTeam: 1,
      status: "open",
      ...audit,
    });
    return { competitionId, teamId, missionId, ana, bia, caio };
  });
  return { t, ...world };
}

type Player = "ana" | "bia" | "caio";
const as = (t: TestBackend, name: Player | "rex" | "mia") =>
  t.withIdentity({ subject: `user_${name}` });
const later = (ms: number) => vi.setSystemTime(Date.now() + ms);

async function upload(t: TestBackend, name: Player, count = 1) {
  const storageIds: Id<"_storage">[] = [];
  for (let i = 0; i < count; i++) {
    const storageId = await t.run((ctx) =>
      ctx.storage.store(new Blob([new Uint8Array(16)], { type: "image/jpeg" })),
    );
    await as(t, name).action(api.evidence.registerUpload, { storageId });
    storageIds.push(storageId);
  }
  return storageIds;
}

type World = Awaited<ReturnType<typeof seedWorld>>;

async function record(
  { t, competitionId }: World,
  name: Player,
  roster: Id<"users">[] = [],
  evidence = 1,
) {
  return as(t, name).mutation(api.entries.create, {
    competitionId,
    tier: "regular",
    occurredAt: NOW - HOUR,
    description: "Secret description",
    roster,
    storageIds: await upload(t, name, evidence),
  });
}

async function fulfil({ t }: World, name: Player, entryId: Id<"entries">, evidence = 1) {
  await as(t, name).mutation(api.entries.fulfil, {
    entryId,
    storageIds: await upload(t, name, evidence),
  });
}

const approve = ({ t }: World, entryId: Id<"entries">, from: "pending" | "rejected" = "pending") =>
  as(t, "rex").mutation(api.entries.approve, { entryId, from });
const reject = ({ t }: World, entryId: Id<"entries">, from: "pending" | "approved" = "pending") =>
  as(t, "rex").mutation(api.entries.reject, { entryId, from, reason: "Secret reason" });

async function claim({ t, missionId }: World, linkedEntryIds: Id<"entries">[] = [], evidence = 0) {
  return as(t, "ana").mutation(api.missionClaims.create, {
    missionId,
    note: "Secret note",
    linkedEntryIds,
    storageIds: await upload(t, "ana", evidence),
  });
}

/** Everything sent, once the scheduled sends have run. Runs the clock on, so call it last. */
async function sent({ t }: World) {
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  const events = await sentEvents(fetchStub.mock.calls);
  // Ids, enums and numbers only: nothing a User typed.
  expect(JSON.stringify(events)).not.toContain("Secret");
  return events;
}

type Sent = Awaited<ReturnType<typeof sent>>;

// The properties the call gives every product event.
const SHARED = [
  "competition_id",
  "environment",
  "platform",
  "release",
  "request_id",
  "sample_rate",
];

/** This file's product events as `[name, own properties]`, by instant and then by name. */
function transitions(events: Sent) {
  return events
    .filter(({ event }) => /^(entry|participation|mission_claim)_/.test(event))
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp) || a.event.localeCompare(b.event))
    .map(({ event, properties }) => [
      event,
      Object.fromEntries(
        Object.entries(properties).filter(([key]) => !SHARED.includes(key) && !key.startsWith("$")),
      ),
    ]);
}

/** The wide events of one function, in order. */
const wide = (events: Sent, name: string) =>
  events
    .filter(
      ({ event, properties }) => event === "function_called" && properties["function"] === name,
    )
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .map(({ properties }) => properties);

describe("recording and fulfilling an Entry", () => {
  test("a solo Entry is created and reviewable at once, in its call's own batch", async () => {
    const world = await seedWorld();
    const { competitionId, teamId, t } = world;
    const storageIds = await upload(t, "ana", 2);

    const entryId = await as(t, "ana").mutation(api.entries.create, {
      competitionId,
      tier: "regular",
      occurredAt: NOW - HOUR,
      roster: [],
      storageIds,
      _client: { session_id: "session_1", platform: "ios", release: "0123456789ab" },
    });

    const events = await sent(world);
    expect(transitions(events)).toEqual([
      ["entry_became_reviewable", { entry_id: entryId, since_entry_ms: 0 }],
      [
        "entry_created",
        {
          entry_id: entryId,
          team_id: teamId,
          tier: "regular",
          roster_size: 1,
          evidence_count: 2,
        },
      ],
    ]);
    const [call] = wide(events, "entries:create");
    for (const event of events.filter((e) => e.event.startsWith("entry_"))) {
      expect(event).toMatchObject({
        distinct_id: "user_ana",
        session_id: "session_1",
        properties: {
          competition_id: competitionId,
          environment: "dev",
          platform: "ios",
          release: "local",
          request_id: call!["request_id"],
          sample_rate: 1,
        },
      });
    }
  });

  test("a shared Entry becomes reviewable with its last Fulfilment", async () => {
    const world = await seedWorld();
    const entryId = await record(world, "ana", [world.bia, world.caio]);
    later(HOUR);
    await fulfil(world, "bia", entryId, 3);
    // Replaced Evidence is no second Fulfilment.
    later(HOUR);
    await fulfil(world, "bia", entryId);
    later(HOUR);
    await fulfil(world, "caio", entryId);

    const events = await sent(world);
    expect(transitions(events)).toEqual([
      ["entry_created", expect.objectContaining({ roster_size: 3 })],
      ["participation_fulfilled", { entry_id: entryId, evidence_count: 3, since_entry_ms: HOUR }],
      ["entry_became_reviewable", { entry_id: entryId, since_entry_ms: 3 * HOUR }],
      [
        "participation_fulfilled",
        { entry_id: entryId, evidence_count: 1, since_entry_ms: 3 * HOUR },
      ],
    ]);
    // The worked example for an Entry.
    const calls = wide(events, "entries:fulfil");
    expect(calls[2]).toMatchObject({
      entry_id: entryId,
      participation_id: expect.any(String),
      team_id: world.teamId,
      evidence_count: 1,
      since_entry_ms: 3 * HOUR,
      from: "incomplete",
      to: "pending",
    });
    expect(calls[0]).not.toHaveProperty("to");
  });

  test("an Entry that waits on a new member becomes reviewable again when they leave it", async () => {
    const world = await seedWorld();
    const { t, bia } = world;
    const entryId = await record(world, "ana");
    later(HOUR);
    await as(t, "ana").mutation(api.entries.addMembers, { entryId, userIds: [bia] });
    later(HOUR);
    await as(t, "bia").mutation(api.entries.withdraw, { entryId });
    // An edit is no transition, and does not restart the wait.
    later(HOUR);
    await as(t, "ana").mutation(api.entries.update, { entryId, description: "Secret" });
    later(HOUR);
    await approve(world, entryId);

    const events = await sent(world);
    expect(transitions(events).slice(2)).toEqual([
      ["entry_became_reviewable", { entry_id: entryId, since_entry_ms: 2 * HOUR }],
      [
        "entry_approved",
        { entry_id: entryId, review_mode: "manual", from: "pending", wait_ms: 2 * HOUR },
      ],
    ]);
    expect(wide(events, "entries:addMembers")).toEqual([
      expect.objectContaining({
        entry_id: entryId,
        roster_size: 2,
        from: "pending",
        to: "incomplete",
      }),
    ]);
  });
});

describe("reviewing an Entry", () => {
  test("each review sends where it found the Entry and for how long it had been there", async () => {
    const world = await seedWorld();
    const entryId = await record(world, "ana");
    later(HOUR);
    await reject(world, entryId);
    later(2 * HOUR);
    await approve(world, entryId, "rejected");
    later(3 * HOUR);
    await reject(world, entryId, "approved");

    const reviewed = { entry_id: entryId, review_mode: "manual" };
    expect(transitions(await sent(world)).slice(2)).toEqual([
      ["entry_rejected", { ...reviewed, from: "pending", wait_ms: HOUR }],
      ["entry_approved", { ...reviewed, from: "rejected", wait_ms: 2 * HOUR }],
      ["entry_rejected", { ...reviewed, from: "approved", wait_ms: 3 * HOUR }],
    ]);
  });

  // The worked examples for a review and the Ledger.
  test("its wide event carries the state change, the rules and what the Ledger got", async () => {
    const world = await seedWorld();
    const entryId = await record(world, "ana", [world.bia]);
    await fulfil(world, "bia", entryId);
    later(HOUR);
    await approve(world, entryId);
    later(HOUR);
    await reject(world, entryId, "approved");

    const events = await sent(world);
    expect(wide(events, "entries:approve")).toEqual([
      expect.objectContaining({
        entry_id: entryId,
        team_id: world.teamId,
        from: "pending",
        to: "approved",
        review_mode: "manual",
        wait_ms: HOUR,
        group_qualified: true,
        ledger_rows_written: 2,
        net_points: 20,
      }),
    ]);
    expect(wide(events, "entries:reject")).toEqual([
      expect.objectContaining({
        entry_id: entryId,
        from: "approved",
        to: "rejected",
        review_mode: "manual",
        wait_ms: HOUR,
        ledger_rows_written: 2,
        net_points: -20,
      }),
    ]);
  });

  test("auto review approves in the call that completes the Entry", async () => {
    const world = await seedWorld(AUTO);
    const entryId = await record(world, "ana");

    const events = await sent(world);
    expect(transitions(events)).toEqual([
      ["entry_approved", { entry_id: entryId, review_mode: "auto", from: "pending", wait_ms: 0 }],
      ["entry_became_reviewable", { entry_id: entryId, since_entry_ms: 0 }],
      ["entry_created", expect.objectContaining({ entry_id: entryId })],
    ]);
    expect(wide(events, "entries:create")).toEqual([
      expect.objectContaining({
        entry_id: entryId,
        from: "incomplete",
        to: "approved",
        review_mode: "auto",
        group_qualified: false,
        ledger_rows_written: 1,
        net_points: 2,
      }),
    ]);
  });

  test("a refused review sends nothing", async () => {
    const world = await seedWorld();
    const entryId = await record(world, "ana");
    await approve(world, entryId);
    await expect(approve(world, entryId)).rejects.toThrow();

    const names = transitions(await sent(world)).map(([name]) => name);
    expect(names.filter((name) => name === "entry_approved")).toHaveLength(1);
  });
});

describe("an Entry taken back", () => {
  test("by its creator", async () => {
    const world = await seedWorld();
    const entryId = await record(world, "ana");
    later(HOUR);
    await as(world.t, "ana").mutation(api.entries.remove, { entryId });

    const events = await sent(world);
    expect(transitions(events).slice(2)).toEqual([["entry_withdrawn", { entry_id: entryId }]]);
    expect(wide(events, "entries:remove")).toEqual([
      expect.objectContaining({ entry_id: entryId, from: "pending", to: "deleted" }),
    ]);
  });

  test("when a member leaves: theirs are withdrawn, and those that waited on them move on", async () => {
    const world = await seedWorld(AUTO);
    const { t, teamId, bia, caio } = world;
    const waiting = [await record(world, "ana", [bia]), await record(world, "ana", [bia])];
    const theirs = await record(world, "bia", [caio]);
    later(HOUR);
    await as(t, "bia").mutation(api.teams.leave, { teamId });

    const events = await sent(world);
    const moved = transitions(events).slice(3);
    expect(moved).toHaveLength(5);
    expect(moved).toEqual(
      expect.arrayContaining([
        ["entry_withdrawn", { entry_id: theirs }],
        ...waiting.flatMap((entry_id) => [
          ["entry_became_reviewable", { entry_id, since_entry_ms: HOUR }],
          ["entry_approved", { entry_id, review_mode: "auto", from: "pending", wait_ms: 0 }],
        ]),
      ]),
    );
    // One call, three Entries: it lists them and totals the Ledger, and leaves each one's own fields out.
    const [call] = wide(events, "teams:leave");
    expect(call).toMatchObject({ ledger_rows_written: 2, net_points: 4 });
    expect([...(call!["entry_ids"] as string[])].sort()).toEqual([...waiting, theirs].sort());
    for (const field of ["entry_id", "from", "to", "review_mode", "group_qualified"]) {
      expect(call).not.toHaveProperty(field);
    }
  });

  test("when the last member's User is deleted, with their pending claim, as nobody's act", async () => {
    const world = await seedWorld();
    const { t, bia, caio, competitionId } = world;
    const entryId = await record(world, "ana");
    const claimId = await claim(world);
    await t.run(async (ctx) => {
      for (const member of await ctx.db.query("teamMembers").collect()) {
        if ([bia, caio].includes(member.userId)) await ctx.db.patch(member._id, { leftAt: NOW });
      }
    });
    later(HOUR);
    await t.mutation(internal.users.deleteFromClerk, { clerkUserId: "user_ana" });

    const events = await sent(world);
    expect(transitions(events).slice(3)).toEqual(
      expect.arrayContaining([
        ["entry_withdrawn", { entry_id: entryId }],
        ["mission_claim_withdrawn", { mission_claim_id: claimId }],
      ]),
    );
    const withdrawn = events.find(({ event }) => event === "entry_withdrawn")!;
    expect(withdrawn.properties).toMatchObject({
      competition_id: competitionId,
      platform: "backend",
    });
    expect(withdrawn.distinct_id).toBe(withdrawn.properties["request_id"]);
    expect(wide(events, "users:deleteFromClerk")).toEqual([
      expect.objectContaining({ entry_ids: [entryId], mission_claim_ids: [claimId] }),
    ]);
  });
});

describe("the Caps", () => {
  const capped = { ...MANUAL, caps: [{ scope: "user", window: "day", max: 2, counts: "all" }] };

  test("a call carries how full the Cap was when it passed and when it was breached", async () => {
    const world = await seedWorld(capped as Configuration);
    await record(world, "ana");
    later(1);
    await record(world, "ana");
    later(1);
    await expect(record(world, "ana")).rejects.toThrow();
    const lines = vi
      .mocked(console.log)
      .mock.calls.map(([line]) => JSON.parse(line as string))
      .filter((line) => line.function === "entries:create");

    const cap = {
      cap_key: "user_day_all",
      cap_max: 2,
      // Midnight in Lisbon, which is on UTC in November.
      window_start: Date.UTC(2023, 10, 17),
      group_qualified: false,
    };
    expect(lines).toEqual([
      expect.objectContaining({ ...cap, cap_outcome: "passed", cap_count: 0 }),
      expect.objectContaining({ ...cap, cap_outcome: "passed", cap_count: 1 }),
      expect.objectContaining({
        ...cap,
        outcome: "refused",
        refusal_code: "capReached",
        cap_outcome: "breached",
        cap_count: 2,
      }),
    ]);
  });

  test("a Competition without Caps says nothing of them", async () => {
    const world = await seedWorld();
    await record(world, "ana");

    expect(wide(await sent(world), "entries:create")[0]).not.toHaveProperty("cap_outcome");
  });
});

describe("MissionClaims", () => {
  test("a Team's claim is created, reviewed and re-reviewed", async () => {
    const world = await seedWorld();
    const { t, missionId } = world;
    const entryId = await record(world, "ana");
    later(HOUR);
    const claimId = await claim(world, [entryId], 2);
    const review = as(t, "rex");
    // An edit does not restart the wait.
    later(HOUR);
    await as(t, "ana").mutation(api.missionClaims.update, { claimId, note: "Secret edit" });
    later(HOUR);
    await review.mutation(api.missionClaims.approve, { claimId, from: "pending" });
    later(3 * HOUR);
    await review.mutation(api.missionClaims.reject, {
      claimId,
      from: "approved",
      reason: "Secret reason",
    });
    later(HOUR);
    await review.mutation(api.missionClaims.approve, { claimId, from: "rejected" });

    const events = await sent(world);
    const reviewed = { mission_claim_id: claimId, review_mode: "manual" };
    expect(transitions(events).slice(2)).toEqual([
      [
        "mission_claim_created",
        {
          mission_claim_id: claimId,
          mission_id: missionId,
          linked_entry_count: 1,
          evidence_count: 2,
        },
      ],
      ["mission_claim_approved", { ...reviewed, from: "pending", wait_ms: 2 * HOUR }],
      ["mission_claim_rejected", { ...reviewed, from: "approved", wait_ms: 3 * HOUR }],
      ["mission_claim_approved", { ...reviewed, from: "rejected", wait_ms: HOUR }],
    ]);
    expect(wide(events, "missionClaims:create")).toEqual([
      expect.objectContaining({
        mission_claim_id: claimId,
        mission_id: missionId,
        team_id: world.teamId,
        to: "pending",
      }),
    ]);
    expect(wide(events, "missionClaims:reject")).toEqual([
      expect.objectContaining({
        mission_claim_id: claimId,
        mission_id: missionId,
        team_id: world.teamId,
        from: "approved",
        to: "rejected",
        review_mode: "manual",
        ledger_rows_written: 1,
        net_points: -50,
      }),
    ]);
  });

  test("auto review approves a claim as it is created", async () => {
    const world = await seedWorld(AUTO);
    const claimId = await claim(world);

    const events = await sent(world);
    expect(transitions(events)).toEqual([
      [
        "mission_claim_approved",
        { mission_claim_id: claimId, review_mode: "auto", from: "pending", wait_ms: 0 },
      ],
      ["mission_claim_created", expect.objectContaining({ mission_claim_id: claimId })],
    ]);
    expect(wide(events, "missionClaims:create")).toEqual([
      expect.objectContaining({ to: "approved", review_mode: "auto", net_points: 50 }),
    ]);
  });

  test("a recorded claim is one transition, not an approval too", async () => {
    const world = await seedWorld();
    const { t, missionId, teamId } = world;
    const claimId = await as(t, "rex").mutation(api.missionClaims.record, {
      missionId,
      teamId,
      note: "Secret note",
      linkedEntryIds: [],
    });

    const events = await sent(world);
    expect(transitions(events)).toEqual([
      [
        "mission_claim_recorded",
        {
          mission_claim_id: claimId,
          mission_id: missionId,
          linked_entry_count: 0,
          evidence_count: 0,
        },
      ],
    ]);
    const [call] = wide(events, "missionClaims:record");
    expect(call).toMatchObject({ team_id: teamId, to: "approved", net_points: 50 });
    expect(call).not.toHaveProperty("from");
  });

  test("a claim is withdrawn by its Team", async () => {
    const world = await seedWorld();
    const claimId = await claim(world);
    later(HOUR);
    await as(world.t, "ana").mutation(api.missionClaims.withdraw, { claimId });

    const events = await sent(world);
    expect(transitions(events).slice(1)).toEqual([
      ["mission_claim_withdrawn", { mission_claim_id: claimId }],
    ]);
    expect(wide(events, "missionClaims:withdraw")).toEqual([
      expect.objectContaining({ mission_claim_id: claimId, from: "pending", to: "withdrawn" }),
    ]);
  });
});

test("ending the Competition moves no Entry or claim", async () => {
  const world = await seedWorld();
  await record(world, "ana", [world.bia]);
  await claim(world);
  later(HOUR);
  await as(world.t, "mia").mutation(api.competitions.end, {
    competitionId: world.competitionId,
    from: "active",
  });

  const events = await sent(world);
  expect(transitions(events).map(([name]) => name)).toEqual([
    "entry_created",
    "mission_claim_created",
  ]);
  expect(wide(events, "competitions:end")).toHaveLength(1);
});

// The worked example for an Adjustment. It has no product event (#355).
test("an Adjustment and its Reversal carry their row, Team and points, never the reason", async () => {
  const world = await seedWorld();
  const { t, teamId, bia } = world;
  const ledgerId = await as(t, "mia").mutation(api.ledger.postAdjustment, {
    teamId,
    userId: bia,
    amount: -7,
    reason: "Secret reason",
  });
  later(HOUR);
  const reversalId = await as(t, "mia").mutation(api.ledger.reverseAdjustment, {
    ledgerId,
    reason: "Secret reason",
  });

  const events = await sent(world);
  expect(transitions(events)).toEqual([]);
  const [posted] = wide(events, "ledger:postAdjustment");
  expect(posted).toMatchObject({
    competition_id: world.competitionId,
    team_id: teamId,
    ledger_id: ledgerId,
    adjustment_scope: "user",
    ledger_rows_written: 1,
    net_points: -7,
  });
  // The targeted member is another User, so they stay out.
  expect(JSON.stringify(posted)).not.toContain(bia);
  expect(wide(events, "ledger:reverseAdjustment")).toEqual([
    expect.objectContaining({
      team_id: teamId,
      ledger_id: reversalId,
      reversal_of: ledgerId,
      ledger_rows_written: 1,
      net_points: 7,
    }),
  ]);
});
