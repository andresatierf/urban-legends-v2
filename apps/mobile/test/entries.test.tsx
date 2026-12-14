import { expect, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { expectAnnounced, expectTarget } from "./a11y";
import { renderAt } from "./renderAt";
import { nameUser, remember, seedEntry, seedSeason, seedUser, userIdOf } from "./seed";

// The 2026 fixture's Night Owls has Casey (`user_2026_captain`) and Morgan
// (`user_2026_member`) on its roster and one approved 'Regular' Entry of both,
// "Sunrise 5k along the river.", on 15 Sep 2026, each with one image. The
// Competition runs September to November 2026 in Europe/Lisbon.

type Screen = Awaited<ReturnType<typeof renderAt>>["screen"];

type Season = {
  competitionId: Id<"competitions">;
  teamId: Id<"teams">;
  caseyId: Id<"users">;
  morganId: Id<"users">;
  approvedId: Id<"entries">;
};

const at = (month: number, day: number) => Date.UTC(2026, month - 1, day, 9);

async function seedNightOwls(t: TestBackend): Promise<Season> {
  const competitionId = await seedSeason(t, "2026");
  await nameUser(t, "user_2026_captain", "Casey");
  await nameUser(t, "user_2026_member", "Morgan");
  await remember(competitionId);
  const team = await t.run(async (ctx) =>
    (await ctx.db.query("teams").collect()).find((row) => row.name === "Night Owls"),
  );
  const approved = await t.run(async (ctx) => (await ctx.db.query("entries").collect())[0]);
  return {
    competitionId,
    teamId: team!._id,
    caseyId: await userIdOf(t, "user_2026_captain"),
    morganId: await userIdOf(t, "user_2026_member"),
    approvedId: approved!._id,
  };
}

type OpenWork = Awaited<ReturnType<typeof seedOpenWork>>;

// Night Owls plus an incomplete Entry waiting on Morgan (1 Oct) and a rejected one (20 Sep).
async function seedOpenWork(t: TestBackend) {
  const season = await seedNightOwls(t);
  const { teamId, caseyId, morganId } = season;
  const openId = await seedEntry(t, {
    teamId,
    tier: "urbanSports",
    occurredAt: at(10, 1),
    status: "incomplete",
    description: "Stair sprints at the cathedral.",
    roster: [{ userId: caseyId, evidence: 2 }, { userId: morganId }],
  });
  const rejectedId = await seedEntry(t, {
    teamId,
    occurredAt: at(9, 20),
    status: "rejected",
    rejectionReason: "The photos are too blurry.",
    roster: [{ userId: morganId, evidence: 1 }],
  });
  return { ...season, openId, rejectedId };
}

// An Entry row's link, found by the start of its summary ("{Tier}, {when}, …").
function entryRow(screen: Screen, name: RegExp) {
  return screen.getByRole("link", { name });
}

const ENTRY_ROW = /^(Regular|Urban Sports), [A-Z][a-z]{2} \d/;
const entryRows = (screen: Screen) => screen.queryAllByRole("link", { name: ENTRY_ROW });

// --- Entries tab ---

test("the Entries tab groups the Team's Entries by status: Needs your part, Waiting for review, Done", async () => {
  const { screen } = await renderAt("/entries", {
    as: "user_2026_member",
    seed: async (t) => {
      const seeded = await seedOpenWork(t);
      await seedEntry(t, {
        teamId: seeded.teamId,
        occurredAt: at(9, 25),
        status: "pending",
        roster: [{ userId: seeded.morganId, evidence: 1 }],
      });
    },
  });

  expect(await screen.findByText("Needs your part")).toBeTruthy();
  expect(entryRows(screen)).toHaveLength(4);
  for (const name of ["Needs your part", "Waiting for review", "Done"])
    expect(screen.getByRole("heading", { name })).toBeTruthy();
  // Sections in order, each newest first: the open Entry, the pending one, then the rejected and approved.
  expect(entryRows(screen).map((row) => row.props.accessibilityLabel)).toEqual([
    expect.stringMatching(/^Urban Sports, Oct 1, 2026.*1 of 2 confirmed/),
    expect.stringMatching(/^Regular, Sep 25, 2026/),
    expect.stringMatching(/^Regular, Sep 20, 2026.*Rejected.*Reason: The photos are too blurry\./),
    expect.stringMatching(/^Regular, Sep 15, 2026.*Approved/),
  ]);

  // Only Done shows status Badges; the other headings already say the status.
  expect(within(entryRow(screen, /^Regular, Sep 20/)).getByText("Rejected")).toBeTruthy();
  expect(within(entryRow(screen, /^Regular, Sep 15/)).getByText("Approved")).toBeTruthy();
  expect(screen.queryByText("Incomplete")).toBeNull();
  expect(screen.queryByText("Pending")).toBeNull();
  expect(screen.getByRole("link", { name: "Record entry" })).toBeTruthy();
});

test("a Needs your part row carries Confirm my part, named by its Entry, opening Fulfil", async () => {
  let seeded: OpenWork | undefined;
  const { screen } = await renderAt("/entries", {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seedOpenWork(t)),
  });

  const confirm = await screen.findByRole("link", {
    name: /^Confirm my part in Urban Sports, Oct 1, 2026/,
  });
  expect(within(confirm).getByText("Confirm my part")).toBeTruthy();
  expectTarget(confirm);

  fireEvent.press(confirm);
  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${seeded!.openId}/fulfil`));
});

test("an open Entry waiting only on a Teammate is Waiting for review to the viewer, with no Confirm my part", async () => {
  const { screen } = await renderAt("/entries", {
    as: "user_2026_captain",
    seed: seedOpenWork,
  });

  expect(await screen.findByText("Waiting for review")).toBeTruthy();
  expect(entryRows(screen)).toHaveLength(3);
  expect(screen.queryByRole("heading", { name: "Needs your part" })).toBeNull();
  expect(screen.getByRole("heading", { name: "Waiting for review" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: /^Confirm my part/ })).toBeNull();
});

test("with no Entries, the tab says so and offers Record entry", async () => {
  const { screen } = await renderAt("/entries", {
    as: "user_2026_member",
    seed: async (t) => {
      await seedNightOwls(t);
      await t.run(async (ctx) => {
        for (const row of await ctx.db.query("entries").collect())
          await ctx.db.patch(row._id, { status: "deleted" });
      });
    },
  });

  expect(await screen.findByText("No entries yet. Record your team's first one.")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Record entry" })).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "Done" })).toBeNull();
});

test("Show more under Done loads the next page, announces it and then says all are shown", async () => {
  const { screen } = await renderAt("/entries", {
    as: "user_2026_member",
    seed: async (t) => {
      const { teamId, morganId } = await seedNightOwls(t);
      // Ten more beside the fixture's one: a page and one over.
      for (let day = 1; day <= 10; day++) {
        await seedEntry(t, {
          teamId,
          occurredAt: at(10, day),
          status: "approved",
          roster: [{ userId: morganId, evidence: 1 }],
        });
      }
    },
  });

  // Waits poll a cheap text query: a role query names every node on each poll.
  const more = await screen.findByText("Show more");
  expect(entryRows(screen)).toHaveLength(10);
  expectTarget(screen.getByRole("button", { name: "Show more" }));
  fireEvent.press(more);

  expect(await screen.findByText("All 11 shown")).toBeTruthy();
  expect(entryRows(screen)).toHaveLength(11);
  expectAnnounced("1 more shown");
  expect(screen.queryByText("Show more")).toBeNull();
});

test("a row opens its Entry", async () => {
  let seeded: OpenWork | undefined;
  const { screen } = await renderAt("/entries", {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seedOpenWork(t)),
  });

  const row = await screen.findByRole("link", { name: /^Urban Sports, Oct 1/ });
  expectTarget(row);
  fireEvent.press(row);

  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${seeded!.openId}`));
});

// --- Entry screen ---

test("a member sees an open Entry in one column: header, Details, Roster and Evidence, with Fulfil pinned last", async () => {
  let seeded: OpenWork | undefined;
  const { screen } = await renderAt<OpenWork>((s) => `/entries/${s!.openId}`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seedOpenWork(t)),
  });

  expect(await screen.findByRole("heading", { name: "Urban Sports" })).toBeTruthy();
  // An Entry the viewer still owes a part on is incomplete: a warning Badge.
  expect(screen.getByText("Incomplete").props.className).toMatch(/text-warning/);
  expect(screen.getByText("Needs your part")).toBeTruthy();

  const headings = screen.getAllByRole("heading").map((h) => h.props.children);
  expect(headings.slice(-3)).toEqual(["Details", "Roster", "Evidence"]);

  expect(screen.getByLabelText("Recorded by, Casey")).toBeTruthy();
  expect(screen.getByLabelText(/^When, Oct 1, 2026.*Times in Europe\/Lisbon$/)).toBeTruthy();
  expect(screen.getByLabelText("Description, Stair sprints at the cathedral.")).toBeTruthy();

  expect(screen.getByLabelText("Casey, Confirmed")).toBeTruthy();
  expect(screen.getByLabelText("Morgan (you), Waiting for their part")).toBeTruthy();

  // All Evidence sits in one grid, each thumbnail captioned with its owner.
  await waitFor(() =>
    expect(screen.getAllByRole("link", { name: /^Evidence \d from / })).toHaveLength(2),
  );
  const thumbnail = screen.getByRole("link", { name: "Evidence 1 from Casey" });
  expectTarget(thumbnail);

  // The one primary action is pinned after the content, so it comes last in focus order.
  const fulfil = screen.getByRole("link", { name: "Confirm my part" });
  expectTarget(fulfil);
  expect(screen.getAllByRole("link").at(-1)).toBe(fulfil);
  fireEvent.press(fulfil);
  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${seeded!.openId}/fulfil`));
});

test("a rejected Entry shows a danger Badge and its reason, and offers nothing to fulfil", async () => {
  const { screen } = await renderAt((s) => `/entries/${s!.rejectedId}`, {
    as: "user_2026_member",
    seed: seedOpenWork,
  });

  expect(await screen.findByLabelText("Reason, The photos are too blurry.")).toBeTruthy();
  expect(screen.getByText("Rejected").props.className).toMatch(/text-destructive/);
  expect(screen.queryByRole("link", { name: "Replace evidence" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Confirm my part" })).toBeNull();
});

test("an open Entry's fulfilled member can replace their Evidence", async () => {
  const { screen } = await renderAt((s) => `/entries/${s!.openId}`, {
    as: "user_2026_captain",
    seed: seedOpenWork,
  });

  expect(await screen.findByRole("link", { name: "Replace evidence" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Confirm my part" })).toBeNull();
});

test("a stranger sees an approved Entry's roster and status, but no Evidence section", async () => {
  const { screen } = await renderAt<Season>((s) => `/entries/${s!.approvedId}`, {
    as: "user_stranger",
    seed: async (t) => {
      const seeded = await seedNightOwls(t);
      await seedUser(t, "user_stranger", { firstName: "Sam" });
      return seeded;
    },
  });

  expect(await screen.findByRole("heading", { name: "Regular" })).toBeTruthy();
  expect(screen.getByText("Approved").props.className).toMatch(/text-success/);
  expect(screen.getByLabelText("Description, Sunrise 5k along the river.")).toBeTruthy();
  // History: the review, as a plain time-and-text row.
  expect(screen.getByRole("heading", { name: "History" })).toBeTruthy();
  expect(screen.getByText("Reviewed: Approved")).toBeTruthy();
  expect(screen.getByLabelText("Casey, Confirmed")).toBeTruthy();
  expect(screen.getByLabelText("Morgan, Confirmed")).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "Evidence" })).toBeNull();
  expect(screen.queryAllByRole("link", { name: /^Evidence / })).toHaveLength(0);
  expect(screen.queryByRole("link", { name: "Confirm my part" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Replace evidence" })).toBeNull();
});

test("a stranger opening an Entry that isn't approved finds nothing", async () => {
  const { screen } = await renderAt<OpenWork>((s) => `/entries/${s!.openId}`, {
    as: "user_stranger",
    seed: async (t) => {
      const seeded = await seedOpenWork(t);
      await seedUser(t, "user_stranger");
      return seeded;
    },
  });

  expect(await screen.findByText("We couldn't find that.")).toBeTruthy();
  expect(screen.queryByText("Stair sprints at the cathedral.")).toBeNull();
});

// --- Home ---

test("Home's Needs you card lists up to three Entries waiting on the viewer, each opening Fulfil", async () => {
  const open: Id<"entries">[] = [];
  const { screen } = await renderAt("/", {
    as: "user_2026_member",
    seed: async (t) => {
      const { teamId, caseyId, morganId } = await seedNightOwls(t);
      for (let day = 1; day <= 4; day++) {
        open.push(
          await seedEntry(t, {
            teamId,
            occurredAt: at(10, day),
            status: "incomplete",
            roster: [{ userId: caseyId, evidence: 1 }, { userId: morganId }],
          }),
        );
      }
    },
  });

  expect(await screen.findByRole("heading", { name: "Needs you" })).toBeTruthy();
  // Newest first: 4, 3 and 2 October.
  await waitFor(() => expect(screen.getAllByRole("link", { name: /^Regular/ })).toHaveLength(3));
  const link = (day: number) => `Regular, Oct ${day}, 2026, 10:00 AM`;
  expect(screen.getAllByRole("link", { name: /^Regular/ })).toEqual(
    [4, 3, 2].map((day) => screen.getByRole("link", { name: link(day) })),
  );
  expect(screen.queryByRole("link", { name: link(1) })).toBeNull();

  fireEvent.press(screen.getByRole("link", { name: link(4) }));
  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${open[3]}/fulfil`));
});

test("Home's See all opens the Entries tab, Needs your part first", async () => {
  const { screen } = await renderAt("/", { as: "user_2026_member", seed: seedOpenWork });

  fireEvent.press(await screen.findByRole("link", { name: "See all" }));

  await waitFor(() => expect(screen.getPathname()).toBe("/entries"));
  expect(await screen.findByText("Needs your part")).toBeTruthy();
  expect(entryRows(screen)).toHaveLength(3);
});

test("with nothing waiting on the viewer, Home shows no Needs you card", async () => {
  const { screen } = await renderAt("/", { as: "user_2026_captain", seed: seedOpenWork });

  expect(await screen.findByRole("link", { name: "Open team" })).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "Needs you" })).toBeNull();
});

// --- Evidence viewer ---

test("a thumbnail opens the Evidence viewer with that image", async () => {
  let seeded: Season | undefined;
  const { screen, t } = await renderAt<Season>((s) => `/entries/${s!.approvedId}`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seedNightOwls(t)),
  });

  fireEvent.press(await screen.findByRole("link", { name: "Evidence 1 from Casey" }));

  const evidence = await act(() =>
    t.run(async (ctx) =>
      (await ctx.db.query("evidence").collect()).find((row) => row.createdBy === seeded!.caseyId)!,
    ),
  );
  await waitFor(() => expect(screen.getPathname()).toBe(`/evidence/${evidence._id}`));
  const url = await act(() => t.run((ctx) => ctx.storage.getUrl(evidence.storageId)));
  const image = await screen.findByRole("image", { name: "Evidence" });
  expect(image.props.source).toMatchObject({ uri: url });

  // The viewer is a modal: Cancel at the top left takes the viewer back.
  const cancel = screen.getByRole("button", { name: "Cancel" });
  expectTarget(cancel);
  fireEvent.press(cancel);
  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${seeded!.approvedId}`));
});

test("the Evidence viewer says so when the image is gone", async () => {
  const { screen } = await renderAt<{ evidenceId: Id<"evidence"> }>(
    (s) => `/evidence/${s!.evidenceId}`,
    {
      as: "user_2026_member",
      seed: async (t) => {
        await seedNightOwls(t);
        const evidence = (await t.run((ctx) => ctx.db.query("evidence").first()))!;
        await t.run((ctx) => ctx.storage.delete(evidence.storageId));
        return { evidenceId: evidence._id };
      },
    },
  );

  expect(await screen.findByText("This image is no longer available.")).toBeTruthy();
});
