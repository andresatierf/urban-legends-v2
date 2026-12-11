import { beforeEach, expect, jest, test } from "@jest/globals";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { getFunctionName } from "convex/server";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { ScrollView } from "react-native";
import { expectDisabledWithReason, expectTarget } from "./a11y";
import { renderAt } from "./renderAt";
import {
  inviteUser,
  nameUser,
  rejectRequest,
  remember,
  requestToJoin,
  seedSeason,
  seedTeam,
  seedUser,
  userIdOf,
} from "./seed";

// The 2026 fixture's Night Owls is open, with `user_2026_captain` (Casey) and
// `user_2026_member` (Morgan) on its roster and a `teamSize.max` of 5. It also
// holds a request and an invite whose `expiresAt` has passed on the real clock:
// they still count, but accepting one is refused, so every flow here seeds its
// own rows through the real mutations and looks inside a row's testID. Every
// call through `t` re-runs the screen's live queries, so a read after render
// goes through act() to keep those re-renders inside the test.

type Screen = Awaited<ReturnType<typeof renderAt>>["screen"];

const scrollTo = jest.mocked(ScrollView.prototype.scrollTo);

async function seedNamedSeason(t: TestBackend, status: "registration" | "active") {
  const competitionId = await seedSeason(t, "2026", status);
  await nameUser(t, "user_2026_captain", "Casey");
  await nameUser(t, "user_2026_member", "Morgan");
  return competitionId;
}

// A Spectator Frankie, plus a closed Team 'Aardvarks' led by Avery, which sorts before Night Owls.
async function seedSpectator(t: TestBackend, status: "registration" | "active" = "registration") {
  const competitionId = await seedNamedSeason(t, status);
  await seedUser(t, "user_fresh", { firstName: "Frankie" });
  const captainId = await seedUser(t, "user_aardvark", { firstName: "Avery" });
  await seedTeam(t, competitionId, { name: "Aardvarks", joinPolicy: "closed", captainId });
  // A Spectator opens on a Competition in registration only, unless it is remembered.
  await remember(competitionId);
  return competitionId;
}

function teamNamed(t: TestBackend, name: string) {
  return act(() =>
    t.run(async (ctx) => {
      const team = (await ctx.db.query("teams").collect()).find((row) => row.name === name);
      if (team === undefined) throw new Error(`no Team ${name}`);
      return team._id;
    }),
  );
}

// An open Team 'Beavers' led by Blair, which sorts between Aardvarks and Night Owls.
async function seedBeavers(t: TestBackend, competitionId: Id<"competitions">, members = 0) {
  const captainId = await seedUser(t, "user_beaver", { firstName: "Blair" });
  const memberIds: Id<"users">[] = [];
  for (let index = 0; index < members; index++)
    memberIds.push(await seedUser(t, `user_beaver_${index}`));
  return seedTeam(t, competitionId, { name: "Beavers", joinPolicy: "open", captainId, memberIds });
}

function joinRequest(t: TestBackend, joinRequestId: Id<"joinRequests">) {
  return act(() => t.run((ctx) => ctx.db.get(joinRequestId)));
}

function stintsOf(t: TestBackend, userId: Id<"users">) {
  return act(() =>
    t.run(async (ctx) =>
      (await ctx.db.query("teamMembers").collect())
        .filter((row) => row.userId === userId && row.leftAt === undefined)
        .map(({ teamId, role }) => ({ teamId, role })),
    ),
  );
}

// A Team's row link on the Teams tab, which holds what describes the Team.
async function teamRow(screen: Screen, name: string) {
  return within(await screen.findByRole("link", { name: new RegExp(`^${name},`) }));
}

beforeEach(() => {
  scrollTo.mockClear();
});

// --- Teams tab ---

test("the Teams tab offers a Spectator Request to join, named by the Team, on an open Team with room", async () => {
  const { screen } = await renderAt("/teams", { as: "user_fresh", seed: (t) => seedSpectator(t) });

  const request = await screen.findByRole("button", { name: "Request to join Night Owls" });
  expect(within(request).getByText("Request to join")).toBeTruthy();
  expectTarget(request);
});

test("a closed Team shows its Invite only label once and no Request to join", async () => {
  const { screen } = await renderAt("/teams", { as: "user_fresh", seed: (t) => seedSpectator(t) });

  const row = await teamRow(screen, "Aardvarks");
  expect(row.getAllByText(/Invite only/)).toHaveLength(1);
  expect(screen.queryByRole("button", { name: "Request to join Aardvarks" })).toBeNull();
});

test("a Team the Spectator has asked to join shows Requested and Cancel request", async () => {
  const { screen } = await renderAt("/teams", {
    as: "user_fresh",
    seed: async (t) => {
      await seedSpectator(t);
      await requestToJoin(t, "user_fresh", await teamNamed(t, "Night Owls"));
    },
  });

  expect(await screen.findByRole("button", { name: "Cancel request to Night Owls" })).toBeTruthy();
  expect(screen.getByText("Requested")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Request to join Night Owls" })).toBeNull();
});

test("a Team that invited the Spectator shows its message with Accept and Decline", async () => {
  const { screen } = await renderAt("/teams", {
    as: "user_fresh",
    seed: async (t) => {
      await seedSpectator(t);
      const teamId = await teamNamed(t, "Night Owls");
      await inviteUser(
        t,
        "user_2026_captain",
        teamId,
        await userIdOf(t, "user_fresh"),
        "Come run with us",
      );
    },
  });

  expect(await screen.findByText("Come run with us")).toBeTruthy();
  const accept = screen.getByRole("button", { name: "Accept invite from Night Owls" });
  expect(within(accept).getByText("Accept")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Decline invite from Night Owls" })).toBeTruthy();
});

test("a Team that rejected the Spectator's request shows Rejected and no Request to join", async () => {
  const { screen } = await renderAt("/teams", {
    as: "user_fresh",
    seed: async (t) => {
      await seedSpectator(t);
      const joinRequestId = await requestToJoin(t, "user_fresh", await teamNamed(t, "Night Owls"));
      await rejectRequest(t, "user_2026_captain", joinRequestId);
    },
  });

  const row = await teamRow(screen, "Night Owls");
  expect(row.getByText(/Rejected/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Request to join Night Owls" })).toBeNull();
});

test("a full open Team shows Full and no Request to join", async () => {
  const { screen } = await renderAt("/teams", {
    as: "user_fresh",
    seed: async (t) => seedBeavers(t, await seedSpectator(t), 4),
  });

  const row = await teamRow(screen, "Beavers");
  expect(row.getByText(/5 \/ 5/)).toBeTruthy();
  expect(row.getByText(/Full/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Request to join Beavers" })).toBeNull();
});

test("once registration has closed, no row offers a way to join", async () => {
  const { screen } = await renderAt("/teams", {
    as: "user_fresh",
    seed: async (t) => {
      const competitionId = await seedSpectator(t);
      await requestToJoin(t, "user_fresh", await teamNamed(t, "Night Owls"));
      const captainId = await seedUser(t, "user_beaver", { firstName: "Blair" });
      const beavers = await seedTeam(t, competitionId, {
        name: "Beavers",
        joinPolicy: "open",
        captainId,
      });
      await inviteUser(t, "user_beaver", beavers, await userIdOf(t, "user_fresh"));
      await seedTeam(t, competitionId, {
        name: "Crows",
        joinPolicy: "open",
        captainId: await seedUser(t, "user_crow"),
      });
      await t.run((ctx) => ctx.db.patch(competitionId, { status: "active" }));
    },
  });

  expect(await screen.findByRole("link", { name: /^Crows/ })).toBeTruthy();
  for (const name of [
    "Request to join Night Owls",
    "Cancel request to Night Owls",
    "Accept invite from Beavers",
    "Decline invite from Beavers",
    "Request to join Crows",
  ]) {
    expect(screen.queryByRole("button", { name })).toBeNull();
  }
});

test("Request to join opens a sheet whose Send request writes the request and flips the row", async () => {
  const { screen, t } = await renderAt("/teams", {
    as: "user_fresh",
    seed: (t) => seedSpectator(t),
  });

  fireEvent.press(await screen.findByRole("button", { name: "Request to join Night Owls" }));
  expect(await screen.findByRole("heading", { name: "Request to join Night Owls" })).toBeTruthy();
  fireEvent.changeText(screen.getByLabelText("Message (optional)"), "Hi");
  fireEvent.press(screen.getByRole("button", { name: "Send request" }));

  expect(await screen.findByText("Requested")).toBeTruthy();
  expect(screen.queryByLabelText("Message (optional)")).toBeNull();
  const teamId = await teamNamed(t, "Night Owls");
  const userId = await act(() => userIdOf(t, "user_fresh"));
  const rows = await act(() =>
    t.run(async (ctx) =>
      (await ctx.db.query("joinRequests").collect()).filter(
        (r) => r.userId === userId && r.teamId === teamId,
      ),
    ),
  );
  expect(rows).toEqual([
    expect.objectContaining({ initiator: "user", status: "pending", message: "Hi" }),
  ]);
});

test("Cancel request withdraws the request and offers Request to join again", async () => {
  let joinRequestId: Id<"joinRequests"> | undefined;
  const { screen, t } = await renderAt("/teams", {
    as: "user_fresh",
    seed: async (t) => {
      await seedSpectator(t);
      joinRequestId = await requestToJoin(t, "user_fresh", await teamNamed(t, "Night Owls"));
    },
  });

  fireEvent.press(await screen.findByRole("button", { name: "Cancel request to Night Owls" }));

  expect(await screen.findByRole("button", { name: "Request to join Night Owls" })).toBeTruthy();
  expect((await joinRequest(t, joinRequestId!))?.status).toBe("cancelled");
});

test("accepting an invite on the Teams tab puts the Spectator on the Team and opens My Team", async () => {
  const { screen, t } = await renderAt("/teams", {
    as: "user_fresh",
    seed: async (t) => {
      await seedSpectator(t);
      const teamId = await teamNamed(t, "Night Owls");
      await inviteUser(t, "user_2026_captain", teamId, await userIdOf(t, "user_fresh"));
    },
  });

  fireEvent.press(await screen.findByRole("button", { name: "Accept invite from Night Owls" }));

  await waitFor(() => expect(screen.getPathname()).toBe("/team"));
  const teamId = await teamNamed(t, "Night Owls");
  expect(await stintsOf(t, await act(() => userIdOf(t, "user_fresh")))).toEqual([
    { teamId, role: "member" },
  ]);
});

test("?invite= selects the invited row and scrolls to it once laid out", async () => {
  const { screen } = await renderAt((joinRequestId) => `/teams?invite=${joinRequestId}`, {
    as: "user_fresh",
    seed: async (t) => {
      await seedSpectator(t);
      const teamId = await teamNamed(t, "Night Owls");
      return inviteUser(t, "user_2026_captain", teamId, await userIdOf(t, "user_fresh"));
    },
  });

  const nightOwls = await screen.findByRole("link", { name: /^Night Owls,/ });
  const aardvarks = screen.getByRole("link", { name: /^Aardvarks,/ });
  expect(nightOwls.props.accessibilityState).toMatchObject({ selected: true });
  expect(aardvarks.props.accessibilityState?.selected).toBeFalsy();

  fireEvent(nightOwls, "layout", {
    nativeEvent: { layout: { x: 0, y: 480, width: 320, height: 120 } },
  });
  expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ y: 480 }));
});

// --- Home ---

// Frankie invited by Night Owls with a request pending to Beavers.
async function seedInvitedAndRequesting(t: TestBackend) {
  const competitionId = await seedSpectator(t);
  const beavers = await seedBeavers(t, competitionId);
  const frankieId = await userIdOf(t, "user_fresh");
  const invite = await inviteUser(
    t,
    "user_2026_captain",
    await teamNamed(t, "Night Owls"),
    frankieId,
  );
  const request = await requestToJoin(t, "user_fresh", beavers);
  return { invite, request };
}

test("Home shows a Spectator their invites and requests beside Create and Browse", async () => {
  let ids: { invite: Id<"joinRequests">; request: Id<"joinRequests"> } | undefined;
  const { screen } = await renderAt("/", {
    as: "user_fresh",
    seed: async (t) => (ids = await seedInvitedAndRequesting(t)),
  });

  expect(await screen.findByText("Your invites")).toBeTruthy();
  const invite = within(screen.getByTestId(`invite-${ids!.invite}`));
  expect(invite.getByText("Night Owls")).toBeTruthy();
  expect(invite.getByRole("button", { name: "Accept" })).toBeTruthy();
  expect(invite.getByRole("button", { name: "Decline" })).toBeTruthy();
  expect(screen.getByText("Your requests")).toBeTruthy();
  const request = within(screen.getByTestId(`request-${ids!.request}`));
  expect(request.getByText("Beavers")).toBeTruthy();
  expect(request.getByRole("button", { name: "Cancel request" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Create a Team" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Browse Teams" })).toBeTruthy();
});

test("Home shows no invite or request headings when there are none", async () => {
  const { screen } = await renderAt("/", { as: "user_fresh", seed: (t) => seedSpectator(t) });

  expect(await screen.findByText("Join the competition")).toBeTruthy();
  expect(screen.queryByText("Your invites")).toBeNull();
  expect(screen.queryByText("Your requests")).toBeNull();
});

test("accepting an invite on Home swaps the join block for the Team card", async () => {
  let ids: { invite: Id<"joinRequests">; request: Id<"joinRequests"> } | undefined;
  const { screen, t } = await renderAt("/", {
    as: "user_fresh",
    seed: async (t) => (ids = await seedInvitedAndRequesting(t)),
  });

  const invite = within(await screen.findByTestId(`invite-${ids!.invite}`));
  fireEvent.press(invite.getByRole("button", { name: "Accept" }));

  expect(await screen.findByText("3 / 5")).toBeTruthy();
  expect(screen.getByText("Night Owls")).toBeTruthy();
  expect(screen.getByText("Member")).toBeTruthy();
  expect(screen.queryByText("Join the competition")).toBeNull();
  expect(screen.getPathname()).toBe("/");
  const teamId = await teamNamed(t, "Night Owls");
  expect(await stintsOf(t, await act(() => userIdOf(t, "user_fresh")))).toEqual([
    { teamId, role: "member" },
  ]);
});

test("declining an invite on Home rejects it and drops it from the block", async () => {
  let ids: { invite: Id<"joinRequests">; request: Id<"joinRequests"> } | undefined;
  const { screen, t } = await renderAt("/", {
    as: "user_fresh",
    seed: async (t) => (ids = await seedInvitedAndRequesting(t)),
  });

  const invite = within(await screen.findByTestId(`invite-${ids!.invite}`));
  fireEvent.press(invite.getByRole("button", { name: "Decline" }));

  await waitFor(() => expect(screen.queryByTestId(`invite-${ids!.invite}`)).toBeNull());
  expect(screen.queryByText("Your invites")).toBeNull();
  expect(screen.getByTestId(`request-${ids!.request}`)).toBeTruthy();
  expect((await joinRequest(t, ids!.invite))?.status).toBe("rejected");
});

test("Home shows a Captain a Needs you card counting pending join requests, linking to My Team", async () => {
  const { screen } = await renderAt("/", {
    as: "user_2026_captain",
    seed: async (t) => {
      await seedSpectator(t);
      await requestToJoin(t, "user_fresh", await teamNamed(t, "Night Owls"));
    },
  });

  expect(await screen.findByText("Needs you")).toBeTruthy();
  fireEvent.press(screen.getByRole("link", { name: "2 pending join requests" }));
  await waitFor(() => expect(screen.getPathname()).toBe("/team"));
});

test("Home shows a member no Needs you card", async () => {
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: (t) => seedNamedSeason(t, "registration"),
  });

  expect(await screen.findByText("Night Owls")).toBeTruthy();
  expect(screen.queryByText("Needs you")).toBeNull();
});

// --- My Team, as the Captain ---

test("the Captain accepts a join request on My Team, and the requester joins the roster", async () => {
  let joinRequestId: Id<"joinRequests"> | undefined;
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: async (t) => {
      await seedSpectator(t);
      joinRequestId = await requestToJoin(
        t,
        "user_fresh",
        await teamNamed(t, "Night Owls"),
        "Let me in",
      );
    },
  });

  const request = within(await screen.findByTestId(`request-${joinRequestId}`));
  expect(request.getByLabelText("Frankie")).toBeTruthy();
  expect(request.getByText("Let me in")).toBeTruthy();
  fireEvent.press(request.getByRole("button", { name: "Accept" }));

  const frankieId = await act(() => userIdOf(t, "user_fresh"));
  expect(await screen.findByTestId(`roster-${frankieId}`)).toBeTruthy();
  expect(screen.getByText("3 / 5")).toBeTruthy();
  expect(screen.queryByTestId(`request-${joinRequestId}`)).toBeNull();
  const teamId = await teamNamed(t, "Night Owls");
  expect(await stintsOf(t, frankieId)).toEqual([{ teamId, role: "member" }]);
});

test("the Captain rejects a join request on My Team", async () => {
  let joinRequestId: Id<"joinRequests"> | undefined;
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: async (t) => {
      await seedSpectator(t);
      joinRequestId = await requestToJoin(
        t,
        "user_fresh",
        await teamNamed(t, "Night Owls"),
        "Let me in",
      );
    },
  });

  const request = within(await screen.findByTestId(`request-${joinRequestId}`));
  fireEvent.press(request.getByRole("button", { name: "Reject" }));

  await waitFor(() => expect(screen.queryByTestId(`request-${joinRequestId}`)).toBeNull());
  expect((await joinRequest(t, joinRequestId!))?.status).toBe("rejected");
});

test("the Captain sees Sent invites on My Team and can cancel one", async () => {
  let joinRequestId: Id<"joinRequests"> | undefined;
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: async (t) => {
      await seedSpectator(t);
      const teamId = await teamNamed(t, "Night Owls");
      joinRequestId = await inviteUser(
        t,
        "user_2026_captain",
        teamId,
        await userIdOf(t, "user_fresh"),
      );
    },
  });

  expect(await screen.findByRole("header", { name: "Sent invites" })).toBeTruthy();
  const invite = within(screen.getByTestId(`invite-${joinRequestId}`));
  expect(invite.getByLabelText("Frankie")).toBeTruthy();
  fireEvent.press(invite.getByRole("button", { name: "Cancel invite" }));

  await waitFor(() => expect(screen.queryByTestId(`invite-${joinRequestId}`)).toBeNull());
  expect((await joinRequest(t, joinRequestId!))?.status).toBe("cancelled");
});

test("the Captain finds a Spectator in the Send invite sheet and invites them", async () => {
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: (t) => seedSpectator(t),
  });

  fireEvent.press(await screen.findByRole("button", { name: "Send invite" }));
  expect(await screen.findByLabelText("Search by name or email")).toBeTruthy();
  const send = () => screen.getAllByRole("button", { name: "Send invite" }).at(-1)!;
  expectDisabledWithReason(send(), "Pick someone to invite first.");

  fireEvent.changeText(screen.getByLabelText("Search by name or email"), "Frank");
  fireEvent.press(await screen.findByRole("radio", { name: "Frankie" }));
  expect(screen.getByRole("radio", { name: "Frankie" }).props.accessibilityState).toMatchObject({
    checked: true,
  });
  expect(send().props.accessibilityState?.disabled).toBeFalsy();
  fireEvent.changeText(screen.getByLabelText("Message (optional)"), "Join the owls");
  fireEvent.press(send());

  await waitFor(() => expect(screen.queryByLabelText("Search by name or email")).toBeNull());
  const frankieId = await act(() => userIdOf(t, "user_fresh"));
  const rows = await act(() =>
    t.run(async (ctx) =>
      (await ctx.db.query("joinRequests").collect()).filter((row) => row.userId === frankieId),
    ),
  );
  expect(rows).toEqual([
    expect.objectContaining({ initiator: "team", status: "pending", message: "Join the owls" }),
  ]);
  const invite = within(await screen.findByTestId(`invite-${rows[0]!._id}`));
  expect(invite.getByLabelText("Frankie")).toBeTruthy();
});

test("changing the search after a pick leaves the Send invite submit disabled", async () => {
  const { screen, mutation } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: (t) => seedSpectator(t),
  });

  fireEvent.press(await screen.findByRole("button", { name: "Send invite" }));
  const search = await screen.findByLabelText("Search by name or email");
  const send = () => screen.getAllByRole("button", { name: "Send invite" }).at(-1)!;
  fireEvent.changeText(search, "Frank");
  fireEvent.press(await screen.findByRole("radio", { name: "Frankie" }));
  expect(send().props.accessibilityState?.disabled).toBeFalsy();

  fireEvent.changeText(search, "zzzz");
  expect(await screen.findByText("No one to invite matches that.")).toBeTruthy();
  expectDisabledWithReason(send(), "Pick someone to invite first.");

  fireEvent.changeText(search, "");
  await waitFor(() => expect(screen.queryByText("No one to invite matches that.")).toBeNull());
  expectDisabledWithReason(send(), "Pick someone to invite first.");
  fireEvent.press(send());
  const sent = mutation.mock.calls.map(([reference]) => getFunctionName(reference));
  expect(sent).not.toContain(getFunctionName(api.joinRequests.invite));
});

test("the Send invite sheet says so when no one matches", async () => {
  const { screen } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: (t) => seedSpectator(t),
  });

  fireEvent.press(await screen.findByRole("button", { name: "Send invite" }));
  fireEvent.changeText(await screen.findByLabelText("Search by name or email"), "zzzz");

  expect(await screen.findByText("No one to invite matches that.")).toBeTruthy();
});

test("a member's My Team shows no Captain section", async () => {
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_member",
    seed: (t) => seedNamedSeason(t, "registration"),
  });

  expect(
    await screen.findByTestId(`roster-${await act(() => userIdOf(t, "user_2026_member"))}`),
  ).toBeTruthy();
  expect(screen.queryByText("Join requests")).toBeNull();
  expect(screen.queryByText("Sent invites")).toBeNull();
  expect(screen.queryByRole("button", { name: "Send invite" })).toBeNull();
});

test("accepting a request into a full Team is refused inside its row", async () => {
  let joinRequestId: Id<"joinRequests"> | undefined;
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: async (t) => {
      const competitionId = await seedSpectator(t);
      const teamId = await teamNamed(t, "Night Owls");
      joinRequestId = await requestToJoin(t, "user_fresh", teamId);
      // Filled after the request, which a full Team would have refused.
      const captainId = await userIdOf(t, "user_2026_captain");
      for (let index = 0; index < 3; index++) {
        const userId = await seedUser(t, `user_filler_${index}`);
        await t.run((ctx) =>
          ctx.db.insert("teamMembers", {
            teamId,
            userId,
            competitionId,
            role: "member",
            joinedAt: 10 + index,
            createdBy: captainId,
            updatedAt: 1,
          }),
        );
      }
    },
  });

  expect(await screen.findByText("5 / 5")).toBeTruthy();
  const request = within(await screen.findByTestId(`request-${joinRequestId}`));
  fireEvent.press(request.getByRole("button", { name: "Accept" }));

  expect(await request.findByText("That team is full.")).toBeTruthy();
  expect(await stintsOf(t, await act(() => userIdOf(t, "user_fresh")))).toEqual([]);
});

// The Captain's Team with a pending request, once registration has closed.
async function seedClosedCaptain(t: TestBackend) {
  const competitionId = await seedSpectator(t);
  await requestToJoin(t, "user_fresh", await teamNamed(t, "Night Owls"));
  await t.run((ctx) => ctx.db.patch(competitionId, { status: "active" }));
}

test("once registration has closed, the Captain's My Team shows no Captain section", async () => {
  const { screen, t } = await renderAt("/team", {
    as: "user_2026_captain",
    seed: seedClosedCaptain,
  });

  expect(
    await screen.findByTestId(`roster-${await act(() => userIdOf(t, "user_2026_captain"))}`),
  ).toBeTruthy();
  expect(screen.queryByText("Join requests")).toBeNull();
  expect(screen.queryByText("Sent invites")).toBeNull();
  expect(screen.queryByRole("button", { name: "Send invite" })).toBeNull();
});

test("once registration has closed, Home shows the Captain no Needs you card", async () => {
  const { screen } = await renderAt("/", { as: "user_2026_captain", seed: seedClosedCaptain });

  expect(await screen.findByText("Night Owls")).toBeTruthy();
  expect(screen.queryByText("Needs you")).toBeNull();
});
