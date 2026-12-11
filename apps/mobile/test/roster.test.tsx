import { expect, test } from "@jest/globals";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { getFunctionName } from "convex/server";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { expectDisabledWithReason } from "./a11y";
import { renderAt } from "./renderAt";
import { nameUser, remember, seedSeason, seedTeam, seedUser, userIdOf } from "./seed";
import { queryTab } from "./shell";

// The 2026 fixture's Night Owls is open, with `user_2026_captain` (Casey) and
// `user_2026_member` (Morgan) on its roster, a `teamSize.min` of 3 and a max of
// 5. Every call through `t` re-runs the screen's live queries, so a read after
// render goes through act() to keep those re-renders inside the test.

type Screen = Awaited<ReturnType<typeof renderAt>>["screen"];
type Mutation = Awaited<ReturnType<typeof renderAt>>["mutation"];

async function seedNamedSeason(
  t: TestBackend,
  status: "registration" | "active" | "ended" = "active",
) {
  const competitionId = await seedSeason(t, "2026", status);
  await nameUser(t, "user_2026_captain", "Casey");
  await nameUser(t, "user_2026_member", "Morgan");
  await remember(competitionId);
  return competitionId;
}

// Night Owls' season plus a closed Team 'Aardvarks' whose Captain Avery is alone on it.
async function seedAardvarks(t: TestBackend) {
  const competitionId = await seedNamedSeason(t);
  const captainId = await seedUser(t, "user_aardvark", { firstName: "Avery" });
  return seedTeam(t, competitionId, { name: "Aardvarks", joinPolicy: "closed", captainId });
}

function nightOwls(t: TestBackend) {
  return act(() =>
    t.run(async (ctx) => {
      const team = (await ctx.db.query("teams").collect()).find((row) => row.name === "Night Owls");
      if (team === undefined) throw new Error("the fixture wrote no Night Owls");
      return team;
    }),
  );
}

function stintOf(t: TestBackend, teamId: Id<"teams">, userId: Id<"users">) {
  return act(() =>
    t.run(async (ctx) =>
      (
        await ctx.db
          .query("teamMembers")
          .withIndex("by_team", (q) => q.eq("teamId", teamId))
          .collect()
      ).find((row) => row.userId === userId),
    ),
  );
}

function liveCaptains(t: TestBackend, teamId: Id<"teams">) {
  return act(() =>
    t.run(async (ctx) =>
      (
        await ctx.db
          .query("teamMembers")
          .withIndex("by_team", (q) => q.eq("teamId", teamId))
          .collect()
      )
        .filter((row) => row.leftAt === undefined && row.role === "captain")
        .map((row) => row.userId),
    ),
  );
}

function sent(mutation: Mutation) {
  return mutation.mock.calls.map(([reference]) => getFunctionName(reference));
}

async function rosterRow(screen: Screen, t: TestBackend, clerkUserId: string) {
  const userId = await act(() => userIdOf(t, clerkUserId));
  return within(await screen.findByTestId(`roster-${userId}`));
}

// The sheet's confirm button shares its label with the control that opened it:
// once the sheet's header shows, the confirm is the last match.
async function confirmSheet(screen: Screen, title: string, body: string, confirm: string) {
  expect(await screen.findByRole("heading", { name: title })).toBeTruthy();
  expect(screen.getByText(body)).toBeTruthy();
  fireEvent.press(screen.getAllByRole("button", { name: confirm }).at(-1)!);
}

async function expectHome(screen: Screen) {
  await waitFor(() => expect(screen.getPathname()).toBe("/"));
  expect(await screen.findByRole("header", { name: "Urban Legends 2026" })).toBeTruthy();
  await waitFor(() => expect(queryTab(screen, "My Team")).toBeNull());
  expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
}

// --- Leave ---

test("a member leaves their Team after confirming, and lands on Home", async () => {
  const { screen, t, mutation } = await renderAt("/team", {
    as: "user_2026_member",
    seed: (t) => seedNamedSeason(t),
  });

  const leave = await screen.findByRole("button", { name: "Leave team" });
  expect(leave.props.accessibilityState?.disabled).toBeFalsy();
  fireEvent.press(leave);
  await confirmSheet(
    screen,
    "Leave Night Owls?",
    "You stop being a member of this Team.",
    "Leave team",
  );

  await expectHome(screen);
  expect(sent(mutation)).toContain(getFunctionName(api.teams.leave));
  const team = await nightOwls(t);
  const stint = await stintOf(t, team._id, await act(() => userIdOf(t, "user_2026_member")));
  expect(stint?.leftAt).toBeDefined();
});

test("a Captain with others on the Team must transfer captaincy before leaving", async () => {
  const { screen, mutation } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: (t) => seedNamedSeason(t),
  });

  const leave = await screen.findByRole("button", { name: "Leave team" });
  expectDisabledWithReason(leave, "Transfer captaincy first");
  expect(screen.getByText("Transfer captaincy first")).toBeTruthy();

  fireEvent.press(leave);
  expect(screen.queryByRole("heading", { name: "Leave Night Owls?" })).toBeNull();
  expect(sent(mutation)).not.toContain(getFunctionName(api.teams.leave));
});

test("a Captain alone on the Team leaves and disbands it, and lands on Home", async () => {
  let teamId: Id<"teams"> | undefined;
  const { screen, t } = await renderAt("/team", {
    as: "user_aardvark",
    seed: async (t) => {
      teamId = await seedAardvarks(t);
    },
  });

  fireEvent.press(await screen.findByRole("button", { name: "Leave and disband" }));
  await confirmSheet(
    screen,
    "Leave and disband Aardvarks?",
    "You're its only member, so leaving deletes the Team and frees its name.",
    "Leave and disband",
  );

  await expectHome(screen);
  const team = await act(() => t.run((ctx) => ctx.db.get(teamId!)));
  expect(team?.deletedAt).toBeDefined();
  expect(team?.deletedBy).toBe(await act(() => userIdOf(t, "user_aardvark")));
});

// --- The Captain's roster actions ---

test("the Captain transfers captaincy to a member, and the actions leave with it", async () => {
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: (t) => seedNamedSeason(t),
  });

  const morgan = await rosterRow(screen, t, "user_2026_member");
  const casey = await rosterRow(screen, t, "user_2026_captain");
  expect(morgan.getByRole("button", { name: "Remove" })).toBeTruthy();
  expect(casey.queryByRole("button", { name: "Transfer captaincy" })).toBeNull();
  expect(casey.queryByRole("button", { name: "Remove" })).toBeNull();

  fireEvent.press(morgan.getByRole("button", { name: "Transfer captaincy" }));
  await confirmSheet(
    screen,
    "Make Morgan the Captain?",
    "You stay on the Team as a member.",
    "Transfer captaincy",
  );

  await waitFor(() => expect(morgan.queryByText("Captain")).not.toBeNull());
  expect(casey.queryByText("Captain")).toBeNull();
  const team = await nightOwls(t);
  expect(await liveCaptains(t, team._id)).toEqual([
    await act(() => userIdOf(t, "user_2026_member")),
  ]);
  await waitFor(() =>
    expect(screen.queryByRole("button", { name: "Transfer captaincy" })).toBeNull(),
  );
  expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Edit team" })).toBeNull();
});

test("the Captain removes a member, who leaves the roster", async () => {
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: (t) => seedNamedSeason(t),
  });

  const morgan = await rosterRow(screen, t, "user_2026_member");
  fireEvent.press(morgan.getByRole("button", { name: "Remove" }));
  await confirmSheet(
    screen,
    "Remove Morgan from the Team?",
    "They stop being a member and are told they were removed.",
    "Remove",
  );

  const memberId = await act(() => userIdOf(t, "user_2026_member"));
  await waitFor(() => expect(screen.queryByTestId(`roster-${memberId}`)).toBeNull());
  expect(screen.getByText("1 / 5")).toBeTruthy();
  const team = await nightOwls(t);
  expect((await stintOf(t, team._id, memberId))?.leftAt).toBeDefined();
});

test("a member sees no Captain's actions on My Team", async () => {
  const { screen } = await renderAt("/team", {
    as: "user_2026_member",
    seed: (t) => seedNamedSeason(t),
  });

  expect(await screen.findByRole("button", { name: "Leave team" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Transfer captaincy" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Edit team" })).toBeNull();
});

test("a member removed from another client is taken to Home", async () => {
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_member",
    seed: (t) => seedNamedSeason(t),
  });

  expect(await screen.findByRole("header", { name: "Night Owls" })).toBeTruthy();
  const team = await nightOwls(t);
  const memberId = await act(() => userIdOf(t, "user_2026_member"));
  await act(() =>
    t.withIdentity({ subject: "user_2026_captain" }).mutation(api.teams.removeMember, {
      teamId: team._id,
      userId: memberId,
    }),
  );

  await expectHome(screen);
});

// --- Edit Team ---

test("the Captain edits the Team's name and join policy", async () => {
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: (t) => seedNamedSeason(t),
  });

  fireEvent.press(await screen.findByRole("link", { name: "Edit team" }));
  await waitFor(() => expect(screen.getPathname()).toBe("/team/edit"));
  expect(await screen.findByRole("heading", { name: "Edit team" })).toBeTruthy();
  const name = screen.getByLabelText("Name");
  expect(name.props.value).toBe("Night Owls");
  expect(screen.getByRole("radio", { name: /Open/ }).props.accessibilityState).toMatchObject({
    checked: true,
  });

  fireEvent.changeText(name, "Night Hawks");
  fireEvent.press(screen.getByRole("radio", { name: /Invite only/ }));
  fireEvent.press(screen.getByRole("button", { name: "Save" }));

  await waitFor(() => expect(screen.getPathname()).toBe("/team"));
  expect(await screen.findByRole("header", { name: "Night Hawks" })).toBeTruthy();
  expect(screen.getByText("Invite only")).toBeTruthy();
  const team = await act(() =>
    t.run(async (ctx) =>
      (await ctx.db.query("teams").collect()).find((row) => row.name === "Night Hawks"),
    ),
  );
  expect(team?.joinPolicy).toBe("closed");
});

test.each([
  ["a blank name", "   "],
  ["a 41-character name", "x".repeat(41)],
])("Edit Team refuses %s before sending anything", async (_, value) => {
  const { screen, mutation } = await renderAt("/team/edit", {
    as: "user_2026_captain",
    seed: (t) => seedNamedSeason(t),
  });

  fireEvent.changeText(await screen.findByLabelText("Name"), value);
  fireEvent.press(screen.getByRole("button", { name: "Save" }));

  expect(await screen.findByText("A team name needs 1 to 40 characters.")).toBeTruthy();
  expect(screen.getByLabelText("Name").props.accessibilityHint).toContain(
    "A team name needs 1 to 40 characters.",
  );
  expect(sent(mutation)).not.toContain(getFunctionName(api.teams.update));
  expect(screen.getPathname()).toBe("/team/edit");
});

test("a name another Team holds is refused inline above Save", async () => {
  const { screen } = await renderAt("/team/edit", {
    as: "user_2026_captain",
    seed: (t) => seedAardvarks(t),
  });

  fireEvent.changeText(await screen.findByLabelText("Name"), "aardvarks");
  fireEvent.press(screen.getByRole("button", { name: "Save" }));

  expect(await screen.findByText("That name is already taken.")).toBeTruthy();
  expect(screen.getPathname()).toBe("/team/edit");
});

// --- Below the minimum, and after the Competition ends ---

test.each(["registration", "active"] as const)(
  "My Team says a Team is below the minimum during %s",
  async (status) => {
    const { screen } = await renderAt("/team", {
      as: "user_2026_member",
      seed: (t) => seedNamedSeason(t, status),
    });

    expect(await screen.findByText("Below the minimum of 3: 1 more needed")).toBeTruthy();
  },
);

test("once the Competition has ended, My Team shows the roster and no actions", async () => {
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: (t) => seedNamedSeason(t, "ended"),
  });

  expect(await screen.findByRole("header", { name: "Night Owls" })).toBeTruthy();
  expect(await rosterRow(screen, t, "user_2026_member")).toBeTruthy();
  expect(screen.queryByText("Below the minimum of 3: 1 more needed")).toBeNull();
  for (const name of ["Leave team", "Leave and disband", "Transfer captaincy", "Remove"]) {
    expect(screen.queryByRole("button", { name })).toBeNull();
  }
  expect(screen.queryByRole("link", { name: "Edit team" })).toBeNull();
});
