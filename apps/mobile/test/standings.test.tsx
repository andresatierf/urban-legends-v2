import { expect, jest, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import type { CompetitionStatus } from "@urban-legends/domain";
import { router } from "expo-router";
import { AccessibilityInfo } from "react-native";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { expectTarget } from "./a11y";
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

// The Standings rows: each one link stop whose label summarises it, "#1, Alpha, tied, 30 points".
const ROW = /^#\d+, /;
async function rows(screen: Screen) {
  await screen.findAllByRole("link", { name: ROW });
  return screen.getAllByRole("link", { name: ROW });
}
const labelsOf = (items: Awaited<ReturnType<typeof rows>>) =>
  items.map((row) => row.props.accessibilityLabel as string);
const rowCount = (screen: Screen) => screen.queryAllByRole("link", { name: ROW }).length;

test("the Standings rank the live Teams by total, ties sharing a rank and reading tied, each else with the gap to the row above", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt("/standings", {
    as: "user_fresh",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  const { owls } = seeded!;
  expect(labelsOf(await rows(screen))).toEqual([
    `#1, Alpha, ${owls + 10} points, tied`,
    `#1, bravo, ${owls + 10} points, tied`,
    `#3, Night Owls, ${owls} points, −10 to #1`,
  ]);
  expect(screen.queryByText("Ghosts")).toBeNull();
});

test("the rank, points and gap use tabular figures", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt("/standings", {
    as: "user_fresh",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  const third = within((await rows(screen))[2]!);
  for (const text of ["#3", `${seeded!.owls} points`, "−10 to #1"]) {
    expect(third.getByText(text).props.className).toContain("tabular-nums");
  }
});

test("a row is one link stop of at least 48pt", async () => {
  const { screen } = await renderAt("/standings", { as: "user_fresh", seed: seeding() });

  const [first] = await rows(screen);
  expect(first!.props.className).toContain("min-h-12");
  expect(within(first!).getByText("Alpha")).toBeTruthy();
});

test("a Player's own Team is the only row marked as theirs", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt("/standings", {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  const marked = (await rows(screen)).filter(
    (row) => within(row).queryByText("Your team") !== null,
  );
  expect(labelsOf(marked)).toEqual([
    `#3, Night Owls, Your team, ${seeded!.owls} points, −10 to #1`,
  ]);
  // Muted text, not a badge or the accent colour.
  expect(within(marked[0]!).getByText("Your team").props.className).toContain(
    "text-muted-foreground",
  );
});

test("a Player's Standings lead with a sentence on where their Team is and how far behind the Team above", async () => {
  const { screen } = await renderAt("/standings", { as: "user_2026_member", seed: seeding() });

  await rows(screen);
  expect(screen.getByText("Your team is #3, 10 points behind bravo.")).toBeTruthy();
});

test("a tied Team's lead sentence names who it is tied with", async () => {
  const { screen } = await renderAt("/standings", { as: "user_alpha_member", seed: seeding() });

  await rows(screen);
  expect(screen.getByText("Your team is #1 (tied with bravo).")).toBeTruthy();
});

test("the lead sentence follows the live Standings", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt("/standings", {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding()(t)),
  });
  expect(await screen.findByText("Your team is #3, 10 points behind bravo.")).toBeTruthy();

  await act(() => seedAdjustment(t, seeded!.nightOwls, 25));

  expect(await screen.findByText("Your team is #1.")).toBeTruthy();
});

test("the lead sentence's link moves screen-reader focus to the Team's row", async () => {
  const focus = jest.spyOn(AccessibilityInfo, "sendAccessibilityEvent");
  const { screen } = await renderAt("/standings", { as: "user_2026_member", seed: seeding() });

  const link = await screen.findByRole("link", { name: "Show in standings" });
  expectTarget(link);
  fireEvent.press(link);

  expect(focus).toHaveBeenCalledWith(expect.anything(), "focus");
  focus.mockRestore();
});

test("the Standings wait for the viewer, so the own Team is marked from the first rows", async () => {
  const { screen, releaseQueries } = await renderAt("/standings", {
    as: "user_2026_member",
    seed: seeding(),
    // The Competition's viewer read alone: the session's own, with no args, lets the app in.
    holdQueries: (name, args) => name === "users:viewer" && "competitionId" in args,
  });

  // Long enough for the Standings read itself to land (the router's timers are fake).
  await act(() => jest.advanceTimersByTimeAsync(500));
  expect(rowCount(screen)).toBe(0);

  await act(async () => releaseQueries());
  const marked = (await rows(screen)).filter(
    (row) => within(row).queryByText("Your team") !== null,
  );
  expect(labelsOf(marked)).toEqual([expect.stringContaining("Night Owls, Your team")]);
});

test("a Spectator sees no row marked as theirs, no lead sentence, and no Final standings heading while active", async () => {
  const { screen } = await renderAt("/standings", { as: "user_fresh", seed: seeding() });

  expect(await rows(screen)).toHaveLength(3);
  expect(screen.queryByText("Your team")).toBeNull();
  expect(screen.queryByText(/^Your team is /)).toBeNull();
  expect(screen.queryByRole("link", { name: "Show in standings" })).toBeNull();
  expect(screen.queryByRole("heading", { name: "Final standings" })).toBeNull();
});

test("once the Competition has ended, the Standings are headed Final standings", async () => {
  const { screen } = await renderAt("/standings", { as: "user_fresh", seed: seeding("ended") });

  await rows(screen);
  expect(screen.getByRole("heading", { name: "Final standings" })).toBeTruthy();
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
  expect(rowCount(screen)).toBe(0);
});

test("tapping a row pushes that Team's screen over the tabs", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt("/standings", {
    as: "user_fresh",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  const { bravo } = seeded!;
  fireEvent.press(await screen.findByRole("link", { name: /^#1, bravo, / }));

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
  const { nightOwls, owls } = seeded!;
  expect(await rows(screen)).toHaveLength(3);

  await act(() => seedAdjustment(t, nightOwls, 25));

  await waitFor(() =>
    expect(labelsOf(screen.getAllByRole("link", { name: ROW }))).toEqual([
      `#1, Night Owls, ${owls + 25} points`,
      `#2, Alpha, ${owls + 10} points, tied`,
      `#2, bravo, ${owls + 10} points, tied`,
    ]),
  );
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

// The breakdown line that holds `element` (a member's name, the Team awards
// label): its nearest container that also shows a points figure.
function lineOf(element: Parameters<typeof within>[0]) {
  let line = element;
  while (within(line).queryByText(/^-?\d+ points?$/) === null) {
    if (line.parent === null) throw new Error("no points line holds this element");
    line = line.parent;
  }
  return line;
}

// The Team's rank and total, one stop labelled "#1, 120 points".
const summaryOf = (screen: Screen) => screen.findByLabelText(/^#\d+, -?\d+ points?$/);

// Alpha's rank and total, and its breakdown lines (members with the Captain
// marked, former members, Team awards), which add up to the total summed by
// hand from the raw ledger.
async function expectBreakdown(screen: Screen, t: TestBackend, seeded: Breakdown) {
  const total = await act(() => ledgerTotal(t, seeded.alpha));
  const summary = await summaryOf(screen);
  expect(summary.props["aria-label"]).toBe(`#1, ${total} points`);
  for (const text of ["#1", `${total} points`]) {
    expect(within(summary).getByText(text).props.className).toContain("tabular-nums");
  }

  // The first of each name: My Team's Ledger, further down, names them again.
  const [al, sam, rui] = ["Al", "Sam", "Rui"].map((name) =>
    lineOf(screen.getAllByLabelText(name)[0]!),
  );
  const awards = lineOf(screen.getByText("Team awards"));
  expect(within(al!).getByText("Captain")).toBeTruthy();
  expect(pointsIn(al!)).toBe(20);
  expect(within(sam!).queryByText("Captain")).toBeNull();
  expect(pointsIn(sam!)).toBe(5);
  expect(screen.getByRole("header", { name: "Former members" })).toBeTruthy();
  expect(pointsIn(rui!)).toBe(7);
  expect(screen.queryByLabelText("Zé")).toBeNull();
  expect(pointsIn(awards)).toBe(seeded.owls + 10 + 30);

  expect([al!, sam!, rui!, awards].map(pointsIn).reduce((sum, points) => sum + points, 0)).toBe(
    total,
  );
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

  const awards = lineOf(await screen.findByText("Team awards"));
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

  const summary = await summaryOf(screen);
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

  expect(await screen.findByText("Night Owls")).toBeTruthy();
  const total = await act(() => ledgerTotal(t, seeded!.nightOwls));
  expect(await screen.findByLabelText(`#3, ${total} points`)).toBeTruthy();
});

test("Home shows a Spectator no rank or points", async () => {
  const { screen } = await renderAt("/", { as: "user_fresh", seed: seeding() });

  expect(
    await screen.findByText("Registration is closed: you are following this competition."),
  ).toBeTruthy();
  expect(screen.queryByText(/^#\d+$/)).toBeNull();
  expect(screen.queryByText(/^-?\d+ points?$/)).toBeNull();
});
