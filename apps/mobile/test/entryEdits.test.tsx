import { expect, jest, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { expectTarget } from "./a11y";
import { storeUploadsIn } from "./fakeUploadImage";
import { renderAt } from "./renderAt";
import { nameUser, remember, seedEntry, seedSeason, seedUser, userIdOf } from "./seed";

jest.mock("../src/entries/uploadImage", () => jest.requireActual("./fakeUploadImage"));

// The 2026 fixture's Night Owls has Casey (`user_2026_captain`, its Captain)
// and Morgan (`user_2026_member`); Riley (`user_riley`) joins it here. The
// Competition is in Europe/Lisbon, with its window widened to 2026 onwards,
// and caps each person at one Entry a day.
//
// The open Entry is Morgan's, on 1 Oct, with Riley still to fulfil: Morgan is
// its creator, Riley a plain roster member, and Casey the Captain off it.

type Screen = Awaited<ReturnType<typeof renderAt>>["screen"];

type Season = {
  competitionId: Id<"competitions">;
  teamId: Id<"teams">;
  caseyId: Id<"users">;
  morganId: Id<"users">;
  rileyId: Id<"users">;
  openId: Id<"entries">;
};

const OCT_1_10AM_LISBON = Date.UTC(2026, 9, 1, 9);
const OCT_2_10AM_LISBON = Date.UTC(2026, 9, 2, 9);

async function seedOpenEntry(t: TestBackend): Promise<Season> {
  storeUploadsIn(t);
  const competitionId = await seedSeason(t, "2026");
  await t.run((ctx) =>
    ctx.db.patch(competitionId, { startsAt: Date.UTC(2026, 0, 1), endsAt: Date.UTC(2099, 0, 1) }),
  );
  await nameUser(t, "user_2026_captain", "Casey");
  await nameUser(t, "user_2026_member", "Morgan");
  const rileyId = await seedUser(t, "user_riley", { firstName: "Riley" });
  await remember(competitionId);
  const team = (await t.run(async (ctx) =>
    (await ctx.db.query("teams").collect()).find((row) => row.name === "Night Owls"),
  ))!;
  await t.run((ctx) =>
    ctx.db.insert("teamMembers", {
      teamId: team._id,
      userId: rileyId,
      competitionId,
      role: "member",
      joinedAt: 10,
      createdBy: rileyId,
      updatedAt: 1,
    }),
  );
  const morganId = await userIdOf(t, "user_2026_member");
  const openId = await seedEntry(t, {
    teamId: team._id,
    occurredAt: OCT_1_10AM_LISBON,
    status: "incomplete",
    description: "Night run.",
    roster: [{ userId: morganId, evidence: 1 }, { userId: rileyId }],
  });
  return {
    competitionId,
    teamId: team._id,
    caseyId: await userIdOf(t, "user_2026_captain"),
    morganId,
    rileyId,
    openId,
  };
}

function atOpenEntry(suffix = "") {
  return (s: Season | undefined) => `/entries/${s!.openId}${suffix}`;
}

async function onEntry(screen: Screen) {
  expect(await screen.findByRole("heading", { name: "Regular" })).toBeTruthy();
}

// What Edit Entry wrote, read back from the backend.
const storedEntry = (t: TestBackend, entryId: Id<"entries">) =>
  act(() => t.run((ctx) => ctx.db.get(entryId)));

const rosterOf = (t: TestBackend, entryId: Id<"entries">) =>
  act(() =>
    t.run(async (ctx) =>
      (
        await ctx.db
          .query("participations")
          .withIndex("by_entry", (q) => q.eq("entryId", entryId))
          .collect()
      ).map((row) => ({ userId: row.userId, fulfilled: row.fulfilledAt !== undefined })),
    ),
  );

function confirmIn(screen: Screen, label: string) {
  // The sheet's confirm is the last button so labelled: the one that opened it sits underneath.
  const buttons = screen.getAllByRole("button", { name: label });
  fireEvent.press(buttons[buttons.length - 1]!);
}

// --- Who sees what on the Entry screen ---

test("the creator gets Edit and Delete but no Withdraw on their open Entry", async () => {
  const { screen } = await renderAt(atOpenEntry(), { as: "user_2026_member", seed: seedOpenEntry });

  await onEntry(screen);
  expect(screen.getByRole("link", { name: "Edit" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Delete entry" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Withdraw" })).toBeNull();
});

test("the Captain, off the roster, gets Edit and Delete too", async () => {
  const { screen } = await renderAt(atOpenEntry(), {
    as: "user_2026_captain",
    seed: seedOpenEntry,
  });

  await onEntry(screen);
  expect(screen.getByRole("link", { name: "Edit" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Delete entry" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Withdraw" })).toBeNull();
});

test("a plain roster member gets Withdraw only", async () => {
  const { screen } = await renderAt(atOpenEntry(), { as: "user_riley", seed: seedOpenEntry });

  await onEntry(screen);
  expect(screen.getByRole("button", { name: "Withdraw" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Edit" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Delete entry" })).toBeNull();
});

test("an approved Entry offers its creator nothing to change", async () => {
  const { screen } = await renderAt(atOpenEntry(), {
    as: "user_2026_member",
    seed: async (t) => {
      const season = await seedOpenEntry(t);
      await t.run((ctx) => ctx.db.patch(season.openId, { status: "approved" }));
      return season;
    },
  });

  expect(await screen.findByText("Approved")).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Edit" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Delete entry" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Withdraw" })).toBeNull();
});

test("once the Competition has ended nobody can edit, delete or withdraw", async () => {
  const seed = async (t: TestBackend) => {
    const season = await seedOpenEntry(t);
    await t.run((ctx) => ctx.db.patch(season.competitionId, { status: "ended" }));
    return season;
  };
  for (const as of ["user_2026_member", "user_riley"]) {
    const { screen } = await renderAt(atOpenEntry(), { as, seed });
    await onEntry(screen);
    expect(screen.queryByRole("link", { name: "Edit" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Delete entry" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Withdraw" })).toBeNull();
    screen.unmount();
  }
});

test("Edit Entry on an Entry the viewer may not edit says there is nothing to edit", async () => {
  const { screen } = await renderAt(atOpenEntry("/edit"), {
    as: "user_riley",
    seed: seedOpenEntry,
  });

  expect(await screen.findByText("There is nothing for you to edit on this entry.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Save changes" })).toBeNull();
});

// --- Edit Entry ---

test("Edit Entry is a modal form of What, When and Who, with Cancel at the top and the end", async () => {
  const { screen } = await renderAt(atOpenEntry("/edit"), {
    as: "user_2026_member",
    seed: seedOpenEntry,
  });

  for (const section of ["What", "When", "Who"]) {
    expect(await screen.findByRole("heading", { name: section })).toBeTruthy();
  }
  expect(screen.queryByRole("heading", { name: "Proof" })).toBeNull();
  const cancels = screen.getAllByRole("button", { name: "Cancel" });
  expect(cancels).toHaveLength(2);
  cancels.forEach(expectTarget);
  expectTarget(screen.getByRole("button", { name: "Save changes" }));
});

test("a description over the limit is the Description Field's error, and nothing is saved", async () => {
  let seeded: Season | undefined;
  const { screen, t } = await renderAt(atOpenEntry("/edit"), {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seedOpenEntry(t)),
  });

  fireEvent.changeText(await screen.findByLabelText("Description (optional)"), "x".repeat(281));
  fireEvent.press(screen.getByRole("button", { name: "Save changes" }));

  const error = "Keep the description to 280 characters.";
  expect(await screen.findByText(error)).toBeTruthy();
  expect(screen.getByLabelText("Description (optional)").props.accessibilityHint).toContain(error);
  expect(screen.queryByRole("alert")).toBeNull();
  expect((await storedEntry(t, seeded!.openId))?.description).toBe("Night run.");
});

test("the creator changes the Tier and description and is back on the Entry", async () => {
  let seeded: Season | undefined;
  const { screen, t } = await renderAt(atOpenEntry(), {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seedOpenEntry(t)),
  });

  await onEntry(screen);
  fireEvent.press(screen.getByRole("link", { name: "Edit" }));

  const description = await screen.findByLabelText("Description (optional)");
  expect(description.props.value).toBe("Night run.");
  expect(screen.getByRole("radio", { name: "Regular" }).props.accessibilityState).toMatchObject({
    checked: true,
  });
  fireEvent.press(screen.getByRole("radio", { name: "Urban Sports" }));
  fireEvent.changeText(description, "Night run over the bridge.");
  fireEvent.press(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${seeded!.openId}`));
  expect(await storedEntry(t, seeded!.openId)).toMatchObject({
    tier: "urbanSports",
    description: "Night run over the bridge.",
  });
});

test("the Captain adds a Teammate, who is asked to fulfil", async () => {
  let seeded: Season | undefined;
  const { screen, t } = await renderAt(atOpenEntry("/edit"), {
    as: "user_2026_captain",
    seed: async (t) => (seeded = await seedOpenEntry(t)),
  });

  // Morgan and Riley are on it already; Casey is the one Teammate left to add.
  const add = await screen.findByRole("checkbox", { name: "Casey" });
  expect(screen.queryByRole("checkbox", { name: "Morgan" })).toBeNull();
  expect(screen.queryByRole("checkbox", { name: "Riley" })).toBeNull();
  fireEvent.press(add);
  fireEvent.press(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${seeded!.openId}`));
  expect(await rosterOf(t, seeded!.openId)).toContainEqual({
    userId: seeded!.caseyId,
    fulfilled: false,
  });
});

test("the creator removes a member, and with everyone left fulfilled the Entry goes to review", async () => {
  let seeded: Season | undefined;
  const { screen, t } = await renderAt(atOpenEntry("/edit"), {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seedOpenEntry(t)),
  });

  // The creator has no Remove: they can't come off their own Entry.
  fireEvent.press(await screen.findByRole("button", { name: "Remove Riley" }));
  expect(screen.queryByRole("button", { name: "Remove Morgan" })).toBeNull();
  expect(await screen.findByText("Remove Riley from this entry?")).toBeTruthy();
  confirmIn(screen, "Remove");

  await waitFor(() => expect(screen.queryByRole("button", { name: "Remove Riley" })).toBeNull());
  // Riley is a Teammate again, free to be added back.
  expect(screen.getByRole("checkbox", { name: "Riley" })).toBeTruthy();

  fireEvent.press(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${seeded!.openId}`));
  expect((await storedEntry(t, seeded!.openId))?.status).toBe("pending");
  expect(await rosterOf(t, seeded!.openId)).toEqual([
    { userId: seeded!.morganId, fulfilled: true },
  ]);
});

test("moving the Entry onto a day its creator already has an Entry is refused inline as a Cap sentence", async () => {
  const { screen } = await renderAt(atOpenEntry("/edit"), {
    as: "user_2026_member",
    seed: async (t) => {
      const season = await seedOpenEntry(t);
      await seedEntry(t, {
        teamId: season.teamId,
        occurredAt: OCT_2_10AM_LISBON,
        status: "pending",
        roster: [{ userId: season.morganId, evidence: 1 }],
      });
      return season;
    },
  });

  fireEvent.press(await screen.findByRole("button", { name: /^Date/ }));
  fireEvent(
    // The picker's native view, the innermost element carrying its `mode`.
    await waitFor(() => screen.UNSAFE_getAllByProps({ mode: "date" }).at(-1)!),
    "valueChange",
    { nativeEvent: { timestamp: OCT_2_10AM_LISBON } },
    new Date(OCT_2_10AM_LISBON),
  );
  fireEvent.press(screen.getByRole("button", { name: "Save changes" }));

  expect(
    within(await screen.findByRole("alert")).getByText(
      "Morgan already has 1 entry on Oct 2 (limit: 1 per person per day).",
    ),
  ).toBeTruthy();
  expect(screen.getPathname()).toMatch(/\/edit$/);
});

// --- Withdraw and Delete ---

test("a plain member withdraws, and the Entry, now all fulfilled, goes to review", async () => {
  const { screen } = await renderAt(atOpenEntry(), {
    as: "user_riley",
    seed: seedOpenEntry,
  });

  fireEvent.press(await screen.findByRole("button", { name: "Withdraw" }));
  expect(await screen.findByText("Withdraw from this entry?")).toBeTruthy();
  // The sheet's own buttons, in reading order: Cancel first, then the confirm.
  const names = screen
    .getAllByRole("button")
    .map((button) => button.props["aria-label"] ?? button.props.accessibilityLabel);
  expect(names.slice(-2)).toEqual(["Cancel", "Withdraw"]);
  confirmIn(screen, "Withdraw");

  expect(await screen.findByText("Pending review")).toBeTruthy();
  await waitFor(() => expect(screen.queryByLabelText(/^Riley \(you\), /)).toBeNull());
  expect(screen.queryByRole("button", { name: "Withdraw" })).toBeNull();
});

test("the Captain deletes the Entry and is back on the Entries tab without it", async () => {
  const { screen } = await renderAt(atOpenEntry(), {
    as: "user_2026_captain",
    seed: seedOpenEntry,
  });

  fireEvent.press(await screen.findByRole("button", { name: "Delete entry" }));
  expect(await screen.findByText("Delete this entry?")).toBeTruthy();
  confirmIn(screen, "Delete entry");

  await waitFor(() => expect(screen.getPathname()).toBe("/entries"));
  // Only the fixture's approved Entry is left, under Done.
  expect(await screen.findByText("Done")).toBeTruthy();
  expect(screen.queryByText("Waiting for review")).toBeNull();
  expect(screen.queryByRole("link", { name: /^Regular, Oct 1, 2026/ })).toBeNull();
});

test("a delete refused because the Entry was approved meanwhile stays in the sheet", async () => {
  let backend: TestBackend | undefined;
  let seeded: Season | undefined;
  const { screen } = await renderAt(atOpenEntry(), {
    as: "user_2026_member",
    seed: async (t) => {
      backend = t;
      return (seeded = await seedOpenEntry(t));
    },
  });

  fireEvent.press(await screen.findByRole("button", { name: "Delete entry" }));
  expect(await screen.findByText("Delete this entry?")).toBeTruthy();
  await backend!.run((ctx) => ctx.db.patch(seeded!.openId, { status: "approved" }));
  confirmIn(screen, "Delete entry");

  expect(
    await screen.findByText("This entry changed in the meantime. Check it and try again."),
  ).toBeTruthy();
  expect(screen.getPathname()).toBe(`/entries/${seeded!.openId}`);
});
