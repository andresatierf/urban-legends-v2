import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { describe, expect, test } from "vitest";
import { visibleText } from "./controls";
import { renderAt } from "./renderAt";
import { type SeededNotification, seedFixtures, seedNotifications } from "./seed";

type Ids = Awaited<ReturnType<typeof seedFixtures>>;

const MEMBER = "user_2026_member";

// Both fixtures, then `rows` for the Player before the first render: the test
// client re-runs live queries after a client mutation only.
function seeding(rows: (ids: Ids) => SeededNotification[]) {
  return async (t: TestBackend) => {
    const ids = await seedFixtures(t);
    const notificationIds = await seedNotifications(t, MEMBER, rows(ids));
    return { ...ids, notificationIds };
  };
}

type Seeded = Awaited<ReturnType<ReturnType<typeof seeding>>>;

const started = (competitionId: Id<"competitions">, readAt?: number): SeededNotification => ({
  competitionId,
  event: { kind: "competitionStarted" },
  ...(readAt !== undefined && { readAt }),
});
const adminGranted: SeededNotification = {
  event: { kind: "roleGranted", grant: { scope: "system", role: "admin" } },
};

// jsdom applies no CSS, so the rail and the phone header are both in the DOM:
// every query is scoped to its landmark.
const sidebar = () => within(screen.getByRole("complementary", { name: "Sidebar" }));
// The phone header; jsdom also counts the PageHeader's <header> inside main as a banner.
const banner = () => within(screen.getAllByRole("banner")[0]!);
const main = () => within(screen.getByRole("main"));
// The shell mounts once the session resolves; until then there are no landmarks.
const shellReady = () => screen.findByRole("main");
// The rail's Inbox and the phone header's bell.
const bells = () =>
  [sidebar(), banner()].map((landmark) => landmark.getByRole("link", { name: /^Inbox/ }));
// The visible count: the rail shows the "Inbox" label before it, the bell the count alone.
const countOf = (bell: HTMLElement) => visibleText(bell).replace(/^Inbox/, "");

const EMPTY =
  "No notifications yet. Updates about your teams, entries and competitions show up here.";

const readAts = (t: TestBackend, ids: Id<"notifications">[]) =>
  t.run(async (ctx) => Promise.all(ids.map(async (id) => (await ctx.db.get(id))?.readAt)));

describe("the bell", () => {
  test("with nothing unread it is a plain Inbox link", async () => {
    await renderAt("/inbox", { as: MEMBER, seed: seeding(() => []) });
    await shellReady();
    await main().findByText(EMPTY);

    for (const landmark of [sidebar(), banner()]) {
      const bell = landmark.getByRole("link", { name: "Inbox" });
      expect(countOf(bell)).toBe("");
    }
  });

  test("counts the unread rows only, in its badge and its name", async () => {
    await renderAt("/profile", {
      as: MEMBER,
      seed: seeding(({ c2025, c2026 }) => [
        started(c2025, 1),
        started(c2026, 1),
        ...Array.from({ length: 5 }, () => started(c2026)),
      ]),
    });
    await shellReady();

    await sidebar().findByRole("link", { name: "Inbox, 5 unread" });
    expect(banner().getByRole("link", { name: "Inbox, 5 unread" })).toBeTruthy();
    for (const bell of bells()) expect(countOf(bell)).toBe("5");
  });

  test("shows 99+ past 99", async () => {
    await renderAt("/profile", {
      as: MEMBER,
      seed: seeding(({ c2026 }) => Array.from({ length: 100 }, () => started(c2026))),
    });
    await shellReady();

    await sidebar().findByRole("link", { name: "Inbox, 99+ unread" });
    for (const bell of bells()) expect(countOf(bell)).toBe("99+");
  });
});

test("the list renders each item's title and body, and names its Competition", async () => {
  await renderAt("/inbox", {
    as: MEMBER,
    // Oldest first: the Competition row ends up on top.
    seed: seeding(({ c2026 }) => [adminGranted, started(c2026)]),
  });
  await shellReady();

  expect(await main().findByText("Competition started")).toBeTruthy();
  expect(main().getByText("Urban Legends 2026 has started.")).toBeTruthy();
  expect(main().getByText("Role granted")).toBeTruthy();
  expect(main().getByText("You're now Admin in Urban Legends.")).toBeTruthy();

  const [first, second] = main().getAllByRole("listitem");
  if (first === undefined || second === undefined) throw new Error("expected two items");
  expect(within(first).getByText("Urban Legends 2026")).toBeTruthy();
  expect(within(second).queryByText(/^Urban Legends 202[56]$/)).toBeNull();
});

test("with no rows it shows the empty state and no actions", async () => {
  await renderAt("/inbox", { as: "user_2026_requester", seed: seedFixtures });
  await shellReady();

  expect(await main().findByText(EMPTY)).toBeTruthy();
  expect(main().getByRole("heading", { level: 1, name: "Inbox" })).toBeTruthy();
  expect(main().queryByRole("button", { name: "Mark all read" })).toBeNull();
  expect(main().queryByRole("button", { name: "Show more" })).toBeNull();
});

test("Show more reveals the older rows and goes once there are none", async () => {
  await renderAt("/inbox", {
    as: MEMBER,
    seed: seeding(({ c2026 }) => [
      adminGranted,
      ...Array.from({ length: 20 }, () => started(c2026)),
    ]),
  });
  await shellReady();

  await main().findByRole("button", { name: "Show more" });
  expect(main().getAllByText("Competition started")).toHaveLength(20);
  expect(main().queryByText("Role granted")).toBeNull();

  fireEvent.click(main().getByRole("button", { name: "Show more" }));

  // The first page stays while the longer one loads.
  expect(main().getAllByText("Competition started")).toHaveLength(20);
  expect(main().queryByRole("status")).toBeNull();
  expect(await main().findByText("Role granted")).toBeTruthy();
  expect(main().queryByRole("button", { name: "Show more" })).toBeNull();
});

test("an item's title is a link to its route, and following it marks it read", async () => {
  const { router, t, seeded } = await renderAt<Seeded>("/inbox", {
    as: MEMBER,
    seed: seeding(({ c2026 }) => [started(c2026)]),
  });
  await shellReady();

  const link = await main().findByRole("link", { name: "Competition started" });
  expect(link.getAttribute("href")).toBe(`/c/${seeded.c2026}`);
  fireEvent.click(link);

  await waitFor(() => expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}`));
  expect(await screen.findByRole("heading", { level: 1, name: "Urban Legends 2026" })).toBeTruthy();
  expect((await readAts(t, seeded.notificationIds))[0]).toBeTypeOf("number");
});

test("Mark all read clears every Competition's unread rows and the bell", async () => {
  const { t, seeded } = await renderAt<Seeded>("/inbox", {
    as: MEMBER,
    seed: seeding(({ c2025, c2026 }) => [started(c2025), started(c2026), adminGranted]),
  });
  await shellReady();

  await sidebar().findByRole("link", { name: "Inbox, 3 unread" });
  for (const bell of bells()) expect(countOf(bell)).toBe("3");
  expect(main().getAllByText("Unread")).toHaveLength(3);

  fireEvent.click(main().getByRole("button", { name: "Mark all read" }));

  await waitFor(() => expect(main().queryByText("Unread")).toBeNull());
  await waitFor(() => {
    for (const landmark of [sidebar(), banner()]) {
      expect(countOf(landmark.getByRole("link", { name: "Inbox" }))).toBe("");
    }
  });
  const readAt = await readAts(t, seeded.notificationIds);
  expect(readAt.every((at) => typeof at === "number")).toBe(true);
});
