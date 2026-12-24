import { afterEach, describe, expect, jest, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import * as ImagePicker from "expo-image-picker";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { Platform } from "react-native";
import { expectAnnounced, expectDisabledWithReason, expectTarget } from "./a11y";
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

// What the form wrote: a member's Participation in an Entry, fulfilled or not, with its image count.
async function participationOf(t: TestBackend, entryId: string, userId: Id<"users">) {
  return act(() =>
    t.run(async (ctx) => {
      const row = await ctx.db
        .query("participations")
        .withIndex("by_entry_and_user", (q) =>
          q.eq("entryId", entryId as Id<"entries">).eq("userId", userId),
        )
        .unique();
      if (row === null) return null;
      const evidence = await ctx.db
        .query("evidence")
        .withIndex("by_participation", (q) => q.eq("owner.participationId", row._id))
        .collect();
      return { fulfilled: row.fulfilledAt !== undefined, images: evidence.length };
    }),
  );
}

const entryIdIn = (pathname: string) => pathname.split("/").at(-1)!;

async function pickDay(screen: Screen, instant: number) {
  fireEvent.press(await screen.findByRole("button", { name: /^Date/ }));
  fireEvent(
    // The picker's native view, the innermost element carrying its `mode`.
    await waitFor(() => screen.UNSAFE_getAllByProps({ mode: "date" }).at(-1)!),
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

test("Record entry is a modal form of What, When, Who and Proof, with Cancel at the top and the end", async () => {
  const { screen } = await renderAt("/entries/new", {
    as: "user_2026_member",
    seed: seedNightOwls,
  });

  for (const section of ["What", "When", "Who", "Proof"]) {
    expect(await screen.findByRole("heading", { name: section })).toBeTruthy();
  }
  expect(screen.getByLabelText("Tier").props.role).toBe("radiogroup");
  expectTarget(screen.getByRole("radio", { name: "Urban Sports" }));
  const [top, end] = screen.getAllByRole("button", { name: "Cancel" });
  expectTarget(top!);
  expectTarget(end!);
  expectTarget(screen.getByRole("button", { name: "Record entry" }));
});

test("Cancel leaves Record entry without recording anything", async () => {
  const { screen, t } = await renderAt("/entries", {
    as: "user_2026_member",
    seed: seedNightOwls,
  });

  fireEvent.press(await screen.findByRole("link", { name: "Record entry" }));
  await waitFor(() => expect(screen.getPathname()).toBe("/entries/new"));
  fireEvent.press((await screen.findAllByRole("button", { name: "Cancel" })).at(-1)!);

  await waitFor(() => expect(screen.getPathname()).toBe("/entries"));
  expect(await act(() => t.run((ctx) => ctx.db.query("entries").collect()))).toHaveLength(1);
});

test("a Player records a solo Entry with a picked day and a library photo, and lands on it", async () => {
  const { screen, t } = await renderAt("/entries/new", {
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
  const entry = await act(() =>
    t.run((ctx) => ctx.db.get(entryIdIn(screen.getPathname()) as Id<"entries">)),
  );
  expect(entry).toMatchObject({
    status: "pending",
    description: "Wall ride at the docks.",
    occurredAt: OCT_1_10AM_LISBON,
  });
});

test("a Player records a multi-member Entry, which waits on the teammate's evidence", async () => {
  let seeded: Season | undefined;
  const { screen, t } = await renderAt("/entries/new", {
    as: "user_2026_captain",
    seed: async (t) => (seeded = await seedNightOwls(t)),
  });

  const you = await screen.findByRole("checkbox", { name: "Casey (you)" });
  expect(you.props.accessibilityState).toMatchObject({ checked: true });
  expectDisabledWithReason(you, "You recorded it, so you take part.");
  const morgan = screen.getByRole("checkbox", { name: "Morgan" });
  expectTarget(morgan);
  fireEvent.press(morgan);
  await pickDay(screen, OCT_1_10AM_LISBON);
  await addFromLibrary(screen, 2);

  fireEvent.press(screen.getByRole("button", { name: "Record entry" }));

  await waitFor(() => expect(screen.getPathname()).toMatch(entryPath));
  const entryId = entryIdIn(screen.getPathname());
  expect(await participationOf(t, entryId, seeded!.caseyId)).toEqual({
    fulfilled: true,
    images: 2,
  });
  expect(await participationOf(t, entryId, seeded!.morganId)).toEqual({
    fulfilled: false,
    images: 0,
  });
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
    within(await screen.findByRole("alert")).getByText(
      "Morgan already has 1 entry on Oct 1 (limit: 1 per person per day).",
    ),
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
  expect(screen.queryByRole("alert")).toBeNull();
  expect(mutation.mock.calls.some(([, args]) => args !== undefined && "storageIds" in args)).toBe(
    false,
  );
});

test("a description over the limit is the Description Field's error, and nothing is sent", async () => {
  const { screen, mutation } = await renderAt("/entries/new", {
    as: "user_2026_member",
    seed: seedNightOwls,
  });

  fireEvent.changeText(await screen.findByLabelText("Description (optional)"), "x".repeat(281));
  await addFromLibrary(screen, 1);
  fireEvent.press(screen.getByRole("button", { name: "Record entry" }));

  const error = "Keep the description to 280 characters.";
  expect(await screen.findByText(error)).toBeTruthy();
  expect(screen.getByLabelText("Description (optional)").props.accessibilityHint).toContain(error);
  expect(screen.queryByRole("alert")).toBeNull();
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

describe("the calls Record entry makes", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  async function openForm() {
    const rendered = await renderAt("/entries/new", {
      as: "user_2026_member",
      seed: seedNightOwls,
    });
    await rendered.screen.findByRole("button", { name: "Record entry" });
    const failures = () =>
      rendered.telemetry.captured.filter(({ event }) => event === "function_failed");
    return { ...rendered, failures };
  }

  // Records an Entry on `day`, and returns the wide events the backend printed for the app's calls.
  async function record(screen: Screen, day = OCT_1_10AM_LISBON) {
    await pickDay(screen, day);
    await addFromLibrary(screen, 1);
    const log = jest.spyOn(console, "log").mockImplementation(() => {});
    fireEvent.press(screen.getByRole("button", { name: "Record entry" }));
    return () =>
      log.mock.calls
        .map(([line]) => JSON.parse(line as string))
        .filter(({ trigger, platform }) => trigger === "client" && platform);
  }

  const CALLS = ["evidence:generateUploadUrl", "evidence:registerUpload", "entries:create"];

  test("each tell the backend its session, read as it is made, and the platform", async () => {
    const { screen, telemetry, failures } = await openForm();
    telemetry.setSession("session-later");
    const wideEvents = await record(screen);
    await waitFor(() => expect(screen.getPathname()).toMatch(entryPath));

    const client = { platform: "ios", client_release: "local", session_id: "session-later" };
    expect(wideEvents()).toEqual(
      CALLS.map((name) => expect.objectContaining({ function: name, ...client })),
    );
    expect(failures()).toEqual([]);
  });

  test("on Android name that platform", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    const { screen } = await openForm();
    const wideEvents = await record(screen);
    await waitFor(() => expect(screen.getPathname()).toMatch(entryPath));

    expect(wideEvents().map(({ platform }) => platform)).toEqual(CALLS.map(() => "android"));
  });

  test("carry no session while PostHog has none", async () => {
    const { screen, telemetry } = await openForm();
    telemetry.setSession(undefined);
    const wideEvents = await record(screen);
    await waitFor(() => expect(screen.getPathname()).toMatch(entryPath));

    expect(wideEvents()).toHaveLength(CALLS.length);
    for (const event of wideEvents()) expect(event).not.toHaveProperty("session_id");
  });

  test("when refused are reported to PostHog, not to Sentry", async () => {
    const { screen, telemetry, failures } = await openForm();
    await record(screen, Date.UTC(2025, 11, 31, 10));
    expect(await screen.findByRole("alert")).toBeTruthy();

    expect(failures()).toEqual([
      {
        event: "function_failed",
        user: "user_2026_member",
        properties: {
          function: "entries:create",
          session_id: "session-1",
          outcome: "refused",
          refusal_code: "occurredOutsideWindow",
          refusal_kind: "domain",
        },
      },
    ]);
    expect(telemetry.exceptions).toEqual([]);
  });

  // Convex checks a call's arguments before our builders run, so nothing in the backend sees it fail.
  test("when Convex rejects their arguments are reported to Sentry and PostHog", async () => {
    const { screen, mutation, telemetry, failures } = await openForm();
    // What an app older than the backend would send: a field the backend has since dropped.
    const send = mutation.getMockImplementation()!;
    mutation.mockImplementation((reference, args, options) =>
      send(reference, args && "storageIds" in args ? { ...args, points: 3 } : args, options),
    );
    await record(screen);
    expect(await screen.findByRole("alert")).toBeTruthy();

    expect(telemetry.exceptions).toEqual([
      {
        user: "user_2026_member",
        error: expect.objectContaining({ message: expect.stringContaining("points") }),
        context: { tags: { convex_function: "entries:create" } },
        // The one selected, whose Entry this was.
        competition: expect.any(String),
      },
    ]);
    expect(failures()).toEqual([
      {
        event: "function_failed",
        user: "user_2026_member",
        properties: {
          function: "entries:create",
          session_id: "session-1",
          sentry_event_id: "sentry-event-1",
          outcome: "error",
          error_type: "Error",
        },
      },
    ]);
  });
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
  const { screen, t } = await renderAt<OpenEntry>((s) => `/entries/${s!.openId}/fulfil`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seedOpenEntry(t)),
  });

  expect(await screen.findByText("Confirm your part")).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Proof" })).toBeTruthy();
  await addFromLibrary(screen, 1);
  fireEvent.press(screen.getByRole("button", { name: "Submit evidence" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${seeded!.openId}`));
  expect(await participationOf(t, seeded!.openId, seeded!.morganId)).toEqual({
    fulfilled: true,
    images: 1,
  });
  expect(await act(() => t.run((ctx) => ctx.db.get(seeded!.openId)))).toMatchObject({
    status: "pending",
  });
});

test("a fulfilled member replaces their evidence with a new set", async () => {
  let seeded: OpenEntry | undefined;
  const { screen, t } = await renderAt<OpenEntry>((s) => `/entries/${s!.openId}/fulfil`, {
    as: "user_2026_captain",
    seed: async (t) => (seeded = await seedOpenEntry(t)),
  });

  expect(await screen.findByText("Replace your evidence")).toBeTruthy();
  await addFromLibrary(screen, 1);
  fireEvent.press(screen.getByRole("button", { name: "Submit evidence" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/entries/${seeded!.openId}`));
  expect(await participationOf(t, seeded!.openId, seeded!.caseyId)).toEqual({
    fulfilled: true,
    images: 1,
  });
  expect(await act(() => t.run((ctx) => ctx.db.get(seeded!.openId)))).toMatchObject({
    status: "incomplete",
  });
});

test("fulfilling with no evidence asks for the Competition's range and stays put", async () => {
  const { screen } = await renderAt((s) => `/entries/${s!.openId}/fulfil`, {
    as: "user_2026_member",
    seed: seedOpenEntry,
  });

  fireEvent.press(await screen.findByRole("button", { name: "Submit evidence" }));

  expect(await screen.findByText("Add 1 to 5 images.")).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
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

  expect(
    await screen.findByText("There is nothing for you to confirm on this entry."),
  ).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Submit evidence" })).toBeNull();
});
