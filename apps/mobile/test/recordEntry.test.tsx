import { expect, jest, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import * as ImagePicker from "expo-image-picker";
import { fireEvent, waitFor, within } from "expo-router/testing-library";
import { expectAnnounced } from "./a11y";
import { storeUploadsIn } from "./fakeUploadImage";
import { renderAt } from "./renderAt";
import { nameUser, remember, seedEntry, seedSeason, userIdOf } from "./seed";

jest.mock("../src/entries/uploadImage", () => jest.requireActual("./fakeUploadImage"));

// The 2026 fixture's Night Owls has Casey (`user_2026_captain`) and Morgan
// (`user_2026_member`), and one approved Entry of both on 15 Sep 2026. The
// Competition is in Europe/Lisbon, takes 1 to 5 images per Participation, and
// caps each person at one Entry a day. Its window is widened to the whole of
// 2026 onwards, so both a picked October day and today are inside it.

type Screen = Awaited<ReturnType<typeof renderAt>>["screen"];

type Season = {
  competitionId: Id<"competitions">;
  teamId: Id<"teams">;
  caseyId: Id<"users">;
  morganId: Id<"users">;
};

async function seedNightOwls(t: TestBackend): Promise<Season> {
  storeUploadsIn(t);
  const competitionId = await seedSeason(t, "2026");
  await t.run((ctx) =>
    ctx.db.patch(competitionId, { startsAt: Date.UTC(2026, 0, 1), endsAt: Date.UTC(2099, 0, 1) }),
  );
  await nameUser(t, "user_2026_captain", "Casey");
  await nameUser(t, "user_2026_member", "Morgan");
  await remember(competitionId);
  const team = await t.run(async (ctx) =>
    (await ctx.db.query("teams").collect()).find((row) => row.name === "Night Owls"),
  );
  return {
    competitionId,
    teamId: team!._id,
    caseyId: await userIdOf(t, "user_2026_captain"),
    morganId: await userIdOf(t, "user_2026_member"),
  };
}

const OCT_1_10AM_LISBON = Date.UTC(2026, 9, 1, 9);

function pickedFromLibrary(count: number) {
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValueOnce({
    canceled: false,
    assets: Array.from({ length: count }, (_, i) => ({
      uri: `file:///library-${i + 1}.jpg`,
      width: 4032,
      height: 3024,
    })),
  });
}

async function pickDay(screen: Screen, instant: number) {
  fireEvent.press(await screen.findByRole("button", { name: /^Date/ }));
  fireEvent(
    await screen.findByTestId("date-picker-date"),
    "valueChange",
    { nativeEvent: { timestamp: instant } },
    new Date(instant),
  );
}

async function addFromLibrary(screen: Screen, count: number) {
  pickedFromLibrary(count);
  fireEvent.press(await screen.findByRole("button", { name: "Add evidence" }));
  fireEvent.press(await screen.findByRole("button", { name: "Choose from library" }));
  await waitFor(() =>
    expect(screen.getAllByRole("button", { name: /^Remove image/ }).length).toBeGreaterThan(0),
  );
}

const entryPath = /^\/entries\/(?!new$)[^/]+$/;

// --- Record Entry ---

test("a Player records a solo Entry with a picked day and a library photo, and lands on it", async () => {
  const { screen } = await renderAt("/entries/new", {
    as: "user_2026_member",
    seed: seedNightOwls,
  });

  fireEvent.press(await screen.findByRole("radio", { name: "Urban Sports" }));
  await pickDay(screen, OCT_1_10AM_LISBON);
  expect(screen.getByText("Times in Europe/Lisbon")).toBeTruthy();
  fireEvent.changeText(screen.getByLabelText("Description (optional)"), "Wall ride at the docks.");
  await addFromLibrary(screen, 1);

  fireEvent.press(screen.getByRole("button", { name: "Record entry" }));

  await waitFor(() => expect(screen.getPathname()).toMatch(entryPath));
  expectAnnounced("Entry recorded.");
  expect(await screen.findByRole("header", { name: "Urban Sports" })).toBeTruthy();
  expect(screen.getByText("Pending review")).toBeTruthy();
  expect(screen.getByText("Wall ride at the docks.")).toBeTruthy();
  expect(screen.getByText(/Oct 1, 2026, 10:00/)).toBeTruthy();
});

test("a Player records a multi-member Entry, which waits on the teammate's evidence", async () => {
  let seeded: Season | undefined;
  const { screen } = await renderAt("/entries/new", {
    as: "user_2026_captain",
    seed: async (t) => (seeded = await seedNightOwls(t)),
  });

  const you = await screen.findByRole("checkbox", { name: "Casey (you)" });
  expect(you.props.accessibilityState).toMatchObject({ checked: true, disabled: true });
  fireEvent.press(screen.getByRole("checkbox", { name: "Morgan" }));
  await pickDay(screen, OCT_1_10AM_LISBON);
  await addFromLibrary(screen, 2);

  fireEvent.press(screen.getByRole("button", { name: "Record entry" }));

  await waitFor(() => expect(screen.getPathname()).toMatch(entryPath));
  expect(await screen.findByText("Incomplete")).toBeTruthy();
  const casey = within(screen.getByTestId(`fulfilment-${seeded!.caseyId}`));
  expect(casey.getByText("Fulfilled")).toBeTruthy();
  await waitFor(() =>
    expect(casey.getAllByRole("link", { name: /^Open evidence/ })).toHaveLength(2),
  );
  expect(
    within(screen.getByTestId(`fulfilment-${seeded!.morganId}`)).getByText("Waiting"),
  ).toBeTruthy();
});

test("a Cap the Entry would break is refused inline as a sentence naming the member, the day and the limit", async () => {
  const { screen } = await renderAt("/entries/new", {
    as: "user_2026_member",
    seed: async (t) => {
      const season = await seedNightOwls(t);
      await seedEntry(t, {
        teamId: season.teamId,
        occurredAt: Date.UTC(2026, 9, 1, 7),
        status: "pending",
        roster: [{ userId: season.morganId, evidence: 1 }],
      });
      return season;
    },
  });

  await pickDay(screen, OCT_1_10AM_LISBON);
  await addFromLibrary(screen, 1);
  fireEvent.press(screen.getByRole("button", { name: "Record entry" }));

  expect(
    await screen.findByText("Morgan already has 1 entry on Oct 1 (limit: 1 per person per day)."),
  ).toBeTruthy();
  expect(screen.getPathname()).toBe("/entries/new");
});

test("recording with no evidence asks for the Competition's range and sends nothing", async () => {
  const { screen, mutation } = await renderAt("/entries/new", {
    as: "user_2026_member",
    seed: seedNightOwls,
  });

  fireEvent.press(await screen.findByRole("button", { name: "Record entry" }));

  expect(await screen.findByText("Add 1 to 5 images.")).toBeTruthy();
  expect(mutation.mock.calls.some(([, args]) => args !== undefined && "storageIds" in args)).toBe(
    false,
  );
});

test("the picker offers only what is left of the allowance, and Add evidence goes once it is used up", async () => {
  const { screen } = await renderAt("/entries/new", {
    as: "user_2026_member",
    seed: seedNightOwls,
  });

  await addFromLibrary(screen, 2);
  expect(ImagePicker.launchImageLibraryAsync).toHaveBeenLastCalledWith(
    expect.objectContaining({ allowsMultipleSelection: true, selectionLimit: 5 }),
  );

  // A library that ignores the limit still only fills the three places left.
  await addFromLibrary(screen, 4);
  expect(ImagePicker.launchImageLibraryAsync).toHaveBeenLastCalledWith(
    expect.objectContaining({ selectionLimit: 3 }),
  );
  await waitFor(() =>
    expect(screen.getAllByRole("button", { name: /^Remove image/ })).toHaveLength(5),
  );
  expect(screen.getByText("5 of 5 images")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Add evidence" })).toBeNull();

  fireEvent.press(screen.getByRole("button", { name: "Remove image 2" }));
  expect(screen.getAllByRole("button", { name: /^Remove image/ })).toHaveLength(4);

  jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValueOnce({
    canceled: false,
    assets: [{ uri: "file:///camera.jpg", width: 3024, height: 4032 }],
  });
  fireEvent.press(screen.getByRole("button", { name: "Add evidence" }));
  fireEvent.press(await screen.findByRole("button", { name: "Take photo" }));
  await waitFor(() =>
    expect(screen.getAllByRole("button", { name: /^Remove image/ })).toHaveLength(5),
  );
});

// --- Fulfil Participation ---

type OpenEntry = Season & { openId: Id<"entries"> };

// An incomplete Entry on 1 Oct: Casey created it with two images, Morgan has yet to fulfil.
async function seedOpenEntry(t: TestBackend): Promise<OpenEntry> {
  const season = await seedNightOwls(t);
  const openId = await seedEntry(t, {
    teamId: season.teamId,
    occurredAt: OCT_1_10AM_LISBON,
    status: "incomplete",
    roster: [{ userId: season.caseyId, evidence: 2 }, { userId: season.morganId }],
  });
  return { ...season, openId };
}

test("a roster member fulfils their part, and the Entry goes to review", async () => {
  let seeded: OpenEntry | undefined;
  const { screen } = await renderAt<OpenEntry>((s) => `/entries/${s!.openId}/fulfil`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seedOpenEntry(t)),
  });

  expect(await screen.findByText("Fulfil your part")).toBeTruthy();
  await addFromLibrary(screen, 1);
  fireEvent.press(screen.getByRole("button", { name: "Submit evidence" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${seeded!.openId}`));
  expect(await screen.findByText("Pending review")).toBeTruthy();
  const morgan = within(screen.getByTestId(`fulfilment-${seeded!.morganId}`));
  expect(morgan.getByText("Fulfilled")).toBeTruthy();
  await waitFor(() =>
    expect(morgan.getAllByRole("link", { name: /^Open evidence/ })).toHaveLength(1),
  );
});

test("a fulfilled member replaces their evidence with a new set", async () => {
  let seeded: OpenEntry | undefined;
  const { screen } = await renderAt<OpenEntry>((s) => `/entries/${s!.openId}/fulfil`, {
    as: "user_2026_captain",
    seed: async (t) => (seeded = await seedOpenEntry(t)),
  });

  expect(await screen.findByText("Replace your evidence")).toBeTruthy();
  await addFromLibrary(screen, 1);
  fireEvent.press(screen.getByRole("button", { name: "Submit evidence" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${seeded!.openId}`));
  const casey = within(await screen.findByTestId(`fulfilment-${seeded!.caseyId}`));
  await waitFor(() =>
    expect(casey.getAllByRole("link", { name: /^Open evidence/ })).toHaveLength(1),
  );
  expect(screen.getByText("Incomplete")).toBeTruthy();
});

test("fulfilling with no evidence asks for the Competition's range and stays put", async () => {
  const { screen } = await renderAt((s) => `/entries/${s!.openId}/fulfil`, {
    as: "user_2026_member",
    seed: seedOpenEntry,
  });

  fireEvent.press(await screen.findByRole("button", { name: "Submit evidence" }));

  expect(await screen.findByText("Add 1 to 5 images.")).toBeTruthy();
  expect(screen.getPathname()).toMatch(/\/fulfil$/);
});

test("an Entry with nothing left for the viewer to fulfil says so", async () => {
  const { screen } = await renderAt<OpenEntry & { approvedId: Id<"entries"> }>(
    (s) => `/entries/${s!.approvedId}/fulfil`,
    {
      as: "user_2026_member",
      seed: async (t) => {
        const seeded = await seedOpenEntry(t);
        const approvedId = await seedEntry(t, {
          teamId: seeded.teamId,
          occurredAt: Date.UTC(2026, 9, 2, 9),
          status: "approved",
          roster: [{ userId: seeded.morganId, evidence: 1 }],
        });
        return { ...seeded, approvedId };
      },
    },
  );

  expect(await screen.findByText("There is nothing for you to fulfil on this entry.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Submit evidence" })).toBeNull();
});
