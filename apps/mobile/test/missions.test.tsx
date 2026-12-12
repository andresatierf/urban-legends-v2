import { expect, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import type { CompetitionStatus } from "@urban-legends/domain";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { expectAnnounced, expectDisabledWithReason, expectTarget } from "./a11y";
import { renderAt } from "./renderAt";
import { nameUser, remember, seedClaim, seedMission, seedSeason, seedUser, userIdOf } from "./seed";

// The 2026 fixture's Night Owls has Casey (`user_2026_captain`, Captain) and
// Morgan (`user_2026_member`) on its roster, one approved 'Regular' Entry, and
// an approved claim on the fixture's one open Mission, "Climb every stair in
// the old town" (50 points, limit 1, ending 30 Nov 2026). The Competition runs
// in Europe/Lisbon. These tests add four Missions around it:
//
//   Bridge run    open,   ends 15 Oct, limit 3: Night Owls has an approved claim (one image)
//                                               and a rejected one
//   Harbour swim  open,   ends  1 Nov, limit 1: Night Owls has Morgan's pending claim, with a
//                                               note, the fixture Entry linked and two images
//   Museum night  closed, ends 30 Sep, unlimited
//   Secret draft  draft,  never shown

type Screen = Awaited<ReturnType<typeof renderAt>>["screen"];

type Seeded = {
  competitionId: Id<"competitions">;
  teamId: Id<"teams">;
  caseyId: Id<"users">;
  morganId: Id<"users">;
  entryId: Id<"entries">;
  fixtureMission: Id<"missions">;
  fixtureClaim: Id<"missionClaims">;
  bridge: Id<"missions">;
  bridgeApproved: Id<"missionClaims">;
  bridgeRejected: Id<"missionClaims">;
  harbour: Id<"missions">;
  harbourPending: Id<"missionClaims">;
  museum: Id<"missions">;
  draft: Id<"missions">;
};

const at = (month: number, day: number) => Date.UTC(2026, month - 1, day, 9);

function seeding(status: CompetitionStatus = "active") {
  return async (t: TestBackend): Promise<Seeded> => {
    const competitionId = await seedSeason(t, "2026", status);
    await nameUser(t, "user_2026_captain", "Casey");
    await nameUser(t, "user_2026_member", "Morgan");
    await seedUser(t, "user_fresh", { firstName: "Frankie" });
    await remember(competitionId);
    const caseyId = await userIdOf(t, "user_2026_captain");
    const morganId = await userIdOf(t, "user_2026_member");
    const { teamId, entryId, fixtureMission, fixtureClaim } = await t.run(async (ctx) => ({
      teamId: (await ctx.db.query("teams").collect()).find((row) => row.name === "Night Owls")!._id,
      entryId: (await ctx.db.query("entries").first())!._id,
      fixtureMission: (await ctx.db.query("missions").first())!._id,
      fixtureClaim: (await ctx.db.query("missionClaims").first())!._id,
    }));

    const bridge = await seedMission(t, competitionId, {
      title: "Bridge run",
      description: "Cross every bridge on foot, in one go.",
      startsAt: at(10, 1),
      endsAt: at(10, 15),
      points: 30,
      maxCompletionsPerTeam: 3,
      status: "open",
    });
    const bridgeApproved = await seedClaim(t, {
      missionId: bridge,
      teamId,
      createdBy: caseyId,
      status: "approved",
      evidence: 1,
    });
    const bridgeRejected = await seedClaim(t, {
      missionId: bridge,
      teamId,
      createdBy: morganId,
      status: "rejected",
      rejectionReason: "Only four bridges in the photos.",
    });
    const harbour = await seedMission(t, competitionId, {
      title: "Harbour swim",
      startsAt: at(10, 1),
      endsAt: at(11, 1),
      status: "open",
    });
    const harbourPending = await seedClaim(t, {
      missionId: harbour,
      teamId,
      createdBy: morganId,
      status: "pending",
      note: "We swam at dawn.",
      linkedEntryIds: [entryId],
      evidence: 2,
    });
    const museum = await seedMission(t, competitionId, {
      title: "Museum night",
      startsAt: at(9, 1),
      endsAt: at(9, 30),
      maxCompletionsPerTeam: null,
      status: "closed",
    });
    const draft = await seedMission(t, competitionId, {
      title: "Secret draft",
      startsAt: at(10, 1),
      endsAt: at(10, 2),
      status: "draft",
    });
    return {
      competitionId,
      teamId,
      caseyId,
      morganId,
      entryId,
      fixtureMission,
      fixtureClaim,
      bridge,
      bridgeApproved,
      bridgeRejected,
      harbour,
      harbourPending,
      museum,
      draft,
    };
  };
}

// The Missions tab's rows, by the summary each row link reads.
const MISSION_ROW = /^(Bridge run|Harbour swim|Climb every stair in the old town|Museum night),/;
const missionRows = (screen: Screen) => screen.queryAllByRole("link", { name: MISSION_ROW });
const labelsOf = (screen: Screen) =>
  missionRows(screen).map((row) => row.props.accessibilityLabel as string);

// --- Missions tab ---

test("as a Spectator, the Missions tab lists open Missions ending soonest first, then closed ones, with no Team state", async () => {
  const { screen } = await renderAt("/missions", { as: "user_fresh", seed: seeding() });

  expect(await screen.findByText("Museum night")).toBeTruthy();
  expect(missionRows(screen)).toHaveLength(4);
  expect(labelsOf(screen)).toEqual([
    expect.stringMatching(/^Bridge run, 30 points, Oct 1, 2026.*Oct 15, 2026.*, Open$/),
    expect.stringMatching(/^Harbour swim,.*, Open$/),
    expect.stringMatching(/^Climb every stair in the old town,.*, Open$/),
    expect.stringMatching(/^Museum night,.*, Closed$/),
  ]);
  expect(screen.queryByText("Secret draft")).toBeNull();

  const bridge = screen.getByRole("link", { name: /^Bridge run/ });
  expectTarget(bridge);
  expect(within(bridge).getByText("Bridge run")).toBeTruthy();
  expect(within(bridge).getByText("30 points")).toBeTruthy();
  expect(
    within(screen.getByRole("link", { name: /^Museum night/ })).getByText("Closed"),
  ).toBeTruthy();
  for (const state of ["Claimable", "Pending", "Completed", /left$/])
    expect(screen.queryByText(state)).toBeNull();
  expect(screen.getByText("Times in Europe/Lisbon")).toBeTruthy();
});

test("as a Player, each Mission row shows the Team's state: N left, Pending, Completed or Claimable", async () => {
  const { screen } = await renderAt("/missions", { as: "user_2026_member", seed: seeding() });

  expect(await screen.findByText("Museum night")).toBeTruthy();
  expect(missionRows(screen)).toHaveLength(4);
  expect(labelsOf(screen)).toEqual([
    expect.stringMatching(/^Bridge run,.*, 2 left$/),
    expect.stringMatching(/^Harbour swim,.*, Pending$/),
    expect.stringMatching(/^Climb every stair in the old town,.*, Completed$/),
    expect.stringMatching(/^Museum night,.*, Claimable$/),
  ]);
  expect(
    within(screen.getByRole("link", { name: /^Bridge run/ })).getByText("2 left"),
  ).toBeTruthy();
});

test("the Show filter opens a sheet of radios that narrows the list and announces it", async () => {
  const { screen } = await renderAt("/missions", { as: "user_fresh", seed: seeding() });
  expect(await screen.findByText("Museum night")).toBeTruthy();
  expect(missionRows(screen)).toHaveLength(4);

  const filter = screen.getByRole("button", { name: "Show, All missions" });
  expectTarget(filter);
  expect(filter.props.accessibilityState).toMatchObject({ expanded: false });
  fireEvent.press(filter);

  expect(await screen.findByRole("heading", { name: "Show" })).toBeTruthy();
  // The Sheet's title names the radios: "Show" is on the trigger and the title, not a third time.
  expect(screen.getAllByText("Show")).toHaveLength(2);
  expect(
    screen.getByRole("button", { name: "Show, All missions" }).props.accessibilityState,
  ).toMatchObject({ expanded: true });
  expect(
    screen.getByRole("radio", { name: "All missions" }).props.accessibilityState,
  ).toMatchObject({ checked: true });
  const closed = screen.getByRole("radio", { name: "Closed" });
  expectTarget(closed);
  fireEvent.press(closed);

  expect(missionRows(screen)).toHaveLength(1);
  expect(labelsOf(screen)).toEqual([expect.stringMatching(/^Museum night/)]);
  expectAnnounced("Showing Closed");
  expect(screen.queryByRole("radio", { name: "Closed" })).toBeNull();
  expect(screen.getByRole("button", { name: "Show, Closed" })).toBeTruthy();
});

test("a filter that matches nothing says so and offers Show all missions", async () => {
  const { screen } = await renderAt("/missions", {
    as: "user_fresh",
    seed: async (t) => {
      const seeded = await seeding()(t);
      await t.run((ctx) => ctx.db.patch(seeded.museum, { status: "open" }));
    },
  });
  expect(await screen.findByText("Museum night")).toBeTruthy();
  expect(missionRows(screen)).toHaveLength(4);

  fireEvent.press(screen.getByRole("button", { name: "Show, All missions" }));
  fireEvent.press(await screen.findByRole("radio", { name: "Closed" }));

  expect(await screen.findByText("No missions match this filter.")).toBeTruthy();
  fireEvent.press(screen.getByRole("button", { name: "Show all missions" }));
  expect(await screen.findByText("Museum night")).toBeTruthy();
  expect(missionRows(screen)).toHaveLength(4);
});

test("with no Missions, the tab says so", async () => {
  const { screen } = await renderAt("/missions", {
    as: "user_fresh",
    seed: async (t) => {
      await seeding()(t);
      await t.run(async (ctx) => {
        for (const row of await ctx.db.query("missions").collect())
          await ctx.db.patch(row._id, { status: "draft" });
      });
    },
  });

  expect(
    await screen.findByText("No missions yet. They show up here once the organisers open them."),
  ).toBeTruthy();
  expect(screen.queryByRole("button", { name: /^Show,/ })).toBeNull();
});

test("a Mission row opens its Mission card", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt("/missions", {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  fireEvent.press(await screen.findByText("Bridge run"));

  await waitFor(() => expect(screen.getPathname()).toBe(`/missions/${seeded!.bridge}`));
  expect(await screen.findByRole("heading", { name: "Bridge run" })).toBeTruthy();
});

// --- Mission card ---

test("the Mission card is one column: Details, then the Team's claims, with Claim pinned last for a Player", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/missions/${s!.bridge}`, {
    as: "user_2026_member",
    seed: seeding(),
  });

  expect(await screen.findByRole("heading", { name: "Bridge run" })).toBeTruthy();
  expect(screen.getByText("30 points · 1 team completed it")).toBeTruthy();
  const headings = screen.getAllByRole("heading").map((h) => h.props.children);
  expect(headings.slice(-2)).toEqual(["Details", "Your team's claims"]);
  expect(screen.getByLabelText("Criterion, Cross every bridge on foot, in one go.")).toBeTruthy();
  expect(
    screen.getByLabelText(/^When, Oct 1, 2026.*Oct 15, 2026.* · Times in Europe\/Lisbon$/),
  ).toBeTruthy();
  expect(screen.getByLabelText("Completions, 2 of 3 completions left")).toBeTruthy();

  // Each claim is one link row, its status a Badge.
  expect(screen.getByRole("link", { name: /^Claimed on .*, Approved$/ })).toBeTruthy();
  expect(screen.getByRole("link", { name: /^Claimed on .*, Rejected$/ })).toBeTruthy();
  expect(screen.getByText("Rejected").props.className).toMatch(/text-destructive/);

  const claim = screen.getByRole("button", { name: "Claim mission" });
  expect(claim.props.accessibilityState?.disabled).toBeFalsy();
  expectTarget(claim);
  expect(screen.getAllByRole(/button|link/).at(-1)).toBe(claim);
});

test.each<[string, "harbour" | "fixtureMission" | "museum" | "bridge", CompetitionStatus, string]>([
  ["a pending claim", "harbour", "active", "Your team already has a claim awaiting review."],
  [
    "every completion used",
    "fixtureMission",
    "active",
    "Your team has no completions of this mission left.",
  ],
  ["a closed Mission", "museum", "active", "This mission isn't open for claims."],
  ["an ended Competition", "bridge", "ended", "The competition has ended."],
  [
    "a Competition still in registration",
    "bridge",
    "registration",
    "Missions can be claimed only while the competition is running.",
  ],
])("with %s, Claim is disabled with its reason", async (_case, mission, status, reason) => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/missions/${s![mission]}`, {
    as: "user_2026_member",
    seed: seeding(status),
  });

  expect(await screen.findByText(reason)).toBeTruthy();
  expectDisabledWithReason(screen.getByRole("button", { name: "Claim mission" }), reason);
});

test("an unlimited Mission says so instead of counting completions left", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/missions/${s!.museum}`, {
    as: "user_2026_member",
    seed: seeding(),
  });

  expect(await screen.findByLabelText("Completions, Unlimited completions")).toBeTruthy();
  expect(screen.getByText("Your team hasn't claimed this mission yet.")).toBeTruthy();
});

test("a Spectator's Mission card has no Claim, no completions left and no claims", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/missions/${s!.bridge}`, {
    as: "user_fresh",
    seed: seeding(),
  });

  expect(await screen.findByRole("heading", { name: "Bridge run" })).toBeTruthy();
  expect(screen.getByText("30 points · 1 team completed it")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Claim mission" })).toBeNull();
  expect(screen.queryByText(/completions left/)).toBeNull();
  expect(screen.queryByRole("heading", { name: "Your team's claims" })).toBeNull();
  expect(screen.queryAllByRole("link", { name: /^Claimed on / })).toHaveLength(0);
});

test("a draft Mission is not found", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/missions/${s!.draft}`, {
    as: "user_2026_member",
    seed: seeding(),
  });

  expect(await screen.findByText("We couldn't find that.")).toBeTruthy();
});

test("a claim on the Mission card opens the MissionClaim screen", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt((s: Seeded | undefined) => `/missions/${s!.bridge}`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  fireEvent.press(await screen.findByRole("link", { name: /^Claimed on .*, Rejected$/ }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/claims/${seeded!.bridgeRejected}`));
  expect(await screen.findByLabelText("Reason, Only four bridges in the photos.")).toBeTruthy();
});

// --- MissionClaim screen ---

function evidenceOf(t: TestBackend, claimId: Id<"missionClaims">) {
  return t.run(async (ctx) =>
    (await ctx.db.query("evidence").collect()).filter(
      (row) => row.owner.kind === "missionClaim" && row.owner.missionClaimId === claimId,
    ),
  );
}

test("a Team member's MissionClaim screen is one column: Details, linked Entries, Evidence and History, with Edit pinned last", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/claims/${s!.harbourPending}`, {
    as: "user_2026_captain",
    seed: seeding(),
  });

  expect(await screen.findByRole("heading", { name: "Harbour swim" })).toBeTruthy();
  expect(screen.getByText("Pending review").props.className).toMatch(/text-info/);
  const headings = screen.getAllByRole("heading").map((h) => h.props.children);
  expect(headings.slice(-4)).toEqual(["Details", "Linked entries", "Evidence", "History"]);
  expect(screen.getByLabelText("Note, We swam at dawn.")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Regular, Approved" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Evidence 1" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Evidence 2" })).toBeTruthy();
  expect(screen.getByText(/^Claimed$/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Withdraw claim" })).toBeTruthy();
  const edit = screen.getByRole("link", { name: "Edit claim" });
  expectTarget(edit);
  expect(screen.getAllByRole(/button|link/).at(-1)).toBe(edit);
  for (const review of ["Approve", "Reject", "Re-approve"])
    expect(screen.queryByRole("button", { name: review })).toBeNull();
});

test("a linked Entry opens its Entry screen", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt((s: Seeded | undefined) => `/claims/${s!.harbourPending}`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  fireEvent.press(await screen.findByRole("link", { name: "Regular, Approved" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${seeded!.entryId}`));
  expect(await screen.findByRole("heading", { name: "Regular" })).toBeTruthy();
});

test("a claim's image opens the Evidence viewer", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt((s: Seeded | undefined) => `/claims/${s!.harbourPending}`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding()(t)),
  });
  const [first] = await evidenceOf(t, seeded!.harbourPending);

  fireEvent.press(await screen.findByRole("link", { name: "Evidence 1" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/evidence/${first!._id}`));
  expect(await screen.findByRole("image", { name: "Evidence" })).toBeTruthy();
});

test("the Mission on the MissionClaim screen opens its Mission card", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt((s: Seeded | undefined) => `/claims/${s!.harbourPending}`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  fireEvent.press(await screen.findByRole("link", { name: "Open mission Harbour swim" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/missions/${seeded!.harbour}`));
});

test("a rejected claim shows its reason and offers no Withdraw", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/claims/${s!.bridgeRejected}`, {
    as: "user_2026_member",
    seed: seeding(),
  });

  expect(await screen.findByLabelText("Reason, Only four bridges in the photos.")).toBeTruthy();
  expect(screen.getByText("Rejected").props.className).toMatch(/text-destructive/);
  expect(screen.queryByRole("button", { name: "Withdraw claim" })).toBeNull();
});

test("a Team member sees an approved claim's Evidence", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/claims/${s!.bridgeApproved}`, {
    as: "user_2026_member",
    seed: seeding(),
  });

  expect(await screen.findByRole("link", { name: "Evidence 1" })).toBeTruthy();
});

test("a signed-in Spectator reads an approved claim without its Evidence", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/claims/${s!.bridgeApproved}`, {
    as: "user_fresh",
    seed: seeding(),
  });

  expect(await screen.findByRole("heading", { name: "Bridge run" })).toBeTruthy();
  expect(screen.getByText("Approved")).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "Evidence" })).toBeNull();
  expect(screen.queryByRole("link", { name: /^Evidence/ })).toBeNull();
  expect(screen.queryByRole("button", { name: "Withdraw claim" })).toBeNull();
});

test("another Team's pending claim is not found to a Spectator", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/claims/${s!.harbourPending}`, {
    as: "user_fresh",
    seed: seeding(),
  });

  expect(await screen.findByText("We couldn't find that.")).toBeTruthy();
});

test("Withdraw, confirmed, withdraws the claim and deletes its Evidence", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt((s: Seeded | undefined) => `/claims/${s!.harbourPending}`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  fireEvent.press(await screen.findByRole("button", { name: "Withdraw claim" }));
  expect(await screen.findByText("Withdraw this claim?")).toBeTruthy();
  const buttons = screen.getAllByRole("button", { name: "Withdraw claim" });
  fireEvent.press(buttons[buttons.length - 1]!);

  expect(await screen.findByText("Withdrawn")).toBeTruthy();
  await waitFor(() => expect(screen.queryByRole("button", { name: "Withdraw claim" })).toBeNull());
  const claim = await t.run((ctx) => ctx.db.get(seeded!.harbourPending));
  expect(claim?.status).toBe("withdrawn");
  expect(await evidenceOf(t, seeded!.harbourPending)).toHaveLength(0);
});

test("a Withdraw on a claim reviewed meanwhile is refused inside the sheet", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt((s: Seeded | undefined) => `/claims/${s!.harbourPending}`, {
    as: "user_2026_captain",
    seed: async (t) => (seeded = await seeding()(t)),
  });

  fireEvent.press(await screen.findByRole("button", { name: "Withdraw claim" }));
  expect(await screen.findByText("Withdraw this claim?")).toBeTruthy();
  await act(() =>
    t.run((ctx) => ctx.db.patch(seeded!.harbourPending, { status: "approved", reviewedAt: 3 })),
  );
  await waitFor(() => expect(screen.queryByText("Pending review")).toBeNull());
  fireEvent.press(screen.getByRole("button", { name: "Withdraw claim" }));

  expect(
    await screen.findByText("This claim changed in the meantime. Check it and try again."),
  ).toBeTruthy();
  expect((await t.run((ctx) => ctx.db.get(seeded!.harbourPending)))?.status).toBe("approved");
});
