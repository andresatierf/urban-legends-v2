import { expect, jest, test } from "@jest/globals";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import * as ImagePicker from "expo-image-picker";
import { fireEvent, waitFor, within } from "expo-router/testing-library";
import { expectTarget } from "./a11y";
import { storeUploadsIn } from "./fakeUploadImage";
import { renderAt } from "./renderAt";
import {
  nameUser,
  remember,
  seedClaim,
  seedEntry,
  seedMission,
  seedSeason,
  userIdOf,
} from "./seed";

jest.mock("../src/entries/uploadImage", () => jest.requireActual("./fakeUploadImage"));

// A claim takes at most 10 images, and the form's picker stops there. To see
// the server's own refusal, this file lets the form believe in one more.
jest.mock("../src/missions/MissionParts", () => ({
  ...jest.requireActual<object>("../src/missions/MissionParts"),
  CLAIM_EVIDENCE_MAX: 11,
}));

// The 2026 fixture's Night Owls has Casey (`user_2026_captain`, Captain) and
// Morgan (`user_2026_member`), and one approved 'Regular' Entry on 15 Sep 2026.
// These tests add a pending 'Urban Sports' Entry on 1 Oct, and two open
// Missions: "Harbour swim", unclaimed, and "Bridge run", with Morgan's pending
// claim (a note, the Regular Entry linked and two images).

type Screen = Awaited<ReturnType<typeof renderAt>>["screen"];

type Seeded = {
  teamId: Id<"teams">;
  morganId: Id<"users">;
  regular: Id<"entries">;
  urban: Id<"entries">;
  harbour: Id<"missions">;
  bridge: Id<"missions">;
  bridgePending: Id<"missionClaims">;
};

async function seeding(t: TestBackend): Promise<Seeded> {
  storeUploadsIn(t);
  const competitionId = await seedSeason(t, "2026");
  await nameUser(t, "user_2026_captain", "Casey");
  await nameUser(t, "user_2026_member", "Morgan");
  await remember(competitionId);
  const morganId = await userIdOf(t, "user_2026_member");
  const { teamId, regular } = await t.run(async (ctx) => ({
    teamId: (await ctx.db.query("teams").collect()).find((row) => row.name === "Night Owls")!._id,
    regular: (await ctx.db.query("entries").first())!._id,
  }));
  const urban = await seedEntry(t, {
    teamId,
    tier: "urbanSports",
    occurredAt: Date.UTC(2026, 9, 1, 9),
    status: "pending",
    roster: [{ userId: morganId, evidence: 1 }],
  });
  const window = { startsAt: Date.UTC(2026, 9, 1), endsAt: Date.UTC(2026, 10, 1) };
  const harbour = await seedMission(t, competitionId, {
    title: "Harbour swim",
    ...window,
    status: "open",
  });
  const bridge = await seedMission(t, competitionId, {
    title: "Bridge run",
    ...window,
    status: "open",
  });
  const bridgePending = await seedClaim(t, {
    missionId: bridge,
    teamId,
    createdBy: morganId,
    status: "pending",
    note: "Every bridge, at dawn.",
    linkedEntryIds: [regular],
    evidence: 2,
  });
  return { teamId, morganId, regular, urban, harbour, bridge, bridgePending };
}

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

async function addFromLibrary(screen: Screen, count: number) {
  pickedFromLibrary(count);
  fireEvent.press(await screen.findByRole("button", { name: "Add evidence" }));
  fireEvent.press(await screen.findByRole("button", { name: "Choose from library" }));
  await waitFor(() =>
    expect(screen.getAllByRole("button", { name: /^Remove image/ })).toHaveLength(count),
  );
}

function claimOf(t: TestBackend, claimId: Id<"missionClaims">) {
  return t.run((ctx) => ctx.db.get(claimId));
}

function evidenceOf(t: TestBackend, claimId: Id<"missionClaims">) {
  return t.run(async (ctx) =>
    (await ctx.db.query("evidence").collect()).filter(
      (row) => row.owner.kind === "missionClaim" && row.owner.missionClaimId === claimId,
    ),
  );
}

// --- Claim Mission ---

test("Claim on the Mission card opens Claim Mission", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt((s: Seeded | undefined) => `/missions/${s!.harbour}`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding(t)),
  });

  fireEvent.press(await screen.findByRole("button", { name: "Claim mission" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/missions/${seeded!.harbour}/claim`));
  expect(await screen.findByLabelText("Note (optional)")).toBeTruthy();
});

test("Claim Mission is a modal form of What, Entries and Proof, with Cancel at the top and the end", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/missions/${s!.harbour}/claim`, {
    as: "user_2026_member",
    seed: seeding,
  });

  for (const section of ["What", "Entries", "Proof"]) {
    expect(await screen.findByRole("heading", { name: section })).toBeTruthy();
  }
  expectTarget(await screen.findByRole("checkbox", { name: /^Urban Sports/ }));
  const cancels = screen.getAllByRole("button", { name: "Cancel" });
  expect(cancels).toHaveLength(2);
  cancels.forEach(expectTarget);
});

test("a note over the limit is the Note Field's error, and no claim is made", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt((s: Seeded | undefined) => `/missions/${s!.harbour}/claim`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding(t)),
  });

  fireEvent.changeText(await screen.findByLabelText("Note (optional)"), "x".repeat(281));
  fireEvent.press(screen.getByRole("button", { name: "Submit claim" }));

  const error = await screen.findByText(/^Keep the note to 280 characters/);
  expect(screen.getByLabelText("Note (optional)").props.accessibilityHint).toContain(
    error.props.children,
  );
  expect(screen.queryByRole("alert")).toBeNull();
  const claims = await t.run((ctx) => ctx.db.query("missionClaims").collect());
  expect(claims.filter((claim) => claim.missionId === seeded!.harbour)).toHaveLength(0);
});

test("a Player claims a Mission with a note, linked Entries and Evidence, and lands on the claim", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt((s: Seeded | undefined) => `/missions/${s!.harbour}/claim`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding(t)),
  });

  fireEvent.changeText(await screen.findByLabelText("Note (optional)"), "Swam the length of it.");
  fireEvent.press(await screen.findByRole("checkbox", { name: /^Urban Sports/ }));
  fireEvent.press(screen.getByRole("checkbox", { name: /^Regular/ }));
  await addFromLibrary(screen, 2);
  fireEvent.press(screen.getByRole("button", { name: "Submit claim" }));

  await waitFor(() => expect(screen.getPathname()).toMatch(/^\/claims\/[^/]+$/));
  const claimId = screen.getPathname().split("/")[2] as Id<"missionClaims">;
  const claim = await claimOf(t, claimId);
  expect(claim).toMatchObject({
    missionId: seeded!.harbour,
    status: "pending",
    note: "Swam the length of it.",
  });
  expect(new Set(claim!.linkedEntryIds)).toEqual(new Set([seeded!.urban, seeded!.regular]));
  expect(await evidenceOf(t, claimId)).toHaveLength(2);
});

test("a claim the Team made meanwhile is refused inline as claimPending", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt((s: Seeded | undefined) => `/missions/${s!.harbour}/claim`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding(t)),
  });
  await screen.findByLabelText("Note (optional)");
  await seedClaim(t, {
    missionId: seeded!.harbour,
    teamId: seeded!.teamId,
    createdBy: seeded!.morganId,
    status: "pending",
  });

  fireEvent.press(screen.getByRole("button", { name: "Submit claim" }));

  expect(
    within(await screen.findByRole("alert")).getByText(
      "Your team already has a claim awaiting review.",
    ),
  ).toBeTruthy();
  expect(screen.getPathname()).toBe(`/missions/${seeded!.harbour}/claim`);
});

test("more images than a claim takes are refused inline as invalidEvidenceCount, and no claim is made", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt((s: Seeded | undefined) => `/missions/${s!.harbour}/claim`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding(t)),
  });

  await addFromLibrary(screen, 11);
  fireEvent.press(screen.getByRole("button", { name: "Submit claim" }));

  expect(await screen.findByText("Add at most 10 images.")).toBeTruthy();
  expect(screen.getPathname()).toBe(`/missions/${seeded!.harbour}/claim`);
  const claims = await t.run((ctx) => ctx.db.query("missionClaims").collect());
  expect(claims.filter((claim) => claim.missionId === seeded!.harbour)).toHaveLength(0);
});

test("a Mission the Team cannot claim says why instead of showing the form", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/missions/${s!.bridge}/claim`, {
    as: "user_2026_member",
    seed: seeding,
  });

  expect(await screen.findByText("Your team already has a claim awaiting review.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Submit claim" })).toBeNull();
});

// --- Edit claim ---

test("Edit on the MissionClaim screen opens Edit claim", async () => {
  let seeded: Seeded | undefined;
  const { screen } = await renderAt((s: Seeded | undefined) => `/claims/${s!.bridgePending}`, {
    as: "user_2026_member",
    seed: async (t) => (seeded = await seeding(t)),
  });

  fireEvent.press(await screen.findByRole("link", { name: "Edit claim" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/claims/${seeded!.bridgePending}/edit`));
  expect(await screen.findByDisplayValue("Every bridge, at dawn.")).toBeTruthy();
});

test("editing a claim replaces its Evidence, changes the note and links, and is back on the claim", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt(
    (s: Seeded | undefined) => `/claims/${s!.bridgePending}/edit`,
    {
      as: "user_2026_member",
      seed: async (t) => (seeded = await seeding(t)),
    },
  );
  const before = await evidenceOf(t, seeded!.bridgePending);

  const regular = await screen.findByRole("checkbox", { name: /^Regular/ });
  expect(regular.props.accessibilityState).toMatchObject({ checked: true });
  await waitFor(() =>
    expect(screen.getAllByRole("link", { name: /^Open evidence/ })).toHaveLength(2),
  );
  fireEvent.changeText(screen.getByLabelText("Note (optional)"), "Every bridge, at dusk.");
  fireEvent.press(regular);
  fireEvent.press(screen.getByRole("checkbox", { name: /^Urban Sports/ }));
  fireEvent.press(screen.getByRole("button", { name: "Replace evidence" }));
  await addFromLibrary(screen, 1);
  fireEvent.press(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/claims/${seeded!.bridgePending}`));
  expect(await claimOf(t, seeded!.bridgePending)).toMatchObject({
    note: "Every bridge, at dusk.",
    linkedEntryIds: [seeded!.urban],
  });
  const after = await evidenceOf(t, seeded!.bridgePending);
  expect(after).toHaveLength(1);
  expect(before.map((row) => row._id)).not.toContain(after[0]!._id);
});

test("an edit that leaves Evidence alone keeps it", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt(
    (s: Seeded | undefined) => `/claims/${s!.bridgePending}/edit`,
    {
      as: "user_2026_member",
      seed: async (t) => (seeded = await seeding(t)),
    },
  );
  const before = await evidenceOf(t, seeded!.bridgePending);

  fireEvent.changeText(await screen.findByLabelText("Note (optional)"), "Every bridge, at dusk.");
  fireEvent.press(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/claims/${seeded!.bridgePending}`));
  expect((await evidenceOf(t, seeded!.bridgePending)).map((row) => row._id)).toEqual(
    before.map((row) => row._id),
  );
});

test("an edit with more images than a claim takes is refused inline, and the Evidence stays", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt(
    (s: Seeded | undefined) => `/claims/${s!.bridgePending}/edit`,
    {
      as: "user_2026_member",
      seed: async (t) => (seeded = await seeding(t)),
    },
  );

  fireEvent.press(await screen.findByRole("button", { name: "Replace evidence" }));
  await addFromLibrary(screen, 11);
  fireEvent.press(screen.getByRole("button", { name: "Save changes" }));

  expect(await screen.findByText("Add at most 10 images.")).toBeTruthy();
  expect(screen.getPathname()).toBe(`/claims/${seeded!.bridgePending}/edit`);
  expect(await evidenceOf(t, seeded!.bridgePending)).toHaveLength(2);
});

test("a claim reviewed since the form opened is refused inline as changed meanwhile", async () => {
  let seeded: Seeded | undefined;
  const { screen, t } = await renderAt(
    (s: Seeded | undefined) => `/claims/${s!.bridgePending}/edit`,
    {
      as: "user_2026_member",
      seed: async (t) => (seeded = await seeding(t)),
    },
  );
  await screen.findByLabelText("Note (optional)");
  await t.run((ctx) => ctx.db.patch(seeded!.bridgePending, { status: "approved", reviewedAt: 3 }));

  fireEvent.press(await screen.findByRole("button", { name: "Save changes" }));

  expect(
    within(await screen.findByRole("alert")).getByText(
      "This claim changed in the meantime. Check it and try again.",
    ),
  ).toBeTruthy();
});

test("Edit claim on a claim the viewer may not edit says there is nothing to edit", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/claims/${s!.bridgePending}/edit`, {
    as: "user_2026_member",
    seed: async (t) => {
      const seeded = await seeding(t);
      await t.run((ctx) =>
        ctx.db.patch(seeded.bridgePending, { status: "rejected", reviewedAt: 3 }),
      );
      return seeded;
    },
  });

  expect(await screen.findByText("There is nothing for you to edit on this claim.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Save changes" })).toBeNull();
});

test("a rejected claim offers no Edit", async () => {
  const { screen } = await renderAt((s: Seeded | undefined) => `/claims/${s!.bridgePending}`, {
    as: "user_2026_member",
    seed: async (t) => {
      const seeded = await seeding(t);
      await t.run((ctx) =>
        ctx.db.patch(seeded.bridgePending, { status: "rejected", reviewedAt: 3 }),
      );
      return seeded;
    },
  });

  expect(await screen.findByText("Rejected")).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Edit claim" })).toBeNull();
});
