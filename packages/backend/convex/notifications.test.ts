import { displayName, notificationText } from "@urban-legends/domain";
import { ConvexError } from "convex/values";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { type TestBackend, testConvex } from "../testing/client";
import { api, internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { notify, pushNotifications } from "./notifications";
import { PRESETS } from "./presets";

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

// Every send schedules the component's coordinator 250 ms out, and a queued push
// would reach Expo over `fetch`. Timers are faked and never advanced, so neither
// runs; the stub proves no request left the test.
const fetchStub = vi.fn(() => Promise.reject(new Error("no network in tests")));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", fetchStub);
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  expect(fetchStub).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

const ROLE_GRANTED = { kind: "roleGranted", grant: { scope: "system", role: "admin" } } as const;

async function refusalCode(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ConvexError);
    return (error as ConvexError<{ code: string }>).data.code;
  }
  throw new Error("expected a refusal");
}

function seedUser(t: TestBackend, clerkUserId: string, extra: Partial<Doc<"users">> = {}) {
  return t.run((ctx) =>
    ctx.db.insert("users", { clerkUserId, clerkUpdatedAt: 1000, updatedAt: 1000, ...extra }),
  );
}

function seedCompetition(t: TestBackend, createdBy: Id<"users">) {
  return t.run((ctx) =>
    ctx.db.insert("competitions", {
      name: "Urban Legends 2026",
      description: "The annual run.",
      status: "active",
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

function recordToken(t: TestBackend, userId: Id<"users">, pushToken: string) {
  return t.run((ctx) => pushNotifications.recordToken(ctx, { userId, pushToken }));
}

function pushesFor(t: TestBackend, userId: Id<"users">) {
  return t.run((ctx) => pushNotifications.getNotificationsForUser(ctx, { userId }));
}

function tokenStatus(t: TestBackend, userId: Id<"users">) {
  return t.run((ctx) => pushNotifications.getStatusForUser(ctx, { userId }));
}

function rowsFor(t: TestBackend, userId: Id<"users">) {
  return t.run((ctx) =>
    ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect(),
  );
}

function preferenceRows(t: TestBackend) {
  return t.run((ctx) => ctx.db.query("notificationPreferences").collect());
}

describe("notify", () => {
  test("writes one row per distinct recipient and none for the actor", async () => {
    const t = testConvex(modules);
    const a = await seedUser(t, "user_a");
    const b = await seedUser(t, "user_b");
    const actor = await seedUser(t, "user_actor");

    await t.run((ctx) =>
      notify(ctx, { actorId: actor, recipients: [a, a, actor, b], event: ROLE_GRANTED }),
    );

    for (const userId of [a, b]) {
      const rows = await rowsFor(t, userId);
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ userId, event: ROLE_GRANTED });
      expect(rows[0]?.updatedAt).toEqual(expect.any(Number));
      expect(rows[0]).not.toHaveProperty("readAt");
    }
    expect(await rowsFor(t, actor)).toEqual([]);
  });

  test("skips a deleted recipient and still writes the others", async () => {
    const t = testConvex(modules);
    const live = await seedUser(t, "user_live");
    const dead = await seedUser(t, "user_dead", { deletedAt: 2000 });

    await t.run((ctx) => notify(ctx, { recipients: [dead, live], event: ROLE_GRANTED }));

    expect(await rowsFor(t, dead)).toEqual([]);
    expect(await rowsFor(t, live)).toHaveLength(1);
  });

  test("stores competitionId and actorId on every row when given", async () => {
    const t = testConvex(modules);
    const actor = await seedUser(t, "user_actor");
    const a = await seedUser(t, "user_a");
    const b = await seedUser(t, "user_b");
    const competitionId = await seedCompetition(t, actor);

    await t.run((ctx) =>
      notify(ctx, {
        competitionId,
        actorId: actor,
        recipients: [a, b],
        event: { kind: "competitionStarted" },
      }),
    );

    for (const userId of [a, b]) {
      const rows = await rowsFor(t, userId);
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ competitionId, actorId: actor });
    }
  });

  test("leaves competitionId and actorId off the row when not given", async () => {
    const t = testConvex(modules);
    const a = await seedUser(t, "user_a");

    await t.run((ctx) => notify(ctx, { recipients: [a], event: ROLE_GRANTED }));

    const [row] = await rowsFor(t, a);
    expect(row).not.toHaveProperty("competitionId");
    expect(row).not.toHaveProperty("actorId");
  });
});

describe("push queue", () => {
  test("queues one push per recipient, worded in their locale", async () => {
    const t = testConvex(modules);
    const en = await seedUser(t, "user_en", { locale: "en" });
    const pt = await seedUser(t, "user_pt", { locale: "pt" });
    const none = await seedUser(t, "user_none");
    for (const userId of [en, pt, none]) await recordToken(t, userId, `ExponentPushToken[${userId}]`);

    await t.run((ctx) => notify(ctx, { recipients: [en, pt, none], event: ROLE_GRANTED }));

    const english = { title: "Role granted", body: "You're now Admin in Urban Legends." };
    const [enPushes, ptPushes, nonePushes] = await Promise.all([en, pt, none].map((u) => pushesFor(t, u)));
    expect(enPushes).toHaveLength(1);
    expect(enPushes?.[0]).toMatchObject(english);
    expect(ptPushes).toHaveLength(1);
    expect(ptPushes?.[0]).toMatchObject({
      title: "Função atribuída",
      body: "Agora és Administrador em Urban Legends.",
    });
    expect(nonePushes).toHaveLength(1);
    expect(nonePushes?.[0]).toMatchObject(english);
  });

  test("a competition-scoped push carries the row's ids and the joined names", async () => {
    const t = testConvex(modules);
    const recipient = await seedUser(t, "user_captain");
    const subject = await seedUser(t, "user_subject", { firstName: "Rita", lastName: "Sousa" });
    const competitionId = await seedCompetition(t, recipient);
    const teamId = await t.run((ctx) =>
      ctx.db.insert("teams", {
        competitionId,
        name: "Night Owls",
        joinPolicy: "open",
        createdBy: recipient,
        updatedAt: 1000,
      }),
    );
    await recordToken(t, recipient, "ExponentPushToken[captain]");
    const event = { kind: "memberJoined", teamId, userId: subject } as const;

    await t.run((ctx) => notify(ctx, { competitionId, recipients: [recipient], event }));

    const [row] = await rowsFor(t, recipient);
    const pushes = await pushesFor(t, recipient);
    expect(pushes).toHaveLength(1);
    expect(pushes[0]?.data).toEqual({
      kind: "memberJoined",
      competitionId,
      teamId,
      userId: subject,
      notificationId: row?._id,
    });
    const subjectRow = await t.run((ctx) => ctx.db.get(subject));
    const text = notificationText(
      event,
      { team: "Night Owls", user: displayName({ ...subjectRow! }) },
      { locale: "en" },
    );
    expect(pushes[0]).toMatchObject(text);
  });

  test("a system-scope push carries only the kind and the row id", async () => {
    const t = testConvex(modules);
    const userId = await seedUser(t, "user_a");
    await recordToken(t, userId, "ExponentPushToken[a]");

    await t.run((ctx) => notify(ctx, { recipients: [userId], event: ROLE_GRANTED }));

    const [row] = await rowsFor(t, userId);
    const [push] = await pushesFor(t, userId);
    expect(push?.data).toEqual({ kind: "roleGranted", notificationId: row?._id });
  });

  test("a muted category still writes the row but queues no push", async () => {
    const t = testConvex(modules);
    const userId = await seedUser(t, "user_muted");
    await t.run((ctx) =>
      ctx.db.insert("notificationPreferences", {
        userId,
        categories: { roles: { push: false } },
        updatedAt: 1000,
      }),
    );
    await recordToken(t, userId, "ExponentPushToken[muted]");

    await t.run((ctx) => notify(ctx, { recipients: [userId], event: ROLE_GRANTED }));

    expect(await rowsFor(t, userId)).toHaveLength(1);
    expect(await pushesFor(t, userId)).toEqual([]);
  });

  test("a recipient without a token gets the row and no queued push", async () => {
    const t = testConvex(modules);
    const userId = await seedUser(t, "user_tokenless");

    await t.run((ctx) => notify(ctx, { recipients: [userId], event: ROLE_GRANTED }));

    expect(await rowsFor(t, userId)).toHaveLength(1);
    await recordToken(t, userId, "ExponentPushToken[late]");
    expect(await pushesFor(t, userId)).toEqual([]);
  });
});

describe("user deletion", () => {
  test("removes the token, the delivery log and the preferences, and keeps the rows", async () => {
    const t = testConvex(modules);
    const userId = await seedUser(t, "user_leaving");
    const token = "ExponentPushToken[leaving]";
    await recordToken(t, userId, token);
    await t.run((ctx) => notify(ctx, { recipients: [userId], event: ROLE_GRANTED }));
    await t.run((ctx) =>
      ctx.db.insert("notificationPreferences", {
        userId,
        categories: { team: { push: false } },
        updatedAt: 1000,
      }),
    );
    expect(await pushesFor(t, userId)).toHaveLength(1);

    await t.mutation(internal.users.deleteFromClerk, { clerkUserId: "user_leaving" });

    expect(await tokenStatus(t, userId)).toMatchObject({ hasToken: false });
    // The log is keyed by token: recording the same one again would surface
    // anything left behind.
    await recordToken(t, userId, token);
    expect(await pushesFor(t, userId)).toEqual([]);
    expect(await preferenceRows(t)).toEqual([]);
    expect(await rowsFor(t, userId)).toHaveLength(1);
  });
});

describe("push tokens", () => {
  test("registerPushToken records the caller's token and removePushToken drops it", async () => {
    const t = testConvex(modules);
    const userId = await seedUser(t, "user_a");
    const asA = t.withIdentity({ subject: "user_a" });

    await asA.mutation(api.notifications.registerPushToken, { token: "ExponentPushToken[a]" });
    expect(await tokenStatus(t, userId)).toMatchObject({ hasToken: true });

    await asA.mutation(api.notifications.removePushToken, {});
    expect(await tokenStatus(t, userId)).toMatchObject({ hasToken: false });
  });

  test("both refuse unauthenticated without an identity", async () => {
    const t = testConvex(modules);

    expect(
      await refusalCode(t.mutation(api.notifications.registerPushToken, { token: "ExponentPushToken[x]" })),
    ).toBe("unauthenticated");
    expect(await refusalCode(t.mutation(api.notifications.removePushToken, {}))).toBe("unauthenticated");
  });
});

describe("preferences", () => {
  test("every category is push-on when the caller has no row", async () => {
    const t = testConvex(modules);
    await seedUser(t, "user_a");

    expect(
      await t.withIdentity({ subject: "user_a" }).query(api.notifications.getNotificationPreferences, {}),
    ).toEqual({
      team: { push: true },
      review: { push: true },
      competition: { push: true },
      roles: { push: true },
    });
  });

  test("getNotificationPreferences refuses unauthenticated without an identity", async () => {
    const t = testConvex(modules);

    expect(await refusalCode(t.query(api.notifications.getNotificationPreferences, {}))).toBe(
      "unauthenticated",
    );
  });

  test("setNotificationPreferences creates one row and merges later edits into it", async () => {
    const t = testConvex(modules);
    const userId = await seedUser(t, "user_a");
    const asA = t.withIdentity({ subject: "user_a" });

    await asA.mutation(api.notifications.setNotificationPreferences, {
      categories: { team: { push: false } },
    });
    const [created, ...extra] = await preferenceRows(t);
    expect(extra).toEqual([]);
    expect(created).toMatchObject({ userId, categories: { team: { push: false } } });

    await asA.mutation(api.notifications.setNotificationPreferences, {
      categories: { review: { push: false } },
    });
    const rows = await preferenceRows(t);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      _id: created?._id,
      categories: { team: { push: false }, review: { push: false } },
    });

    expect(await asA.query(api.notifications.getNotificationPreferences, {})).toEqual({
      team: { push: false },
      review: { push: false },
      competition: { push: true },
      roles: { push: true },
    });
  });

  test("setNotificationPreferences writes only the caller's row", async () => {
    const t = testConvex(modules);
    const caller = await seedUser(t, "user_a");
    const other = await seedUser(t, "user_other");
    await seedUser(t, "user_bystander");
    await t.run((ctx) =>
      ctx.db.insert("notificationPreferences", {
        userId: other,
        categories: { competition: { push: false } },
        updatedAt: 1000,
      }),
    );
    const [before] = await preferenceRows(t);

    await t.withIdentity({ subject: "user_a" }).mutation(api.notifications.setNotificationPreferences, {
      categories: { roles: { push: false } },
    });

    const rows = await preferenceRows(t);
    expect(rows.map((row) => row.userId).sort()).toEqual([caller, other].sort());
    expect(rows.find((row) => row.userId === other)).toEqual(before);
  });

  test("setNotificationPreferences refuses unauthenticated without an identity", async () => {
    const t = testConvex(modules);

    expect(
      await refusalCode(
        t.mutation(api.notifications.setNotificationPreferences, { categories: { team: { push: false } } }),
      ),
    ).toBe("unauthenticated");
    expect(await preferenceRows(t)).toEqual([]);
  });
});
