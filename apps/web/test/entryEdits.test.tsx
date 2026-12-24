import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { type FunctionReference, getFunctionName } from "convex/server";
import { ConvexError } from "convex/values";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { chooseOption } from "./controls";
import { sentClient } from "./recordingTelemetry";
import { renderAt } from "./renderAt";
import { seedFixtures, seedTeam, seedUser, setStatus } from "./seed";

// Correcting an open Entry in place on `entries/:entryId`: inline edit, roster
// adds and removals, withdrawal and deletion.

afterEach(() => {
  toast.dismiss();
});

const CAPTAIN = "user_Alpha_captain"; // "Alpha Lead"
const MEMBER = "user_alpha_member"; // "Sam"
const KIM = "user_alpha_kim"; // "Kim"

// Lisbon is on UTC+0 in March 2026. 9 to 15 March is one ISO week.
const MARCH_10 = Date.UTC(2026, 2, 10, 9, 30);
const MARCH_12 = Date.UTC(2026, 2, 12, 10);
const MARCH_14 = Date.UTC(2026, 2, 14, 18);

type World = Awaited<ReturnType<typeof seedFixtures>> & {
  alpha: Id<"teams">;
  captainId: Id<"users">;
  memberId: Id<"users">;
  kimId: Id<"users">;
  /** Alpha Lead's solo Entry on 10 March, pending. */
  solo: Id<"entries">;
  /** Alpha Lead's Entry on 12 March, waiting on Sam. */
  withSam: Id<"entries">;
  /** Sam's solo Entry on 14 March, pending. */
  samsOwn: Id<"entries">;
};

async function upload(t: TestBackend, clerkUserId: string) {
  const storageId = await t.run((ctx) =>
    ctx.storage.store(new Blob([new Uint8Array(16)], { type: "image/jpeg" })),
  );
  await t.withIdentity({ subject: clerkUserId }).action(api.evidence.registerUpload, { storageId });
  return storageId;
}

function record(
  t: TestBackend,
  clerkUserId: string,
  competitionId: Id<"competitions">,
  fields: { occurredAt: number; roster?: Id<"users">[]; tier?: string },
) {
  return upload(t, clerkUserId).then((storageId) =>
    t.withIdentity({ subject: clerkUserId }).mutation(api.entries.create, {
      competitionId,
      tier: "regular",
      roster: [],
      storageIds: [storageId],
      ...fields,
    }),
  );
}

// The 2026 fixture, active over a window that holds every date used, and Alpha:
// Alpha Lead (Captain), Sam and Kim. Its Caps hold: one Entry per person per
// day, and two group Entries per Team per week. Kim has recorded on 10 March.
async function seedWorld(t: TestBackend): Promise<World> {
  const ids = await seedFixtures(t);
  await t.run((ctx) =>
    ctx.db.patch(ids.c2026, {
      startsAt: Date.UTC(2026, 0, 1),
      endsAt: Date.UTC(2099, 0, 1),
      status: "active",
    }),
  );
  const alpha = await seedTeam(t, ids.c2026, "Alpha", { memberClerkIds: [MEMBER] });
  const kimId = await seedUser(t, KIM, { firstName: "Kim" });
  const [captainId, memberId] = await t.run(async (ctx) => {
    await ctx.db.insert("teamMembers", {
      teamId: alpha,
      userId: kimId,
      competitionId: ids.c2026,
      role: "member",
      joinedAt: 1010,
      createdBy: kimId,
      updatedAt: 1000,
    });
    const members = await ctx.db
      .query("teamMembers")
      .withIndex("by_team", (q) => q.eq("teamId", alpha))
      .collect();
    return members.map((member) => member.userId);
  });

  await record(t, KIM, ids.c2026, { occurredAt: MARCH_10 });
  const solo = await record(t, CAPTAIN, ids.c2026, { occurredAt: MARCH_10, tier: "urbanSports" });
  const withSam = await record(t, CAPTAIN, ids.c2026, {
    occurredAt: MARCH_12,
    roster: [memberId!],
  });
  const samsOwn = await record(t, MEMBER, ids.c2026, { occurredAt: MARCH_14 });
  return {
    ...ids,
    alpha,
    captainId: captainId!,
    memberId: memberId!,
    kimId,
    solo,
    withSam,
    samsOwn,
  };
}

type Which = "solo" | "withSam" | "samsOwn";

async function openEntry(
  which: Which,
  as: string,
  seed: (t: TestBackend) => Promise<World> = seedWorld,
) {
  const rendered = await renderAt((world: World) => `/c/${world.c2026}/entries/${world[which]}`, {
    as,
    seed,
  });
  await screen.findByRole("heading", { level: 1 });
  // The roster renders with the Entry.
  await screen.findByRole("list", { name: "Roster" });
  return rendered;
}

const main = () => within(screen.getByRole("main"));

/** Waits for every dialog to close: an open modal hides `main` from the accessibility tree. */
async function dialogsClosed() {
  await waitFor(() => {
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });
}

/** Saves the inline edit form and confirms it. */
async function saveEdit(form: ReturnType<typeof within>) {
  fireEvent.click(form.getByRole("button", { name: "Save changes" }));
  const confirm = within(
    await screen.findByRole("alertdialog", { name: "Save changes to this entry?" }),
  );
  fireEvent.click(confirm.getByRole("button", { name: "Save changes" }));
  await dialogsClosed();
}

function rosterNames() {
  return [...main().getByRole("list", { name: "Roster" }).children].map(
    (row) => within(row as HTMLElement).getAllByText(/^(Alpha Lead|Sam|Kim)$/)[0]!.textContent,
  );
}

function entry(t: TestBackend, entryId: Id<"entries">) {
  return t.run((ctx) => ctx.db.get("entries", entryId));
}

function rosterOf(t: TestBackend, entryId: Id<"entries">) {
  return t.run(async (ctx) =>
    (
      await ctx.db
        .query("participations")
        .withIndex("by_entry", (q) => q.eq("entryId", entryId))
        .collect()
    ).map((row) => row.userId),
  );
}

describe("inline edit", () => {
  test("Edit moves focus to the form's first field, and Cancel hands it back to Edit", async () => {
    await openEntry("withSam", CAPTAIN);
    const edit = main().getByRole("button", { name: "Edit" });
    fireEvent.click(edit);
    const form = within(await main().findByRole("form", { name: "Edit entry" }));
    await waitFor(() =>
      expect(document.activeElement).toBe(form.getByRole("combobox", { name: "Tier" })),
    );
    expect(edit.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(form.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(main().queryByRole("form", { name: "Edit entry" })).toBeNull());
    expect(document.activeElement).toBe(edit);
  });

  test("the creator changes the Tier, description and when it happened", async () => {
    const { t, seeded } = await openEntry("withSam", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Edit" }));
    const form = within(await main().findByRole("form", { name: "Edit entry" }));
    // The form starts from the Entry as it stands, in the Competition's zone.
    expect((form.getByLabelText("When it happened") as HTMLInputElement).value).toBe(
      "2026-03-12T10:00",
    );

    await chooseOption(form.getByRole("combobox", { name: "Tier" }), "Urban Sports");
    fireEvent.change(form.getByLabelText("When it happened"), {
      target: { value: "2026-03-13T08:15" },
    });
    fireEvent.change(form.getByLabelText("Description (optional)"), {
      target: { value: "Stairs at dawn" },
    });
    await saveEdit(form);

    await waitFor(() => expect(main().queryByRole("form", { name: "Edit entry" })).toBeNull());
    expect(await main().findByRole("heading", { level: 1, name: "Urban Sports" })).toBeTruthy();
    expect(main().getByText("Stairs at dawn")).toBeTruthy();
    expect(main().getByText("Mar 13, 2026, 8:15 AM")).toBeTruthy();
    expect(await entry(t, seeded.withSam)).toMatchObject({
      tier: "urbanSports",
      description: "Stairs at dawn",
      occurredAt: Date.UTC(2026, 2, 13, 8, 15),
    });
  });

  test("a date that breaks a Cap shows the Cap's sentence and keeps the form", async () => {
    const { t, seeded } = await openEntry("withSam", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Edit" }));
    const form = within(await main().findByRole("form", { name: "Edit entry" }));
    fireEvent.change(form.getByLabelText("When it happened"), {
      target: { value: "2026-03-10T18:00" },
    });
    await saveEdit(form);

    expect(
      await form.findByText(
        "Alpha Lead already has 1 entry on Mar 10 (limit: 1 per person per day).",
      ),
    ).toBeTruthy();
    expect((await entry(t, seeded.withSam))!.occurredAt).toBe(MARCH_12);
  });

  test("a date outside the scoring window is refused", async () => {
    await openEntry("withSam", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Edit" }));
    const form = within(await main().findByRole("form", { name: "Edit entry" }));
    fireEvent.change(form.getByLabelText("When it happened"), {
      target: { value: "2025-12-20T10:00" },
    });
    await saveEdit(form);

    expect(
      await form.findByText("That time is outside the scoring window, or still in the future."),
    ).toBeTruthy();
  });

  test("an Entry someone else moved on meanwhile is refused with that reason", async () => {
    const { mutation } = await openEntry("withSam", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Edit" }));
    const form = within(await main().findByRole("form", { name: "Edit entry" }));
    fireEvent.change(form.getByLabelText("Description (optional)"), {
      target: { value: "Too late" },
    });
    mutation.mockImplementationOnce(async () => {
      throw new ConvexError({ code: "invalidTransition" });
    });
    await saveEdit(form);

    expect(
      await form.findByText("This entry changed in the meantime. Check it and try again."),
    ).toBeTruthy();
  });

  test("Cancel leaves the Entry as it was", async () => {
    const { t, seeded } = await openEntry("withSam", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Edit" }));
    const form = within(await main().findByRole("form", { name: "Edit entry" }));
    fireEvent.change(form.getByLabelText("Description (optional)"), {
      target: { value: "Never saved" },
    });
    fireEvent.click(form.getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(main().queryByRole("form", { name: "Edit entry" })).toBeNull());
    expect((await entry(t, seeded.withSam))!.description).toBeUndefined();
  });

  test("saving asks first, and cancelling the confirm keeps the form and the Entry as they were", async () => {
    const { t, seeded } = await openEntry("withSam", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Edit" }));
    const form = within(await main().findByRole("form", { name: "Edit entry" }));
    fireEvent.change(form.getByLabelText("Description (optional)"), {
      target: { value: "Not yet" },
    });
    fireEvent.click(form.getByRole("button", { name: "Save changes" }));

    const confirm = within(
      await screen.findByRole("alertdialog", { name: "Save changes to this entry?" }),
    );
    fireEvent.click(confirm.getByRole("button", { name: "Cancel" }));

    await dialogsClosed();
    expect((main().getByLabelText("Description (optional)") as HTMLTextAreaElement).value).toBe(
      "Not yet",
    );
    expect((await entry(t, seeded.withSam))!.description).toBeUndefined();
  });

  test("sends only what changed, so a description edit leaves when it happened to the second", async () => {
    // Recorded at 10:00:42, which the minute-precision field can't show.
    const seed = async (t: TestBackend) => {
      const world = await seedWorld(t);
      await t.run((ctx) => ctx.db.patch(world.withSam, { occurredAt: MARCH_12 + 42_000 }));
      return world;
    };
    const { t, seeded, mutation } = await openEntry("withSam", CAPTAIN, seed);
    fireEvent.click(main().getByRole("button", { name: "Edit" }));
    const form = within(await main().findByRole("form", { name: "Edit entry" }));
    fireEvent.change(form.getByLabelText("Description (optional)"), {
      target: { value: "Stairs at dawn" },
    });
    await saveEdit(form);

    expect(await main().findByText("Stairs at dawn")).toBeTruthy();
    expect(mutation.mock.calls.map(([, args]) => args)).toContainEqual({
      _client: sentClient,
      entryId: seeded.withSam,
      description: "Stairs at dawn",
    });
    expect(await entry(t, seeded.withSam)).toMatchObject({
      tier: "regular",
      description: "Stairs at dawn",
      occurredAt: MARCH_12 + 42_000,
    });
  });

  test("saving with nothing changed closes the form without a write", async () => {
    const { mutation } = await openEntry("withSam", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Edit" }));
    const form = within(await main().findByRole("form", { name: "Edit entry" }));
    fireEvent.click(form.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(main().queryByRole("form", { name: "Edit entry" })).toBeNull());
    expect(screen.queryByRole("alertdialog")).toBeNull();
    const called = mutation.mock.calls.map(([reference]) =>
      getFunctionName(reference as FunctionReference<"mutation">),
    );
    expect(called).not.toContain("entries:update");
  });

  test("the Captain edits an Entry a member recorded", async () => {
    const { t, seeded } = await openEntry("samsOwn", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Edit" }));
    const form = within(await main().findByRole("form", { name: "Edit entry" }));
    fireEvent.change(form.getByLabelText("Description (optional)"), {
      target: { value: "Checked by the Captain" },
    });
    await saveEdit(form);

    expect(await main().findByText("Checked by the Captain")).toBeTruthy();
    expect((await entry(t, seeded.samsOwn))!.description).toBe("Checked by the Captain");
  });
});

describe("adding members", () => {
  test("the creator adds a Teammate not yet on the roster, which reopens a pending Entry", async () => {
    const { t, seeded } = await openEntry("solo", CAPTAIN, async (t) => {
      const world = await seedWorld(t);
      // Kim's own 10 March Entry would breach the daily Cap; move it away.
      await t.run(async (ctx) => {
        const kims = (await ctx.db.query("entries").collect()).filter(
          (row) => row.createdBy === world.kimId,
        );
        for (const row of kims)
          await ctx.db.patch("entries", row._id, { occurredAt: Date.UTC(2026, 1, 2, 12) });
      });
      return world;
    });
    expect(main().getByText("Pending review")).toBeTruthy();

    fireEvent.click(await main().findByRole("button", { name: "Add members" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Add members" }));
    // Only live Teammates not yet on the roster are offered.
    expect(dialog.queryByRole("checkbox", { name: "Alpha Lead" })).toBeNull();
    fireEvent.click(dialog.getByRole("checkbox", { name: "Kim" }));
    fireEvent.click(dialog.getByRole("button", { name: "Add" }));

    await dialogsClosed();
    await waitFor(() => expect(rosterNames()).toEqual(["Alpha Lead", "Kim"]));
    expect(main().getByText("Incomplete")).toBeTruthy();
    expect(await rosterOf(t, seeded.solo)).toEqual([seeded.captainId, seeded.kimId]);
    expect((await entry(t, seeded.solo))!.status).toBe("incomplete");
  });

  test("an added member who would break a Cap is refused with the Cap's sentence", async () => {
    const { t, seeded } = await openEntry("solo", CAPTAIN);
    fireEvent.click(await main().findByRole("button", { name: "Add members" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Add members" }));
    fireEvent.click(dialog.getByRole("checkbox", { name: "Kim" }));
    fireEvent.click(dialog.getByRole("button", { name: "Add" }));

    expect(
      await dialog.findByText("Kim already has 1 entry on Mar 10 (limit: 1 per person per day)."),
    ).toBeTruthy();
    expect(await rosterOf(t, seeded.solo)).toEqual([seeded.captainId]);
  });

  test("the Captain adds a member to an Entry a member recorded", async () => {
    const { t, seeded } = await openEntry("samsOwn", CAPTAIN);
    fireEvent.click(await main().findByRole("button", { name: "Add members" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Add members" }));
    fireEvent.click(dialog.getByRole("checkbox", { name: "Kim" }));
    fireEvent.click(dialog.getByRole("button", { name: "Add" }));

    await dialogsClosed();
    await waitFor(() => expect(rosterNames()).toEqual(["Sam", "Kim"]));
    expect(await rosterOf(t, seeded.samsOwn)).toEqual([seeded.memberId, seeded.kimId]);
  });

  test("with the whole Team on the roster there is no one to add", async () => {
    await openEntry("withSam", CAPTAIN, async (t) => {
      const world = await seedWorld(t);
      await t.run((ctx) =>
        ctx.db.insert("participations", {
          entryId: world.withSam,
          userId: world.kimId,
          teamId: world.alpha,
          competitionId: world.c2026,
          createdBy: world.captainId,
          updatedAt: 1000,
        }),
      );
      return world;
    });
    expect(main().getByRole("button", { name: "Edit" })).toBeTruthy();
    expect(main().queryByRole("button", { name: "Add members" })).toBeNull();
  });
});

describe("removing a member", () => {
  test("the creator removes a member behind a confirm, and can't remove themselves", async () => {
    const { t, seeded } = await openEntry("withSam", CAPTAIN);
    expect(main().queryByRole("button", { name: "Remove Alpha Lead" })).toBeNull();

    fireEvent.click(main().getByRole("button", { name: "Remove Sam" }));
    const confirm = within(
      await screen.findByRole("alertdialog", { name: "Remove Sam from this entry?" }),
    );
    fireEvent.click(confirm.getByRole("button", { name: "Remove" }));

    await dialogsClosed();
    await waitFor(() => expect(rosterNames()).toEqual(["Alpha Lead"]));
    // Everyone left has fulfilled, so the Entry moves on to review.
    expect(await main().findByText("Pending review")).toBeTruthy();
    expect(await rosterOf(t, seeded.withSam)).toEqual([seeded.captainId]);
  });

  test("cancelling the confirm keeps the member", async () => {
    const { t, seeded } = await openEntry("withSam", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Remove Sam" }));
    const confirm = within(
      await screen.findByRole("alertdialog", { name: "Remove Sam from this entry?" }),
    );
    fireEvent.click(confirm.getByRole("button", { name: "Cancel" }));

    await dialogsClosed();
    expect(await rosterOf(t, seeded.withSam)).toEqual([seeded.captainId, seeded.memberId]);
  });

  test("the Captain removes a member from an Entry a member recorded, but not its creator", async () => {
    const { t, seeded } = await openEntry("samsOwn", CAPTAIN, async (t) => {
      const world = await seedWorld(t);
      await t.withIdentity({ subject: MEMBER }).mutation(api.entries.addMembers, {
        entryId: world.samsOwn,
        userIds: [world.kimId],
      });
      return world;
    });
    await waitFor(() => expect(rosterNames()).toEqual(["Sam", "Kim"]));
    expect(main().queryByRole("button", { name: "Remove Sam" })).toBeNull();

    fireEvent.click(main().getByRole("button", { name: "Remove Kim" }));
    const confirm = within(
      await screen.findByRole("alertdialog", { name: "Remove Kim from this entry?" }),
    );
    fireEvent.click(confirm.getByRole("button", { name: "Remove" }));

    await dialogsClosed();
    await waitFor(() => expect(rosterNames()).toEqual(["Sam"]));
    expect(await rosterOf(t, seeded.samsOwn)).toEqual([seeded.memberId]);
  });
});

describe("deleting", () => {
  test("the creator deletes the Entry behind a confirm and returns to Entries", async () => {
    const { t, seeded, router } = await openEntry("withSam", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Delete entry" }));
    const confirm = within(await screen.findByRole("alertdialog", { name: "Delete this entry?" }));
    fireEvent.click(confirm.getByRole("button", { name: "Delete entry" }));

    await waitFor(() => expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/entries`));
    expect((await entry(t, seeded.withSam))!.status).toBe("deleted");
  });

  test("the Captain deletes an Entry a member recorded", async () => {
    const { t, seeded, router } = await openEntry("samsOwn", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Delete entry" }));
    const confirm = within(await screen.findByRole("alertdialog", { name: "Delete this entry?" }));
    fireEvent.click(confirm.getByRole("button", { name: "Delete entry" }));

    await waitFor(() => expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/entries`));
    expect((await entry(t, seeded.samsOwn))!.status).toBe("deleted");
  });

  test("a refused delete stays in the confirm, and the page stays", async () => {
    const { t, seeded, router, mutation } = await openEntry("withSam", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Delete entry" }));
    const confirm = within(await screen.findByRole("alertdialog", { name: "Delete this entry?" }));
    mutation.mockImplementationOnce(async () => {
      throw new ConvexError({ code: "invalidTransition" });
    });
    fireEvent.click(confirm.getByRole("button", { name: "Delete entry" }));

    expect((await confirm.findByRole("alert")).textContent).toBe(
      "This entry changed in the meantime. Check it and try again.",
    );
    expect(screen.getByRole("alertdialog", { name: "Delete this entry?" })).toBeTruthy();
    expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/entries/${seeded.withSam}`);
    expect((await entry(t, seeded.withSam))!.status).toBe("incomplete");
  });

  test("cancelling keeps the Entry", async () => {
    const { t, seeded, router } = await openEntry("withSam", CAPTAIN);
    fireEvent.click(main().getByRole("button", { name: "Delete entry" }));
    const confirm = within(await screen.findByRole("alertdialog", { name: "Delete this entry?" }));
    fireEvent.click(confirm.getByRole("button", { name: "Cancel" }));

    await dialogsClosed();
    expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/entries/${seeded.withSam}`);
    expect((await entry(t, seeded.withSam))!.status).toBe("incomplete");
  });
});

describe("a plain member", () => {
  test("withdraws their unfulfilled Participation behind a confirm", async () => {
    const { t, seeded } = await openEntry("withSam", MEMBER);
    fireEvent.click(main().getByRole("button", { name: "Withdraw" }));
    const confirm = within(
      await screen.findByRole("alertdialog", { name: "Withdraw from this entry?" }),
    );
    fireEvent.click(confirm.getByRole("button", { name: "Withdraw" }));

    await dialogsClosed();
    await waitFor(() => expect(rosterNames()).toEqual(["Alpha Lead"]));
    expect(await main().findByText("Pending review")).toBeTruthy();
    expect(await rosterOf(t, seeded.withSam)).toEqual([seeded.captainId]);
    expect(main().queryByRole("button", { name: "Withdraw" })).toBeNull();
  });

  test("on someone else's Entry gets no edit, add, remove or delete controls", async () => {
    await openEntry("withSam", MEMBER);
    expect(main().getByRole("button", { name: "Withdraw" })).toBeTruthy();
    expect(main().queryByRole("button", { name: "Edit" })).toBeNull();
    expect(main().queryByRole("button", { name: "Add members" })).toBeNull();
    expect(main().queryByRole("button", { name: /^Remove / })).toBeNull();
    expect(main().queryByRole("button", { name: "Delete entry" })).toBeNull();
  });

  test("a member who has fulfilled can't withdraw", async () => {
    await openEntry("withSam", MEMBER, async (t) => {
      const world = await seedWorld(t);
      const storageId = await upload(t, MEMBER);
      await t.withIdentity({ subject: MEMBER }).mutation(api.entries.fulfil, {
        entryId: world.withSam,
        storageIds: [storageId],
      });
      return world;
    });
    expect(main().getByRole("button", { name: "Replace evidence" })).toBeTruthy();
    expect(main().queryByRole("button", { name: "Withdraw" })).toBeNull();
  });

  test("the creator has no Withdraw on their own Entry", async () => {
    await openEntry("withSam", CAPTAIN);
    expect(main().getByRole("button", { name: "Edit" })).toBeTruthy();
    expect(main().queryByRole("button", { name: "Withdraw" })).toBeNull();
  });
});

describe("controls hidden where the Entry can't change", () => {
  const editControls = ["Edit", "Add members", "Delete entry", "Remove Sam", "Withdraw"];

  function expectNoControls() {
    for (const name of editControls) expect(main().queryByRole("button", { name })).toBeNull();
  }

  test.each(["approved", "rejected"] as const)("on a %s Entry", async (status) => {
    for (const as of [CAPTAIN, MEMBER]) {
      await openEntry("withSam", as, async (t) => {
        const world = await seedWorld(t);
        await t.run((ctx) =>
          ctx.db.patch("entries", world.withSam, {
            status,
            reviewedAt: 2000,
            ...(status === "rejected" && { rejectionReason: "Blurry" }),
          }),
        );
        return world;
      });
      expect(await main().findByText(status === "approved" ? "Approved" : "Rejected")).toBeTruthy();
      expectNoControls();
      // Each render mounts its own app; drop this one before the next.
      cleanup();
    }
  });

  test("once the Competition has ended", async () => {
    await openEntry("withSam", CAPTAIN, async (t) => {
      const world = await seedWorld(t);
      await setStatus(t, world.c2026, "ended");
      return world;
    });
    expect(await main().findByText("Incomplete")).toBeTruthy();
    expectNoControls();
  });
});
