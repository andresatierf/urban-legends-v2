import type { TestConvex } from "convex-test";
import { Webhook } from "standardwebhooks";
import { afterEach, beforeEach, describe, expect, type MockInstance, test, vi } from "vitest";

import { testConvex } from "../testing/client";
import { api } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { PRESETS } from "./presets";
import type schema from "./schema";

// Vite provides `import.meta.glob`; typing it here keeps the Convex tsconfig
// untouched.
declare global {
  interface ImportMeta {
    glob: (pattern: string) => Record<string, () => Promise<unknown>>;
  }
}

// convex-test's default module glob is relative to its own dist directory, which
// does not resolve under Bun's package store, so hand it this directory instead.
const modules = import.meta.glob("./**/*.*s");

const TEST_SECRET = `whsec_${btoa("urban-legends-test-signing-secret")}`;
const OTHER_SECRET = `whsec_${btoa("some-other-signing-secret")}`;

let warn: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.stubEnv("CLERK_WEBHOOK_SIGNING_SECRET", TEST_SECRET);
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

// Signs `body` the way Clerk's Svix delivery does. The timestamp is now, since
// verification rejects one more than five minutes off.
function signedHeaders(body: string, secret = TEST_SECRET) {
  const id = `msg_${crypto.randomUUID()}`;
  const at = new Date();
  return {
    "svix-id": id,
    "svix-timestamp": String(Math.floor(at.getTime() / 1000)),
    "svix-signature": new Webhook(secret).sign(id, at, body),
  };
}

function post(t: TestConvex<typeof schema>, body: string, headers: Record<string, string>) {
  return t.fetch("/clerk-webhook", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body,
  });
}

function sendEvent(t: TestConvex<typeof schema>, type: string, data: object) {
  const body = JSON.stringify({ type, object: "event", data });
  return post(t, body, signedHeaders(body));
}

function userJson(overrides: object = {}) {
  return {
    id: "user_a",
    object: "user",
    first_name: "Ana",
    last_name: "Silva",
    image_url: "https://img.example/a.png",
    primary_email_address_id: "idn_primary",
    email_addresses: [
      { id: "idn_other", object: "email_address", email_address: "other@x.com" },
      { id: "idn_primary", object: "email_address", email_address: "a@x.com" },
    ],
    updated_at: 1_700_000_000_000,
    ...overrides,
  };
}

function allUsers(t: TestConvex<typeof schema>) {
  return t.run((ctx) => ctx.db.query("users").collect());
}

async function rowsFor(t: TestConvex<typeof schema>, clerkUserId: string) {
  return t.run((ctx) =>
    ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
      .collect(),
  );
}

function allRoles(t: TestConvex<typeof schema>) {
  return t.run(async (ctx) => ({
    system: await ctx.db.query("systemRoles").collect(),
    competition: await ctx.db.query("competitionRoles").collect(),
  }));
}

function withoutSystemFields<T extends { _id: unknown; _creationTime: unknown }>(doc: T) {
  const { _id, _creationTime, ...rest } = doc;
  return rest;
}

async function seedLive(t: TestConvex<typeof schema>, clerkUserId = "user_a") {
  return t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId,
      email: "live@x.com",
      firstName: "Live",
      lastName: "User",
      imageUrl: "https://img.example/live.png",
      timezone: "Europe/Lisbon",
      locale: "pt",
      clerkUpdatedAt: 1000,
      updatedAt: 1000,
    }),
  );
}

function seedCompetition(
  t: TestConvex<typeof schema>,
  status: Doc<"competitions">["status"],
  createdBy: Id<"users">,
) {
  return t.run((ctx) =>
    ctx.db.insert("competitions", {
      name: `Urban Legends (${status})`,
      description: "The annual run.",
      status,
      startsAt: 1_700_000_000_000,
      endsAt: 1_700_600_000_000,
      registrationOpensAt: 1_699_000_000_000,
      registrationClosesAt: 1_699_900_000_000,
      config: PRESETS["2026"].config,
      configVersion: 1,
      createdBy,
      updatedAt: 1_700_000_000_000,
    }),
  );
}

describe("verification", () => {
  test("a signature made with another secret is rejected and writes nothing", async () => {
    const t = testConvex(modules);
    const body = JSON.stringify({ type: "user.created", object: "event", data: userJson() });

    const response = await post(t, body, signedHeaders(body, OTHER_SECRET));

    expect(response.status).toBe(400);
    expect(await allUsers(t)).toEqual([]);
  });

  test("a request without the svix headers is rejected", async () => {
    const t = testConvex(modules);
    const body = JSON.stringify({ type: "user.created", object: "event", data: userJson() });

    const response = await post(t, body, {});

    expect(response.status).toBe(400);
    expect(await allUsers(t)).toEqual([]);
  });

  test("a body altered after signing is rejected", async () => {
    const t = testConvex(modules);
    const signed = JSON.stringify({ type: "user.created", object: "event", data: userJson() });
    const altered = JSON.stringify({
      type: "user.created",
      object: "event",
      data: userJson({ id: "user_forged" }),
    });

    const response = await post(t, altered, signedHeaders(signed));

    expect(response.status).toBe(400);
    expect(await allUsers(t)).toEqual([]);
  });
});

describe("ignored events", () => {
  test("an unhandled event type is acknowledged, warned about and writes nothing", async () => {
    const t = testConvex(modules);

    const response = await sendEvent(t, "session.created", { id: "sess_1", user_id: "user_a" });

    expect(response.status).toBe(200);
    expect(await allUsers(t)).toEqual([]);
    expect(warn).toHaveBeenCalled();
  });

  test.each(["user.created", "user.deleted"])(
    "a %s without data.id is acknowledged, warned about and writes nothing",
    async (type) => {
      const t = testConvex(modules);
      const { id: _, ...withoutId } = userJson();

      const response = await sendEvent(
        t,
        type,
        type === "user.deleted" ? { object: "user", deleted: true } : withoutId,
      );

      expect(response.status).toBe(200);
      expect(await allUsers(t)).toEqual([]);
      expect(warn).toHaveBeenCalled();
    },
  );
});

describe("user.created and user.updated", () => {
  test("map Clerk's payload onto the same row", async () => {
    const t = testConvex(modules);

    const created = await sendEvent(t, "user.created", userJson());
    expect(created.status).toBe(200);
    const rows = await rowsFor(t, "user_a");
    expect(rows).toHaveLength(1);
    expect(withoutSystemFields(rows[0]!)).toEqual({
      clerkUserId: "user_a",
      email: "a@x.com",
      firstName: "Ana",
      lastName: "Silva",
      imageUrl: "https://img.example/a.png",
      clerkUpdatedAt: 1_700_000_000_000,
      updatedAt: expect.any(Number),
    });

    const updated = await sendEvent(
      t,
      "user.updated",
      userJson({
        first_name: null,
        last_name: null,
        image_url: "https://img.example/new.png",
        primary_email_address_id: "idn_other",
        updated_at: 1_700_000_100_000,
      }),
    );
    expect(updated.status).toBe(200);
    const after = await rowsFor(t, "user_a");
    expect(after).toHaveLength(1);
    expect(after[0]!._id).toBe(rows[0]!._id);
    expect(withoutSystemFields(after[0]!)).toEqual({
      clerkUserId: "user_a",
      email: "other@x.com",
      imageUrl: "https://img.example/new.png",
      clerkUpdatedAt: 1_700_000_100_000,
      updatedAt: expect.any(Number),
    });
  });
});

describe("user.deleted", () => {
  test("soft-deletes a live row and touches nothing else on it", async () => {
    const t = testConvex(modules);
    await seedLive(t);
    const [before] = await rowsFor(t, "user_a");

    const response = await sendEvent(t, "user.deleted", {
      id: "user_a",
      object: "user",
      deleted: true,
    });

    expect(response.status).toBe(200);
    const [after] = await rowsFor(t, "user_a");
    expect(after!.deletedAt).toEqual(expect.any(Number));
    expect(after).toEqual({
      ...before,
      deletedAt: after!.deletedAt,
      updatedAt: after!.deletedAt,
    });
    expect(after!.deletedBy).toBeUndefined();
  });

  test("a resent deletion is acknowledged, warned about and changes nothing", async () => {
    const t = testConvex(modules);
    const userId = await seedLive(t);
    const createdBy = await seedLive(t, "user_other");
    await t.run((ctx) =>
      ctx.db.insert("systemRoles", { userId, role: "admin", createdBy, updatedAt: 1000 }),
    );
    const deleted = { id: "user_a", object: "user", deleted: true };

    await sendEvent(t, "user.deleted", deleted);
    const rowsBefore = await rowsFor(t, "user_a");
    const rolesBefore = await allRoles(t);
    warn.mockClear();

    const response = await sendEvent(t, "user.deleted", deleted);

    expect(response.status).toBe(200);
    expect(warn).toHaveBeenCalled();
    expect(await rowsFor(t, "user_a")).toEqual(rowsBefore);
    expect(await allRoles(t)).toEqual(rolesBefore);
  });

  test("an unknown Clerk id leaves a bare tombstone that later upserts cannot revive", async () => {
    const t = testConvex(modules);

    const response = await sendEvent(t, "user.deleted", {
      id: "user_ghost",
      object: "user",
      deleted: true,
    });

    expect(response.status).toBe(200);
    const rows = await allUsers(t);
    expect(rows).toHaveLength(1);
    const at = rows[0]!.deletedAt;
    expect(at).toEqual(expect.any(Number));
    expect(withoutSystemFields(rows[0]!)).toEqual({
      clerkUserId: "user_ghost",
      clerkUpdatedAt: 0,
      deletedAt: at,
      updatedAt: at,
    });

    const created = await sendEvent(
      t,
      "user.created",
      userJson({ id: "user_ghost", updated_at: 1_700_000_900_000 }),
    );
    expect(created.status).toBe(200);
    expect(await allUsers(t)).toEqual(rows);

    const session = await t
      .withIdentity({ subject: "user_ghost", email: "ghost@x.com" })
      .mutation(api.users.ensureCurrent, {});
    expect(session).toBe("deleted");
    expect(await allUsers(t)).toEqual(rows);
  });
});

// The webhook's own line and the line of the mutation it runs (functions.ts).
describe("wide events", () => {
  const printed = (log: MockInstance<typeof console.log>) =>
    log.mock.calls.map(([line]) => JSON.parse(line as string));

  test("a synced User is two events of one request, both triggered over http, without their profile", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});

    await sendEvent(testConvex(modules), "user.created", userJson());

    const events = printed(log);
    expect(events).toEqual([
      expect.objectContaining({
        function: "users:upsertFromClerk",
        function_type: "mutation",
        trigger: "http",
        outcome: "success",
      }),
      expect.objectContaining({
        function: "POST /clerk-webhook",
        function_type: "action",
        trigger: "http",
        outcome: "success",
        http_status: 200,
        webhook_type: "user.created",
        duration_ms: expect.any(Number),
      }),
    ]);
    expect(events[0].request_id).toBe(events[1].request_id);
    expect(JSON.stringify(events)).not.toMatch(/Ana|Silva|x\.com/);
  });

  test("an unverified request is recorded with its status", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});

    await post(testConvex(modules), "{}", {});

    expect(printed(log)).toEqual([
      expect.objectContaining({ function: "POST /clerk-webhook", http_status: 400 }),
    ]);
  });
});

describe("deletion cascade", () => {
  test("revokes every live role of the deleted User, whatever the Competition's status", async () => {
    const t = testConvex(modules);
    const userId = await seedLive(t);
    const otherId = await seedLive(t, "user_other");
    const competitions = await Promise.all(
      (["draft", "registration", "active", "ended"] as const).map((status) =>
        seedCompetition(t, status, otherId),
      ),
    );
    const roleIds = await t.run(async (ctx) => ({
      system: [
        await ctx.db.insert("systemRoles", {
          userId,
          role: "admin",
          createdBy: otherId,
          updatedAt: 1000,
        }),
        await ctx.db.insert("systemRoles", {
          userId,
          role: "organizer",
          createdBy: otherId,
          updatedAt: 1000,
        }),
      ],
      // In the draft Competition the deleted User is the only competition_manager.
      competition: await Promise.all(
        competitions.map((competitionId, index) =>
          ctx.db.insert("competitionRoles", {
            userId,
            competitionId,
            role: index === 0 ? "competition_manager" : "reviewer",
            createdBy: otherId,
            updatedAt: 1000,
          }),
        ),
      ),
    }));

    await sendEvent(t, "user.deleted", { id: "user_a", object: "user", deleted: true });

    const [user] = await rowsFor(t, "user_a");
    const at = user!.deletedAt;
    expect(at).toEqual(expect.any(Number));
    const roles = await t.run(async (ctx) => [
      ...(await Promise.all(roleIds.system.map((id) => ctx.db.get(id)))),
      ...(await Promise.all(roleIds.competition.map((id) => ctx.db.get(id)))),
    ]);
    expect(roles).toHaveLength(6);
    for (const role of roles) {
      expect(role).toMatchObject({ revokedAt: at, updatedAt: at });
      expect(role!.revokedBy).toBeUndefined();
    }
  });

  test("leaves already-revoked rows and other Users' roles alone", async () => {
    const t = testConvex(modules);
    const userId = await seedLive(t);
    const otherId = await seedLive(t, "user_other");
    const competitionId = await seedCompetition(t, "active", otherId);
    await t.run(async (ctx) => {
      await ctx.db.insert("systemRoles", {
        userId,
        role: "organizer",
        revokedAt: 500,
        revokedBy: otherId,
        createdBy: otherId,
        updatedAt: 500,
      });
      await ctx.db.insert("competitionRoles", {
        userId,
        competitionId,
        role: "reviewer",
        revokedAt: 600,
        revokedBy: otherId,
        createdBy: otherId,
        updatedAt: 600,
      });
      await ctx.db.insert("systemRoles", {
        userId: otherId,
        role: "admin",
        createdBy: otherId,
        updatedAt: 1000,
      });
      await ctx.db.insert("competitionRoles", {
        userId: otherId,
        competitionId,
        role: "competition_manager",
        createdBy: otherId,
        updatedAt: 1000,
      });
    });
    const before = await allRoles(t);

    await sendEvent(t, "user.deleted", { id: "user_a", object: "user", deleted: true });

    // Both revoked rows keep their revokedAt/revokedBy/updatedAt, and both of
    // user_other's rows stay live.
    expect(await allRoles(t)).toEqual(before);
  });
});
