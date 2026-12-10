import { expect, jest, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import type { CompetitionStatus } from "@urban-legends/domain";
import { router } from "expo-router";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { renderAt } from "./renderAt";
import {
  ledgerTotal,
  nameUser,
  remember,
  seedAdjustment,
  seedFormerMember,
  seedSeason,
  seedTeam,
  seedUser,
  userIdOf,
} from "./seed";

// The 2026 fixture's Night Owls, whose fixture rows give it some total `owls`,
// with `user_2026_captain` (Casey) and `user_2026_member` (Morgan) on its
// roster. 'Alpha' (Captain Al, member Sam) and lowercase 'bravo' each get Team-wide Adjustments to `owls + 10`, so
// they tie above it and sort by name ignoring case, and a soft-deleted 'Ghosts'
// outscores them all. Every total moves through the ledger module, so the
// Standings aggregate sees it. Every call through `t` after render goes through
// act(), as it re-runs the screen's live queries.

type Screen = Awaited<ReturnType<typeof renderAt>>["screen"];

type Seeded = {
  competitionId: Id<"competitions">;
  nightOwls: Id<"teams">;
  alpha: Id<"teams">;
  bravo: Id<"teams">;
  ghosts: Id<"teams">;
  owls: number;
};

function seeding(status: CompetitionStatus = "active") {
  return async (t: TestBackend): Promise<Seeded> => {
    const competitionId = await seedSeason(t, "2026", status);
    await nameUser(t, "user_2026_captain", "Casey");
    await nameUser(t, "user_2026_member", "Morgan");
    await seedUser(t, "user_fresh", { firstName: "Frankie" });
    await remember(competitionId);

    const nightOwls = await t.run(async (ctx) => {
      const team = (await ctx.db.query("teams").collect()).find((row) => row.name === "Night Owls");
      if (team === undefined) throw new Error("the fixture wrote no Night Owls");
      return team._id;
    });
    const captain = (clerkUserId: string, firstName: string) =>
      seedUser(t, clerkUserId, { firstName });
    const bravo = await seedTeam(t, competitionId, {
      name: "bravo",
      joinPolicy: "closed",
      captainId: await captain("user_bravo", "Bea"),
    });
    const alpha = await seedTeam(t, competitionId, {
      name: "Alpha",
      joinPolicy: "open",
      captainId: await captain("user_alpha", "Al"),
      memberIds: [await seedUser(t, "user_alpha_member", { firstName: "Sam" })],
    });
    const ghosts = await seedTeam(t, competitionId, {
      name: "Ghosts",
      joinPolicy: "open",
      captainId: await captain("user_ghost", "Gus"),
    });
    await t.run((ctx) => ctx.db.patch(ghosts, { deletedAt: 5000 }));

    const owls = await ledgerTotal(t, nightOwls);
    await seedAdjustment(t, alpha, owls + 10);
    await seedAdjustment(t, bravo, owls + 10);
    await seedAdjustment(t, ghosts, Math.abs(owls) + 1000);
    return { competitionId, nightOwls, alpha, bravo, ghosts, owls };
  };
}

async function rows(screen: Screen) {
  await screen.findAllByTestId(/^standing-/);
  return screen.getAllByTestId(/^standing-/);
}
const idsOf = (items: Awaited<ReturnType<typeof rows>>) =>
  items.map((row) => row.props.testID as string);

test("the Standings rank the live Teams by total, ties sharing a rank, each with the gap to the row above", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt("/standings", {
    as: "user_fresh",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  const items = await rows(screen);
  const { alpha, bravo, nightOwls, owls } = seeded!;
  expect(idsOf(items)).toEqual([`standing-${alpha}`, `standing-${bravo}`, `standing-${nightOwls}`]);
  const [first, second, third] = items.map((row) => within(row));
  const top = `${owls + 10} points`;

  expect(first!.getByText("Alpha")).toBeTruthy();
  expect(first!.getByText("#1")).toBeTruthy();
  expect(first!.getByText(top)).toBeTruthy();
  expect(first!.queryByText(/ to #/)).toBeNull();
  expect(second!.getByText("bravo")).toBeTruthy();
  expect(second!.getByText("#1")).toBeTruthy();
  expect(second!.getByText(top)).toBeTruthy();
  expect(second!.queryByText(/ to #/)).toBeNull();
  expect(third!.getByText("Night Owls")).toBeTruthy();
  expect(third!.getByText("#3")).toBeTruthy();
  expect(third!.getByText(`${owls} points`)).toBeTruthy();
  expect(third!.getByText("−10 to #1")).toBeTruthy();
  expect(screen.queryByText("Ghosts")).toBeNull();
});

test("a Player's own Team is the only row marked as theirs", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt("/standings", {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  const items = await rows(screen);
  const marked = items.filter((row) => within(row).queryByText("Your team") !== null);
  expect(idsOf(marked)).toEqual([`standing-${seeded!.nightOwls}`]);
  expect(marked[0]!.props.accessibilityState).toMatchObject({ selected: true });
  for (const row of items.filter((row) => row !== marked[0])) {
    expect(row.props.accessibilityState?.selected).not.toBe(true);
  }
});

test("the Standings wait for the viewer, so the own Team is marked from the first rows", async () => {
  let seeded: Seeded | undefined;
  const { screen, releaseQueries } = await renderAt("/standings", {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding()(t)),
    // The Competition's viewer read alone: the session's own, with no args, lets the app in.
    holdQueries: (name, args) => name === "users:viewer" && "competitionId" in args,
  });

  // Long enough for the Standings read itself to land (the router's timers are fake).
  await act(() => jest.advanceTimersByTimeAsync(500));
  expect(screen.queryAllByTestId(/^standing-/)).toHaveLength(0);

  await act(async () => releaseQueries());
  const marked = (await rows(screen)).filter(
    (row) => within(row).queryByText("Your team") !== null,
  );
  expect(idsOf(marked)).toEqual([`standing-${seeded!.nightOwls}`]);
});

test("a Spectator sees no row marked as theirs, and no Final standings heading while active", async () => {
  const { screen } = await renderAt("/standings", { as: "user_fresh", seed: seeding() });

  const items = await rows(screen);
  expect(items).toHaveLength(3);
  expect(screen.queryByText("Your team")).toBeNull();
  for (const row of items) expect(row.props.accessibilityState?.selected).not.toBe(true);
  expect(screen.queryByRole("header", { name: "Final standings" })).toBeNull();
});

test("once the Competition has ended, the Standings are headed Final standings", async () => {
  const { screen } = await renderAt("/standings", { as: "user_fresh", seed: seeding("ended") });

  await rows(screen);
  expect(screen.getByRole("header", { name: "Final standings" })).toBeTruthy();
});

test("with only soft-deleted Teams, the Standings show the empty state", async () => {
  const { screen } = await renderAt("/standings", {
    as: "user_fresh",
    seed: async (t) => {
      const competitionId = await seedSeason(t, "2026", "active");
      await t.run(async (ctx) => {
        for (const team of await ctx.db.query("teams").collect())
          await ctx.db.patch(team._id, { deletedAt: 5000 });
      });
      await seedUser(t, "user_fresh");
      await remember(competitionId);
    },
  });

  expect(await screen.findByRole("header", { name: "No standings yet" })).toBeTruthy();
  expect(screen.queryAllByTestId(/^standing-/)).toHaveLength(0);
});

test("tapping a row pushes that Team's screen over the tabs", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt("/standings", {
    as: "user_fresh",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  const { bravo } = seeded!;
  fireEvent.press(await screen.findByTestId(`standing-${bravo}`));

  await waitFor(() => expect(screen.getPathname()).toBe(`/teams/${bravo}`));
  expect(await screen.findByRole("header", { name: "bravo" })).toBeTruthy();
  expect(router.canGoBack()).toBe(true);
  act(() => router.back());
  await waitFor(() => expect(screen.getPathname()).toBe("/standings"));
});

test("a new ledger row re-ranks the list in place, with no navigation", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt("/standings", {
    as: "user_fresh",
    seed: async (t) => (seeded = await seeding()(t)),
  });
  const { alpha, bravo, nightOwls, owls } = seeded!;
  expect(idsOf(await rows(screen))).toEqual([
    `standing-${alpha}`,
    `standing-${bravo}`,
    `standing-${nightOwls}`,
  ]);

  await act(() => seedAdjustment(t, nightOwls, 25));

  await waitFor(() =>
    expect(idsOf(screen.getAllByTestId(/^standing-/))).toEqual([
      `standing-${nightOwls}`,
      `standing-${alpha}`,
      `standing-${bravo}`,
    ]),
  );
  const [first, second, third] = screen.getAllByTestId(/^standing-/).map((row) => within(row));
  expect(first!.getByText("#1")).toBeTruthy();
  expect(first!.getByText(`${owls + 25} points`)).toBeTruthy();
  expect(second!.getByText("#2")).toBeTruthy();
  expect(second!.getByText("−15 to #1")).toBeTruthy();
  expect(third!.getByText("#2")).toBeTruthy();
  expect(third!.getByText("−0 to #2")).toBeTruthy();
  expect(screen.getPathname()).toBe("/standings");
});

// Alpha's total split every way it can be: on top of its Team-wide award, its
// Captain Al +20, its member Sam +5, a former member Rui +7, another Team-wide
// +30, and a former member Zé with no points.
async function seedBreakdown(t: TestBackend) {
  const seeded = await seeding()(t);
  const al = await userIdOf(t, "user_alpha");
  const sam = await userIdOf(t, "user_alpha_member");
  const rui = await seedFormerMember(t, seeded.alpha, "user_rui", "Rui");
  await seedFormerMember(t, seeded.alpha, "user_ze", "Zé");
  await seedAdjustment(t, seeded.alpha, 20, al);
  await seedAdjustment(t, seeded.alpha, 5, sam);
  await seedAdjustment(t, seeded.alpha, 7, rui);
  await seedAdjustment(t, seeded.alpha, 30);
  return { ...seeded, al, sam, rui };
}
type Breakdown = Awaited<ReturnType<typeof seedBreakdown>>;

// The number a points line shows: '12 points' or '1 point'.
function pointsIn(element: Parameters<typeof within>[0]) {
  const text = within(element).getByText(/^-?\d+ points?$/).props.children as string;
  return Number.parseInt(text, 10);
}

// Alpha's rank and total, and its breakdown lines (members with the Captain
// marked, former members, Team awards), which add up to the total summed by
// hand from the raw ledger.
async function expectBreakdown(screen: Screen, t: TestBackend, seeded: Breakdown) {
  const total = await act(() => ledgerTotal(t, seeded.alpha));
  const summary = await screen.findByTestId("team-points");
  expect(within(summary).getByText("#1")).toBeTruthy();
  expect(pointsIn(summary)).toBe(total);

  const al = screen.getByTestId(`roster-${seeded.al}`);
  const sam = screen.getByTestId(`roster-${seeded.sam}`);
  const rui = screen.getByTestId(`former-${seeded.rui}`);
  const awards = screen.getByTestId("team-awards");
  expect(within(al).getByLabelText("Al")).toBeTruthy();
  expect(within(al).getByText("Captain")).toBeTruthy();
  expect(pointsIn(al)).toBe(20);
  expect(within(sam).getByLabelText("Sam")).toBeTruthy();
  expect(within(sam).queryByText("Captain")).toBeNull();
  expect(pointsIn(sam)).toBe(5);
  expect(screen.getByRole("header", { name: "Former members" })).toBeTruthy();
  expect(screen.getAllByTestId(/^former-/)).toHaveLength(1);
  expect(within(rui).getByLabelText("Rui")).toBeTruthy();
  expect(pointsIn(rui)).toBe(7);
  expect(screen.queryByLabelText("Zé")).toBeNull();
  expect(within(awards).getByText("Team awards")).toBeTruthy();
  expect(pointsIn(awards)).toBe(seeded.owls + 10 + 30);

  expect([al, sam, rui, awards].map(pointsIn).reduce((sum, points) => sum + points, 0)).toBe(total);
}

test("the Team screen shows its rank and total, broken down into lines that sum to it", async () => {
  let seeded: Breakdown | undefined;
  const { screen, t } = await renderAt((done: Breakdown | undefined) => `/teams/${done!.alpha}`, {
    as: "user_fresh",
    seed: async (t) => (seeded = await seedBreakdown(t)),
  });

  expect(await screen.findByRole("header", { name: "Alpha" })).toBeTruthy();
  await expectBreakdown(screen, t, seeded!);
});

test("a Team no one has left with points shows no Former members", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt((done: Seeded | undefined) => `/teams/${done!.bravo}`, {
    as: "user_fresh",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  const awards = await screen.findByTestId("team-awards");
  expect(pointsIn(awards)).toBe(seeded!.owls + 10);
  expect(screen.queryByRole("header", { name: "Former members" })).toBeNull();
});

test("My Team shows the same rank, total and breakdown, above the roster actions", async () => {
  let seeded: Breakdown | undefined;
  const { screen, t } = await renderAt("/team", {
    as: "user_alpha_member",
    seed: async (t) => (seeded = await seedBreakdown(t)),
  });

  expect(await screen.findByRole("header", { name: "Alpha" })).toBeTruthy();
  await expectBreakdown(screen, t, seeded!);

  const summary = screen.getByTestId("team-points");
  const leave = await screen.findByRole("button", { name: "Leave team" });
  expect(screen.UNSAFE_root.findAll((node) => node === summary || node === leave)).toEqual([
    summary,
    leave,
  ]);
});

test("Home shows a Player their Team's rank and points", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  const card = await screen.findByTestId("team-card");
  await waitFor(() => expect(within(card).getByText("Night Owls")).toBeTruthy());
  const total = await act(() => ledgerTotal(t, seeded!.nightOwls));
  expect(await within(card).findByText("#3")).toBeTruthy();
  expect(within(card).getByText(`${total} points`)).toBeTruthy();
});

test("Home shows a Spectator no rank or points", async () => {
  const { screen } = await renderAt("/", { as: "user_fresh", seed: seeding() });

  expect(
    await screen.findByText("Registration is closed: you are following this competition."),
  ).toBeTruthy();
  expect(screen.queryByTestId("team-card")).toBeNull();
  expect(screen.queryByText(/^#\d+$/)).toBeNull();
  expect(screen.queryByText(/^-?\d+ points?$/)).toBeNull();
});
