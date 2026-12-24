import AsyncStorage from "@react-native-async-storage/async-storage";
import { expect, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { notificationText } from "@urban-legends/domain";
import { router } from "expo-router";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { expectAnnounced, expectTarget } from "./a11y";
import { renderAt } from "./renderAt";
import { seedNotifications, seedSeason, seedUser, userIdOf } from "./seed";
import { bellBadge, findTab } from "./shell";

// `user_2026_member` has no fixture notifications, so every row these tests count
// is one they seeded. The fixture's captain has its own: entryApproved,
// adjustmentPosted and the rest.

function teamOf(t: TestBackend, competitionId: Id<"competitions">) {
  return t.run(async (ctx) => {
    const team = await ctx.db
      .query("teams")
      .withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
      .first();
    if (team === null) throw new Error("the fixture wrote no Team");
    return team;
  });
}

function notificationsOf(t: TestBackend, clerkUserId: string) {
  return t.run(async (ctx) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
      .unique();
    return ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", user!._id))
      .collect();
  });
}

const started = (competitionId: Id<"competitions">, readAt?: number) => ({
  competitionId,
  event: { kind: "competitionStarted" as const },
  ...(readAt !== undefined && { readAt }),
});

async function seedMemberRows(t: TestBackend, count: number, read = 0) {
  const competitionId = await seedSeason(t, "2026");
  const userId = await userIdOf(t, "user_2026_member");
  await seedNotifications(t, userId, [
    ...Array.from({ length: count }, () => started(competitionId)),
    ...Array.from({ length: read }, () => started(competitionId, 1)),
  ]);
}

test("the bell shows no badge and reads Inbox when nothing is unread", async () => {
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: (t) => seedMemberRows(t, 0, 1),
  });

  expect(await screen.findByRole("link", { name: "Inbox" })).toBeTruthy();
  await findTab(screen, "Entries");
  expect(bellBadge(screen)).toBeNull();
});

test("the bell is the lucide Bell icon, not an emoji, inside its named link", async () => {
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: (t) => seedMemberRows(t, 0, 1),
  });

  const bell = await screen.findByRole("link", { name: "Inbox" });
  expect(within(bell).queryByText("🔔")).toBeNull();
  // lucide-react-native draws on react-native-svg: the icon is its native Svg view.
  const icon = bell.findAll(
    (node) => typeof node.type === "string" && node.type.startsWith("RNSVGSvg"),
  );
  expect(icon.length).toBeGreaterThan(0);
});

test.each([
  [3, "3"],
  [100, "99+"],
])("with %d unread, the bell's badge reads %s", async (count, text) => {
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: (t) => seedMemberRows(t, count, 1),
  });

  expect(await screen.findByRole("link", { name: `Inbox, ${text} unread` })).toBeTruthy();
  expect(bellBadge(screen)).toBe(text);
});

test("the Inbox lists each row's text and Competition, with a dot on the unread one", async () => {
  let rows: { event: Parameters<typeof notificationText>[0]; team?: string }[] = [];
  const { screen } = await renderAt("/inbox", {
    as: "user_2026_member",
    seed: async (t) => {
      const competitionId = await seedSeason(t, "2026");
      const team = await teamOf(t, competitionId);
      const ended = { kind: "competitionEnded" as const, teamId: team._id, rank: 2, teamTotal: 30 };
      rows = [{ event: { kind: "competitionStarted" } }, { event: ended, team: team.name }];
      await seedNotifications(t, await userIdOf(t, "user_2026_member"), [
        { competitionId, event: { kind: "competitionStarted" }, readAt: 1 },
        { competitionId, event: ended },
      ]);
    },
  });

  for (const { event, team } of rows) {
    const { title, body } = notificationText(
      event,
      { competition: "Urban Legends 2026", ...(team !== undefined && { team }) },
      { locale: "en" },
    );
    expect(await screen.findByText(title)).toBeTruthy();
    expect(screen.getByText(body)).toBeTruthy();
  }
  expect(screen.getAllByText(/^Urban Legends 2026 · /)).toHaveLength(2);
  // Each row is one link stop whose summary ends with Unread when it is.
  const unread = screen.getAllByRole("link", { name: /, Unread$/ });
  expect(unread).toHaveLength(1);
  expect(unread[0]!.props.accessibilityLabel).toMatch(/^Competition ended, /);
  expectTarget(unread[0]!);
  expect(
    screen.getByRole("link", { name: /^Competition started, .*Urban Legends 2026/ }),
  ).toBeTruthy();
});

test("with no notifications, the Inbox says so and offers nothing to mark", async () => {
  const { screen } = await renderAt("/inbox", {
    as: "user_fresh",
    seed: (t) => seedUser(t, "user_fresh"),
  });

  expect(
    await screen.findByText(
      "No notifications yet. Updates about your teams, entries and competitions show up here.",
    ),
  ).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Mark all read" })).toBeNull();
});

test("Show more loads the next page and goes once nothing is left", async () => {
  const { screen } = await renderAt("/inbox", {
    as: "user_2026_member",
    seed: (t) => seedMemberRows(t, 21),
  });

  // Waits poll one text, not every row: a poll that scans the whole list is slow under load.
  fireEvent.press(await screen.findByText("Show more"));
  expect(await screen.findByText("All 21 shown")).toBeTruthy();
  expect(screen.getAllByText("Competition started")).toHaveLength(21);
  expectAnnounced("1 more shown");
  expect(screen.queryByText("Show more")).toBeNull();
});

test("tapping a row marks it read and opens its target", async () => {
  const { screen, t } = await renderAt("/inbox", {
    as: "user_2026_captain",
    seed: (t) => seedSeason(t, "2026"),
  });
  const row = (await notificationsOf(t, "user_2026_captain")).find(
    (row) => row.event.kind === "entryApproved",
  )!;
  const entryId = row.event.kind === "entryApproved" ? row.event.entryId : undefined;

  fireEvent.press(await screen.findByText("Entry approved"));

  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${entryId}`));
  expect(await screen.findByRole("heading", { name: "Regular" })).toBeTruthy();
  expect(screen.getByText("Approved")).toBeTruthy();
  expect((await t.run((ctx) => ctx.db.get(row._id)))?.readAt).toBeDefined();
});

test("a row that cannot be marked read still opens its target, and only telemetry hears of it", async () => {
  const { screen, mutation, telemetry } = await renderAt("/inbox", {
    as: "user_2026_captain",
    seed: (t) => seedSeason(t, "2026"),
  });

  const row = await screen.findByText("Entry approved");
  mutation.mockRejectedValueOnce(new Error("offline"));
  fireEvent.press(row);

  expect(await screen.findByRole("heading", { name: "Regular" })).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(telemetry.exceptions).toMatchObject([
    {
      user: "user_2026_captain",
      error: { message: "offline" },
      context: { tags: { convex_function: "notifications:markRead" } },
    },
  ]);
  expect(telemetry.sent("function_failed")).toMatchObject([
    { properties: { function: "notifications:markRead", outcome: "error" } },
  ]);
});

test("a row opens its target while markRead is still pending, as it is offline", async () => {
  const { screen, mutation } = await renderAt("/inbox", {
    as: "user_2026_captain",
    seed: (t) => seedSeason(t, "2026"),
  });
  const row = await screen.findByText("Entry approved");
  mutation.mockImplementation(() => new Promise(() => {}));

  fireEvent.press(row);

  expect(await screen.findByRole("heading", { name: "Regular" })).toBeTruthy();
});

test("a participation request opens Confirm my part for its Entry", async () => {
  let entryId: Id<"entries"> | undefined;
  const { screen } = await renderAt("/inbox", {
    as: "user_2026_member",
    seed: async (t) => {
      const competitionId = await seedSeason(t, "2026");
      const team = await teamOf(t, competitionId);
      entryId = (await t.run((ctx) => ctx.db.query("entries").first()))!._id;
      await seedNotifications(t, await userIdOf(t, "user_2026_member"), [
        { competitionId, event: { kind: "participationRequested", entryId, teamId: team._id } },
      ]);
    },
  });

  fireEvent.press(await screen.findByText("Confirm your participation"));

  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${entryId}/fulfil`));
});

test("an adjustment opens My Team at the Ledger", async () => {
  const { screen } = await renderAt("/inbox", {
    as: "user_2026_captain",
    seed: (t) => seedSeason(t, "2026"),
  });

  fireEvent.press(await screen.findByText("Points adjusted"));

  await waitFor(() => expect(screen.getPathname()).toBe("/team"));
  expect(screen.getSearchParams()).toEqual({ focus: "ledger" });
});

test("a new Mission opens its Mission card", async () => {
  let missionId: Id<"missions"> | undefined;
  const { screen } = await renderAt("/inbox", {
    as: "user_2026_member",
    seed: async (t) => {
      const competitionId = await seedSeason(t, "2026");
      missionId = (await t.run((ctx) => ctx.db.query("missions").first()))!._id;
      await seedNotifications(t, await userIdOf(t, "user_2026_member"), [
        { competitionId, event: { kind: "missionOpened", missionId } },
      ]);
    },
  });

  fireEvent.press(await screen.findByText("New mission"));

  await waitFor(() => expect(screen.getPathname()).toBe(`/missions/${missionId}`));
  expect(
    await screen.findByRole("heading", { name: "Climb every stair in the old town" }),
  ).toBeTruthy();
});

test("an approved Mission opens its MissionClaim screen", async () => {
  const { screen, t } = await renderAt("/inbox", {
    as: "user_2026_captain",
    seed: (t) => seedSeason(t, "2026"),
  });
  const row = (await notificationsOf(t, "user_2026_captain")).find(
    (row) => row.event.kind === "missionClaimApproved",
  )!;
  const claimId = row.event.kind === "missionClaimApproved" ? row.event.missionClaimId : undefined;

  fireEvent.press(await screen.findByText("Mission approved"));

  await waitFor(() => expect(screen.getPathname()).toBe(`/claims/${claimId}`));
  expect(await screen.findByText("Eight staircases, photos attached.")).toBeTruthy();
});

test("a row from another Competition switches to it before opening its target", async () => {
  let y2025: Id<"competitions"> | undefined;
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => {
      await seedSeason(t, "2026");
      y2025 = await seedSeason(t, "2025");
      const team = await teamOf(t, y2025);
      await seedNotifications(t, await userIdOf(t, "user_2026_member"), [
        {
          competitionId: y2025,
          event: { kind: "competitionEnded", teamId: team._id, rank: 1, teamTotal: 50 },
        },
      ]);
    },
  });

  expect(await screen.findByRole("heading", { name: "Urban Legends 2026" })).toBeTruthy();
  fireEvent.press(screen.getByRole("link", { name: "Inbox, 1 unread" }));
  fireEvent.press(await screen.findByText("Competition ended"));

  await waitFor(() => expect(screen.getPathname()).toBe("/standings"));
  // A Spectator in 2025, so the tabs are 2025's.
  await findTab(screen, "Teams");
  expect(screen.getPathname()).toBe("/standings");
  expect(await AsyncStorage.getItem("selectedCompetition")).toBe(y2025);
});

test("Mark all read clears every dot and the bell's badge", async () => {
  const { screen, t } = await renderAt("/", {
    as: "user_2026_member",
    seed: (t) => seedMemberRows(t, 2),
  });

  fireEvent.press(await screen.findByRole("link", { name: "Inbox, 2 unread" }));
  const markAll = await screen.findByRole("button", { name: "Mark all read" });
  expectTarget(markAll);
  fireEvent.press(markAll);

  await waitFor(() => expect(screen.queryAllByRole("link", { name: /, Unread$/ })).toHaveLength(0));
  expectAnnounced("All marked read");
  act(() => router.back());
  await waitFor(() => expect(screen.getPathname()).toBe("/"));
  await waitFor(() => expect(bellBadge(screen)).toBeNull());
  for (const row of await notificationsOf(t, "user_2026_member")) expect(row.readAt).toBeDefined();
});
