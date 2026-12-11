import { expect, test } from "@jest/globals";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { getFunctionName } from "convex/server";
import { router } from "expo-router";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { expectTarget } from "./a11y";
import { renderAt } from "./renderAt";
import { nameUser, remember, seedSeason, seedTeam, seedUser, userIdOf } from "./seed";
import { queryTab } from "./shell";

// The 2026 fixture's Night Owls is open, with `user_2026_captain` and
// `user_2026_member` on its roster and a `teamSize.max` of 5. Its Users are
// named here so each row can be told apart. Every call through `t` re-runs the
// screen's live queries, so a read after render goes through act() to keep
// those re-renders inside the test.

type Screen = Awaited<ReturnType<typeof renderAt>>["screen"];

async function seedNamedSeason(t: TestBackend, status: "registration" | "active") {
  const competitionId = await seedSeason(t, "2026", status);
  await nameUser(t, "user_2026_captain", "Casey");
  await nameUser(t, "user_2026_member", "Morgan");
  return competitionId;
}

// A Spectator, plus a closed Team 'Aardvarks' led by Avery, which sorts before Night Owls.
async function seedSpectator(t: TestBackend, status: "registration" | "active" = "registration") {
  const competitionId = await seedNamedSeason(t, status);
  await seedUser(t, "user_fresh", { firstName: "Frankie" });
  const captainId = await seedUser(t, "user_aardvark", { firstName: "Avery" });
  await seedTeam(t, competitionId, { name: "Aardvarks", joinPolicy: "closed", captainId });
  // A Spectator opens on a Competition in registration only, unless it is remembered.
  await remember(competitionId);
  return competitionId;
}

function nightOwlsOf(t: TestBackend) {
  return act(() =>
    t.run(async (ctx) => {
      const team = (await ctx.db.query("teams").collect()).find((row) => row.name === "Night Owls");
      if (team === undefined) throw new Error("the fixture wrote no Night Owls");
      return team._id;
    }),
  );
}

function teamsNamed(t: TestBackend, name: string) {
  return act(() =>
    t.run(async (ctx) =>
      (await ctx.db.query("teams").collect()).filter((row) => row.name === name),
    ),
  );
}

async function expectNightOwlsRoster(screen: Screen, t: TestBackend) {
  expect(await screen.findByRole("header", { name: "Night Owls" })).toBeTruthy();
  expect(screen.getByText("2 / 5")).toBeTruthy();
  expect(screen.getByText("Open")).toBeTruthy();
  const captain = screen.getByTestId(`roster-${await act(() => userIdOf(t, "user_2026_captain"))}`);
  const member = screen.getByTestId(`roster-${await act(() => userIdOf(t, "user_2026_member"))}`);
  expect(within(captain).getByLabelText("Casey")).toBeTruthy();
  expect(within(captain).getByText("Captain")).toBeTruthy();
  expect(within(member).getByLabelText("Morgan")).toBeTruthy();
  expect(within(member).queryByText("Captain")).toBeNull();
}

test("the Teams tab lists each Team in name order with its Captain, head count and join policy", async () => {
  const { screen } = await renderAt("/teams", { as: "user_fresh", seed: (t) => seedSpectator(t) });

  const aardvarks = await screen.findByRole("link", { name: /Aardvarks/ });
  const nightOwls = screen.getByRole("link", { name: /Night Owls/ });
  const rows = screen.getAllByRole("link", { name: /Aardvarks|Night Owls/ });
  expect(rows).toEqual([aardvarks, nightOwls]);

  expect(within(aardvarks).getByLabelText("Avery")).toBeTruthy();
  expect(within(aardvarks).getByText("1 / 5")).toBeTruthy();
  expect(within(aardvarks).getByText("Invite only")).toBeTruthy();
  expect(within(nightOwls).getByLabelText("Casey")).toBeTruthy();
  expect(within(nightOwls).getByText("2 / 5")).toBeTruthy();
  expect(within(nightOwls).getByText("Open")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Create a Team" })).toBeTruthy();
});

test("once registration has closed, the Teams tab lists the Teams but offers no Create a Team", async () => {
  const { screen } = await renderAt("/teams", {
    as: "user_fresh",
    seed: (t) => seedSpectator(t, "active"),
  });

  expect(await screen.findByRole("link", { name: /Night Owls/ })).toBeTruthy();
  expect(screen.getByRole("link", { name: /Aardvarks/ })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Create a Team" })).toBeNull();
});

test("with no Teams, the Teams tab says so and still offers Create a Team during registration", async () => {
  const { screen } = await renderAt("/teams", {
    as: "user_fresh",
    seed: async (t) => {
      const competitionId = await seedSeason(t, "2026", "registration");
      await t.run(async (ctx) => {
        for (const row of await ctx.db.query("teamMembers").collect()) await ctx.db.delete(row._id);
        for (const row of await ctx.db.query("joinRequests").collect())
          await ctx.db.delete(row._id);
        const teams = await ctx.db
          .query("teams")
          .withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
          .collect();
        for (const row of teams) await ctx.db.delete(row._id);
      });
      await seedUser(t, "user_fresh");
    },
  });

  expect(await screen.findByRole("header", { name: "No teams yet" })).toBeTruthy();
  expect(screen.getByText("Teams appear here as they are created.")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Create a Team" })).toBeTruthy();
});

test("pressing a row opens the Team screen with its roster, the Captain marked", async () => {
  const { screen, t } = await renderAt("/teams", {
    as: "user_fresh",
    seed: (t) => seedSpectator(t),
  });

  fireEvent.press(await screen.findByRole("link", { name: /Night Owls/ }));

  const teamId = await nightOwlsOf(t);
  await waitFor(() => expect(screen.getPathname()).toBe(`/teams/${teamId}`));
  await expectNightOwlsRoster(screen, t);
  // The pushed header is native: under jest it is only its config's props.
  expect(
    screen.UNSAFE_queryAllByProps({ title: "Team", hidden: false, hideBackButton: false }),
  ).not.toHaveLength(0);
  expect(router.canGoBack()).toBe(true);
});

test("a Team of another Competition is not found on the Team screen", async () => {
  let otherTeamId: Id<"teams"> | undefined;
  const { screen } = await renderAt("/", {
    as: "user_fresh",
    seed: async (t) => {
      await seedSpectator(t);
      const y2025 = await seedSeason(t, "2025", "ended");
      otherTeamId = (await t.run((ctx) => ctx.db.query("teams").collect())).find(
        (row) => row.competitionId === y2025,
      )?._id;
    },
  });

  expect(await screen.findByRole("header", { name: "Urban Legends 2026" })).toBeTruthy();
  act(() => router.push({ pathname: "/teams/[teamId]", params: { teamId: otherTeamId! } }));

  expect(await screen.findByRole("header", { name: "Page not found" })).toBeTruthy();
});

test("Create a Team is a sheet with a name and the two join policies, Open by default", async () => {
  const { screen } = await renderAt("/teams/new", {
    as: "user_fresh",
    seed: (t) => seedSpectator(t),
  });

  expect(await screen.findByRole("heading", { name: "New team" })).toBeTruthy();
  expect(screen.getByLabelText("Name")).toBeTruthy();
  expect(screen.getByLabelText("Who can join").props.role).toBe("radiogroup");
  const open = screen.getByRole("radio", { name: "Open" });
  expectTarget(open);
  expect(open.props.accessibilityHint).toBe(
    "Anyone can ask to join, and the Captain accepts or rejects each request.",
  );
  expect(open.props.accessibilityState).toMatchObject({
    checked: true,
  });
  expect(screen.getByRole("radio", { name: /Invite only/ }).props.accessibilityState).toMatchObject(
    {
      checked: false,
    },
  );
});

test.each([
  ["a blank name", "   "],
  ["a 41-character name", "x".repeat(41)],
])("Create a Team refuses %s before sending anything", async (_, name) => {
  const { screen, t, mutation } = await renderAt("/teams/new", {
    as: "user_fresh",
    seed: (t) => seedSpectator(t),
  });

  fireEvent.changeText(await screen.findByLabelText("Name"), name);
  fireEvent.press(screen.getByRole("button", { name: "Create team" }));

  expect(await screen.findByText("A team name needs 1 to 40 characters.")).toBeTruthy();
  expect(screen.getByLabelText("Name").props.accessibilityHint).toContain(
    "A team name needs 1 to 40 characters.",
  );
  const sent = mutation.mock.calls.map(([reference]) => getFunctionName(reference));
  expect(sent).not.toContain(getFunctionName(api.teams.create));
  expect(await act(() => t.run((ctx) => ctx.db.query("teams").collect()))).toHaveLength(2);
  expect(screen.getPathname()).toBe("/teams/new");
});

test("creating a Team makes the creator its Captain and opens My Team", async () => {
  const { screen, t } = await renderAt("/teams", {
    as: "user_fresh",
    seed: (t) => seedSpectator(t),
  });

  fireEvent.press(await screen.findByRole("link", { name: "Create a Team" }));
  await waitFor(() => expect(screen.getPathname()).toBe("/teams/new"));
  fireEvent.changeText(await screen.findByLabelText("Name"), "  Zebras  ");
  fireEvent.press(screen.getByRole("radio", { name: /Invite only/ }));
  fireEvent.press(screen.getByRole("button", { name: "Create team" }));

  await waitFor(() => expect(screen.getPathname()).toBe("/team"));
  const [zebras] = await teamsNamed(t, "Zebras");
  expect(zebras?.joinPolicy).toBe("closed");
  const creatorId = await act(() => userIdOf(t, "user_fresh"));
  const stints = await act(() =>
    t.run((ctx) =>
      ctx.db
        .query("teamMembers")
        .withIndex("by_team", (q) => q.eq("teamId", zebras!._id))
        .collect(),
    ),
  );
  expect(stints.map(({ userId, role }) => ({ userId, role }))).toEqual([
    { userId: creatorId, role: "captain" },
  ]);

  expect(await screen.findByRole("header", { name: "Zebras" })).toBeTruthy();
  expect(screen.getByText("1 / 5")).toBeTruthy();
  expect(screen.getByText("Invite only")).toBeTruthy();
  const row = screen.getByTestId(`roster-${creatorId}`);
  expect(within(row).getByLabelText("Frankie")).toBeTruthy();
  expect(within(row).getByText("Captain")).toBeTruthy();

  await waitFor(() => expect(queryTab(screen, "Teams")).toBeNull());
  expect(queryTab(screen, "My Team")).not.toBeNull();
  expect(queryTab(screen, "Entries")).not.toBeNull();
  expect(screen.getPathname()).toBe("/team");
});

test("Cancel closes Create a Team without creating anything", async () => {
  const { screen, t } = await renderAt("/teams", {
    as: "user_fresh",
    seed: (t) => seedSpectator(t),
  });

  fireEvent.press(await screen.findByRole("link", { name: "Create a Team" }));
  fireEvent.changeText(await screen.findByLabelText("Name"), "Zebras");
  const cancel = screen.getByRole("button", { name: "Cancel" });
  expectTarget(cancel);
  fireEvent.press(cancel);

  await waitFor(() => expect(screen.getPathname()).toBe("/teams"));
  expect(await teamsNamed(t, "Zebras")).toHaveLength(0);
});

test("a name another Team holds is refused inline above the submit button", async () => {
  const { screen } = await renderAt("/teams/new", {
    as: "user_fresh",
    seed: (t) => seedSpectator(t),
  });

  fireEvent.changeText(await screen.findByLabelText("Name"), "night owls");
  fireEvent.press(screen.getByRole("button", { name: "Create team" }));

  expect(
    within(await screen.findByRole("alert")).getByText("That name is already taken."),
  ).toBeTruthy();
  expect(screen.getPathname()).toBe("/teams/new");
});

test("My Team shows a Player's Team and its roster, the Captain marked", async () => {
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_member",
    seed: (t) => seedNamedSeason(t, "active"),
  });

  await expectNightOwlsRoster(screen, t);
});

test.each([
  ["user_2026_member", "Member"],
  ["user_2026_captain", "Captain"],
])("Home shows %s their Team, as %s, linking to My Team", async (as, role) => {
  const { screen } = await renderAt("/", { as, seed: (t) => seedNamedSeason(t, "active") });

  expect(await screen.findByText("Night Owls")).toBeTruthy();
  expect(screen.getByText("2 / 5")).toBeTruthy();
  expect(screen.getByText(role)).toBeTruthy();
  fireEvent.press(screen.getByRole("link", { name: "Open team" }));
  await waitFor(() => expect(screen.getPathname()).toBe("/team"));
});

test("Home offers a Spectator in registration a way to create or join a Team", async () => {
  const { screen } = await renderAt("/", { as: "user_fresh", seed: (t) => seedSpectator(t) });

  expect(await screen.findByText("Join the competition")).toBeTruthy();
  fireEvent.press(screen.getByRole("link", { name: "Create a Team" }));
  await waitFor(() => expect(screen.getPathname()).toBe("/teams/new"));
});

test("Home's Browse Teams opens the Teams tab", async () => {
  const { screen } = await renderAt("/", { as: "user_fresh", seed: (t) => seedSpectator(t) });

  fireEvent.press(await screen.findByRole("link", { name: "Browse Teams" }));
  await waitFor(() => expect(screen.getPathname()).toBe("/teams"));
});

test("Home tells a Spectator after registration that they are following", async () => {
  const { screen } = await renderAt("/", {
    as: "user_fresh",
    seed: (t) => seedSpectator(t, "active"),
  });

  expect(
    await screen.findByText("Registration is closed: you are following this competition."),
  ).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Create a Team" })).toBeNull();
});
