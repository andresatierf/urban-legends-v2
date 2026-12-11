import { expect, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { expectTarget } from "./a11y";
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

function rowIds(screen: Screen) {
  return screen.getAllByTestId(/^entry-/).map((row) => row.props.testID as string);
}

// --- Entries tab ---

test("the Entries tab lists the Team's Entries newest first, with status, roster marks and any rejection reason", async () => {
  let seeded: OpenWork | undefined;
  const { screen } = await renderAt("/entries", {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seedOpenWork(t)),
  });

  await waitFor(() => expect(screen.getAllByTestId(/^entry-/)).toHaveLength(3));
  const { openId, rejectedId, approvedId } = seeded!;
  expect(rowIds(screen)).toEqual([`entry-${openId}`, `entry-${rejectedId}`, `entry-${approvedId}`]);

  const open = within(screen.getByTestId(`entry-${openId}`));
  expect(open.getByText("Urban Sports")).toBeTruthy();
  expect(open.getByText("Incomplete")).toBeTruthy();
  expect(open.getByText(/Oct 1, 2026/)).toBeTruthy();
  expect(
    within(open.getByTestId(`fulfilment-${seeded!.caseyId}`)).getByText("Fulfilled"),
  ).toBeTruthy();
  expect(
    within(open.getByTestId(`fulfilment-${seeded!.morganId}`)).getByText("Waiting"),
  ).toBeTruthy();

  const rejected = within(screen.getByTestId(`entry-${rejectedId}`));
  expect(rejected.getByText("Rejected")).toBeTruthy();
  expect(rejected.getByText("Reason: The photos are too blurry.")).toBeTruthy();

  expect(within(screen.getByTestId(`entry-${approvedId}`)).getByText("Approved")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Record entry" })).toBeTruthy();
});

test("Needs me keeps only the open Entries waiting on the viewer's Fulfilment, and turns back off", async () => {
  let seeded: OpenWork | undefined;
  const { screen } = await renderAt("/entries", {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seedOpenWork(t)),
  });
  await waitFor(() => expect(screen.getAllByTestId(/^entry-/)).toHaveLength(3));

  fireEvent(screen.getByRole("switch", { name: "Needs me" }), "valueChange", true);

  await waitFor(() => expect(rowIds(screen)).toEqual([`entry-${seeded!.openId}`]));
  expect(screen.getByRole("switch", { name: "Needs me" }).props.value).toBe(true);

  fireEvent(screen.getByRole("switch", { name: "Needs me" }), "valueChange", false);
  await waitFor(() => expect(screen.getAllByTestId(/^entry-/)).toHaveLength(3));
});

test("with nothing waiting on the viewer, Needs me says so", async () => {
  const { screen } = await renderAt("/entries?needsMe=1", {
    as: "user_2026_captain",
    seed: seedOpenWork,
  });

  expect(await screen.findByText("Nothing is waiting on your evidence.")).toBeTruthy();
  expect(screen.queryAllByTestId(/^entry-/)).toHaveLength(0);
});

test("Show more loads the next page and goes once nothing is left", async () => {
  const { screen } = await renderAt("/entries", {
    as: "user_2026_member",
    seed: async (t) => {
      const { teamId, morganId } = await seedNightOwls(t);
      // Ten more beside the fixture's one: a page and one over.
      for (let day = 1; day <= 10; day++) {
        await seedEntry(t, {
          teamId,
          occurredAt: at(10, day),
          status: "pending",
          roster: [{ userId: morganId, evidence: 1 }],
        });
      }
    },
  });

  await waitFor(() => expect(screen.getAllByTestId(/^entry-/)).toHaveLength(10));
  fireEvent.press(screen.getByRole("button", { name: "Show more" }));

  await waitFor(() => expect(screen.getAllByTestId(/^entry-/)).toHaveLength(11));
  expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
});

test("a row opens its Entry", async () => {
  let seeded: OpenWork | undefined;
  const { screen } = await renderAt("/entries", {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seedOpenWork(t)),
  });

  fireEvent.press(await screen.findByTestId(`entry-${seeded!.openId}`));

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

  expect(screen.getByLabelText("Casey, Fulfilled")).toBeTruthy();
  expect(screen.getByLabelText("Morgan (you), Waiting for their part")).toBeTruthy();

  // All Evidence sits in one grid, each thumbnail captioned with its owner.
  await waitFor(() =>
    expect(screen.getAllByRole("link", { name: /^Evidence \d from / })).toHaveLength(2),
  );
  const thumbnail = screen.getByRole("link", { name: "Evidence 1 from Casey" });
  expectTarget(thumbnail);

  // The one primary action is pinned after the content, so it comes last in focus order.
  const fulfil = screen.getByRole("link", { name: "Fulfil" });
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
  expect(screen.queryByRole("link", { name: "Fulfil" })).toBeNull();
});

test("an open Entry's fulfilled member can replace their Evidence", async () => {
  const { screen } = await renderAt((s) => `/entries/${s!.openId}`, {
    as: "user_2026_captain",
    seed: seedOpenWork,
  });

  expect(await screen.findByRole("link", { name: "Replace evidence" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Fulfil" })).toBeNull();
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
  expect(screen.getByLabelText("Casey, Fulfilled")).toBeTruthy();
  expect(screen.getByLabelText("Morgan, Fulfilled")).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "Evidence" })).toBeNull();
  expect(screen.queryAllByRole("link", { name: /^Evidence / })).toHaveLength(0);
  expect(screen.queryByRole("link", { name: "Fulfil" })).toBeNull();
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

  const card = within(await screen.findByTestId("needs-you-entries"));
  expect(card.getByRole("header", { name: "Needs you" })).toBeTruthy();
  // Newest first: 4, 3 and 2 October.
  await waitFor(() => expect(card.getAllByRole("link", { name: /^Regular/ })).toHaveLength(3));
  expect(card.queryByTestId(`needs-you-${open[0]}`)).toBeNull();

  fireEvent.press(card.getByTestId(`needs-you-${open[3]}`));
  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${open[3]}/fulfil`));
});

test("Home's See all opens the Entries tab with Needs me on", async () => {
  const { screen } = await renderAt("/", { as: "user_2026_member", seed: seedOpenWork });

  const card = within(await screen.findByTestId("needs-you-entries"));
  fireEvent.press(card.getByRole("link", { name: "See all" }));

  await waitFor(() => expect(screen.getPathname()).toBe("/entries"));
  expect(screen.getSearchParams()).toEqual({ needsMe: "1" });
  expect((await screen.findByRole("switch", { name: "Needs me" })).props.value).toBe(true);
  await waitFor(() => expect(screen.getAllByTestId(/^entry-/)).toHaveLength(1));
});

test("with nothing waiting on the viewer, Home shows no Needs you card", async () => {
  const { screen } = await renderAt("/", { as: "user_2026_captain", seed: seedOpenWork });

  expect(await screen.findByRole("link", { name: "Open team" })).toBeTruthy();
  expect(screen.queryByTestId("needs-you-entries")).toBeNull();
  expect(screen.queryByRole("header", { name: "Needs you" })).toBeNull();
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
