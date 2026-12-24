import { afterEach, expect, jest, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { inspect } from "node:util";
import { ImageManipulator } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { act, fireEvent, waitFor } from "expo-router/testing-library";
import { renderAt } from "./renderAt";
import { remember, seedSeason } from "./seed";

// What recording an Entry sends to PostHog, over the real upload: only the resizing, and the fetches
// that read the resized file and post it, are stubbed.

const MEMBER = "user_2026_member";
const UPLOADED = "file:///resized.jpg";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

type Season = { competitionId: Id<"competitions">; teamId: Id<"teams"> };

async function seedNightOwls(t: TestBackend): Promise<Season> {
  const competitionId = await seedSeason(t, "2026");
  await t.run((ctx) =>
    ctx.db.patch(competitionId, { startsAt: Date.UTC(2026, 0, 1), endsAt: Date.UTC(2099, 0, 1) }),
  );
  await remember(competitionId);
  const team = await t.run(async (ctx) =>
    (await ctx.db.query("teams").collect()).find((row) => row.name === "Night Owls"),
  );
  return { competitionId, teamId: team!._id };
}

async function openForm() {
  let seeded: Season | undefined;
  const rendered = await renderAt("/entries/new", {
    as: MEMBER,
    seed: async (t) => (seeded = await seedNightOwls(t)),
  });
  await rendered.screen.findByRole("button", { name: "Record entry" });
  const sent = () =>
    rendered.telemetry.sent("entry_form_opened", "evidence_attached", "evidence_upload_failed");
  /** An event as the member's, in the selected Competition. */
  const event = (name: string, properties: object) => ({
    event: name,
    properties,
    user: MEMBER,
    competition: seeded!.competitionId,
  });
  return { ...rendered, seeded: seeded!, sent, event };
}

type Screen = Awaited<ReturnType<typeof openForm>>["screen"];

async function addHeics(screen: Screen, count: number) {
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValueOnce({
    canceled: false,
    assets: Array.from({ length: count }, (_, i) => ({
      uri: `file:///Lia-${i}.heic`,
      width: 100,
      height: 100,
      mimeType: "image/heic",
    })),
  });
  await chooseFromLibrary(screen);
  await waitFor(() =>
    expect(screen.queryAllByRole("button", { name: /^Remove image/ })).toHaveLength(count),
  );
}

async function chooseFromLibrary(screen: Screen) {
  fireEvent.press(await screen.findByRole("button", { name: "Add evidence" }));
  const choose = await screen.findByRole("button", { name: "Choose from library" });
  await act(async () => {
    fireEvent.press(choose);
  });
}

/** Resizing works, and the upload URL answers a post with `respond`. */
function stubUpload(respond: () => Promise<Response>) {
  jest.spyOn(ImageManipulator, "manipulate").mockReturnValue({
    renderAsync: async () => ({ saveAsync: async () => ({ uri: UPLOADED }) }),
  } as never);
  globalThis.fetch = (async (url: unknown) =>
    url === UPLOADED ? new Response("x") : respond()) as typeof fetch;
}

const storing = (t: TestBackend, type: string) => async () =>
  Response.json({
    storageId: await t.run((ctx) => ctx.storage.store(new Blob(["x"], { type }))),
  });

test("opening the form and attaching images are sent, and a recorded Entry fails no upload", async () => {
  const { screen, t, seeded, sent, event } = await openForm();
  stubUpload(storing(t, "image/jpeg"));
  const opened = event("entry_form_opened", { team_id: seeded.teamId });
  expect(sent()).toEqual([opened]);

  // Leaving the library without a pick attaches nothing.
  await chooseFromLibrary(screen);
  await addHeics(screen, 2);
  const attached = event("evidence_attached", { count: 2 });
  expect(sent()).toEqual([opened, attached]);

  fireEvent.press(screen.getByRole("button", { name: "Record entry" }));
  await waitFor(() => expect(screen.getPathname()).toMatch(/^\/entries\/(?!new$)/));
  expect(sent()).toEqual([opened, attached]);
});

type Rendered = Awaited<ReturnType<typeof openForm>>;

test.each([
  {
    stage: "upload_url",
    error_kind: "unexpected",
    fail: ({ t, mutation }: Rendered) => {
      stubUpload(storing(t, "image/jpeg"));
      mutation.mockRejectedValueOnce(new Error("Lia's photo"));
    },
  },
  {
    stage: "upload",
    error_kind: "network",
    fail: () => stubUpload(() => Promise.reject(new TypeError("Network request failed"))),
  },
  {
    stage: "admit",
    error_kind: "invalidUpload",
    fail: ({ t }: Rendered) => stubUpload(storing(t, "text/plain")),
  },
])("an upload failing at $stage is sent with the picked type, not the file", async (failure) => {
  const { fail, ...reported } = failure;
  const rendered = await openForm();
  const { screen, sent, event } = rendered;
  await addHeics(screen, 1);
  fail(rendered);
  fireEvent.press(screen.getByRole("button", { name: "Record entry" }));

  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(sent().at(-1)).toEqual(
    event("evidence_upload_failed", { ...reported, mime: "image/heic" }),
  );
});

test("a photo that cannot be shrunk goes to Sentry once, without its file", async () => {
  const { screen, telemetry, sent } = await openForm();
  await addHeics(screen, 1);
  // Expo's native errors quote the file.
  const failure = Object.assign(new Error("Could not load the image: file:///Lia-0.heic"), {
    code: "ERR_IMAGE_LOADING_FAILED",
  });
  jest.spyOn(ImageManipulator, "manipulate").mockReturnValue({
    renderAsync: () => Promise.reject(failure),
  } as never);
  fireEvent.press(screen.getByRole("button", { name: "Record entry" }));

  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(telemetry.exceptions).toEqual([
    expect.objectContaining({
      user: MEMBER,
      context: { tags: { image_error: "ERR_IMAGE_LOADING_FAILED" } },
    }),
  ]);
  const { error } = telemetry.exceptions[0]!;
  expect(error).toBeInstanceOf(Error);
  expect(inspect(error, { showHidden: true })).not.toMatch(/Lia|heic/);
  // Nothing was uploaded, so no upload failed.
  expect(sent().map(({ event }) => event)).not.toContain("evidence_upload_failed");
});
