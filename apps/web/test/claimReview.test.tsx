import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { api } from "@urban-legends/backend/api";
import type { Doc, Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { chooseOption, expectInvalidFocus, optionNamesOf } from "./controls";
import { sentClient } from "./recordingTelemetry";
import { renderAt } from "./renderAt";
import { sentEvents } from "./sentEvents";
import { wideViewport } from "./viewport";
import { ledgerTotal, seedAdmin, seedFixtures, seedReviewer, seedTeam } from "./seed";

// A refusal is shown inline as an alert, never as a toast.
const ALERT = '[role="alert"]';

afterEach(() => {
  toast.dismiss();
});

const ALPHA_LEAD = "user_Alpha_captain"; // "Alpha Lead"
const SAM = "user_alpha_member"; // "Sam", on Alpha
const BRAVO_LEAD = "user_Bravo_captain"; // "Bravo Lead"
const REVIEWER = "user_reviewer"; // a Reviewer with no Team

// 10:00 to 18:00 on 12 March 2026 in Lisbon (WET, UTC+0).
const STARTS = Date.UTC(2026, 2, 12, 10);
const ENDS = Date.UTC(2026, 2, 12, 18);

type World = Awaited<ReturnType<typeof seedFixtures>> & {
  alpha: Id<"teams">;
  bravo: Id<"teams">;
  samId: Id<"users">;
  alphaLeadId: Id<"users">;
};

// Both fixtures, the 2026 one active. Alpha (Alpha Lead, Captain, and Sam) and
// Bravo (Bravo Lead alone) beside Night Owls, and `user_reviewer`, a Reviewer
// with no Team.
async function seedWorld(t: TestBackend): Promise<World> {
  const ids = await seedFixtures(t);
  await t.run((ctx) =>
    ctx.db.patch(ids.c2026, {
      startsAt: Date.UTC(2026, 0, 1),
      endsAt: Date.UTC(2099, 0, 1),
      status: "active",
    }),
  );
  const alpha = await seedTeam(t, ids.c2026, "Alpha", { memberClerkIds: [SAM] });
  const bravo = await seedTeam(t, ids.c2026, "Bravo");
  await seedReviewer(t, ids.c2026);
  const [alphaLeadId, samId] = await t.run(async (ctx) => {
    const members = await ctx.db
      .query("teamMembers")
      .withIndex("by_team", (q) => q.eq("teamId", alpha))
      .collect();
    return members.map((member) => member.userId);
  });
  return { ...ids, alpha, bravo, samId: samId!, alphaLeadId: alphaLeadId! };
}

/** Sam, Alpha's member, made a Reviewer of the Competition too. */
function makeSamReviewer(t: TestBackend, { c2026, samId }: World) {
  return t.run((ctx) =>
    ctx.db.insert("competitionRoles", {
      userId: samId,
      competitionId: c2026,
      role: "reviewer",
      createdBy: samId,
      updatedAt: 1000,
    }),
  );
}

type SeededMission = Partial<Pick<Doc<"missions">, "status" | "maxCompletionsPerTeam" | "points">>;

/** An open Mission worth 30 points, once per Team, straight into the table. */
function seedMission(t: TestBackend, world: World, title: string, fields: SeededMission = {}) {
  return t.run((ctx) =>
    ctx.db.insert("missions", {
      competitionId: world.c2026,
      title,
      description: `Do ${title}.`,
      startsAt: STARTS,
      endsAt: ENDS,
      points: 30,
      maxCompletionsPerTeam: 1,
      status: "open",
      createdBy: world.alphaLeadId,
      updatedAt: 1000,
      ...fields,
    }),
  );
}

/** A pending Entry of `teamId` at `occurredAt`, straight into the table. */
function seedEntry(t: TestBackend, world: World, teamId: Id<"teams">, occurredAt: number) {
  return t.run((ctx) =>
    ctx.db.insert("entries", {
      teamId,
      competitionId: world.c2026,
      tier: "regular",
      occurredAt,
      status: "pending",
      createdBy: world.alphaLeadId,
      updatedAt: 1000,
    }),
  );
}

/** A claim made through the real `create` by `clerkUserId`, with `images` of Evidence. */
async function claim(
  t: TestBackend,
  clerkUserId: string,
  missionId: Id<"missions">,
  { images = 0, linkedEntryIds = [] }: { images?: number; linkedEntryIds?: Id<"entries">[] } = {},
) {
  const as = t.withIdentity({ subject: clerkUserId });
  const storageIds: Id<"_storage">[] = [];
  for (let i = 0; i < images; i++) {
    const storageId = await t.run((ctx) =>
      ctx.storage.store(new Blob([new Uint8Array(16)], { type: "image/jpeg" })),
    );
    await as.action(api.evidence.registerUpload, { storageId });
    storageIds.push(storageId);
  }
  return as.mutation(api.missionClaims.create, { missionId, linkedEntryIds, storageIds });
}

const main = () => within(screen.getByRole("main"));
const mainSoon = async () => within(await screen.findByRole("main"));
async function mainHeading(name: string) {
  await screen.findByRole("heading", { level: 1, name });
  return main().getByRole("heading", { level: 1, name });
}

/** The claim page's h1, once the claim has loaded: the h1 renders before it does. */
async function claimHeading() {
  await screen.findByRole("heading", { level: 2, name: "History" });
  return mainHeading("Mission claim");
}

function queueRows() {
  return within(main().getByRole("list", { name: "Claims to review" })).getAllByRole("listitem");
}

describe("the claim review queue", () => {
  type Seeded = World & {
    stairs: Id<"missions">;
    first: Id<"missionClaims">;
    second: Id<"missionClaims">;
  };

  // Bravo claims Stairs with a linked Entry and two images, then Alpha claims
  // Stairs, then Bravo claims Rooftops bare.
  async function seedQueue(t: TestBackend): Promise<Seeded> {
    const world = await seedWorld(t);
    const stairs = await seedMission(t, world, "Stairs");
    const rooftops = await seedMission(t, world, "Rooftops");
    const entry = await seedEntry(t, world, world.bravo, STARTS);
    const first = await claim(t, BRAVO_LEAD, stairs, { images: 2, linkedEntryIds: [entry] });
    await claim(t, ALPHA_LEAD, stairs);
    const second = await claim(t, BRAVO_LEAD, rooftops);
    await makeSamReviewer(t, world);
    return { ...world, stairs, first, second };
  }

  test("lists pending claims oldest first, each by Team, Mission and points, with time waiting and Evidence", async () => {
    const { seeded } = await renderAt((s: Seeded) => `/c/${s.c2026}/review/claims`, {
      as: REVIEWER,
      seed: seedQueue,
    });

    expect(await mainHeading("Review claims")).toBeTruthy();
    await (await mainSoon()).findByRole("list", { name: "Claims to review" });
    const rows = queueRows().map((row) => within(row));
    expect(rows).toHaveLength(3);
    const [first, alphas, second] = rows;
    // Queue rows open the claim; they carry no review actions.
    expect(first!.getByRole("link", { name: "Bravo · Stairs · +30" }).getAttribute("href")).toBe(
      `/c/${seeded.c2026}/review/claims?claim=${seeded.first}`,
    );
    expect(first!.queryByRole("button")).toBeNull();
    expect(first!.getByText("Waiting 1 min")).toBeTruthy();
    expect(first!.getByText("2 images")).toBeTruthy();
    expect(alphas!.getByRole("link", { name: "Alpha · Stairs · +30" })).toBeTruthy();
    expect(second!.getByRole("link", { name: "Bravo · Rooftops · +30" })).toBeTruthy();
    expect(second!.getByText("0 images")).toBeTruthy();
  });

  test("a Reviewer who plays is not offered their own Team's claims", async () => {
    await renderAt((s: Seeded) => `/c/${s.c2026}/review/claims`, { as: SAM, seed: seedQueue });

    await (await mainSoon()).findByRole("list", { name: "Claims to review" });
    expect(queueRows()).toHaveLength(2);
    expect(main().queryByText(/Alpha/)).toBeNull();
  });

  test("an empty queue says so", async () => {
    await renderAt((s: World) => `/c/${s.c2026}/review/claims`, { as: REVIEWER, seed: seedWorld });

    expect(await (await mainSoon()).findByText(/^Nothing to review\./)).toBeTruthy();
  });

  test("Show more raises the limit", async () => {
    await renderAt((s: World) => `/c/${s.c2026}/review/claims`, {
      as: REVIEWER,
      seed: async (t) => {
        const world = await seedWorld(t);
        for (let i = 1; i <= 21; i++)
          await claim(t, BRAVO_LEAD, await seedMission(t, world, `Mission ${i}`));
        return world;
      },
    });

    await (await mainSoon()).findByRole("list", { name: "Claims to review" });
    await waitFor(() => expect(queueRows()).toHaveLength(20));
    fireEvent.click(main().getByRole("button", { name: "Show more" }));
    await waitFor(() => expect(queueRows()).toHaveLength(21));
    expect(main().queryByRole("button", { name: "Show more" })).toBeNull();
  });
});

describe("the claim review pane, from lg up", () => {
  wideViewport();

  // Bravo claims Stairs with a linked Entry and two images, then Rooftops bare.
  async function seedTwo(t: TestBackend) {
    const world = await seedWorld(t);
    const stairs = await seedMission(t, world, "Stairs");
    const rooftops = await seedMission(t, world, "Rooftops");
    const entry = await seedEntry(t, world, world.bravo, STARTS);
    const first = await claim(t, BRAVO_LEAD, stairs, { images: 2, linkedEntryIds: [entry] });
    await claim(t, BRAVO_LEAD, rooftops);
    return { ...world, first };
  }

  test("shows the oldest claim beside the queue; after a rejection the next opens", async () => {
    const { t, seeded } = await renderAt((s: World) => `/c/${s.c2026}/review/claims`, {
      as: REVIEWER,
      seed: seedTwo,
    });

    await (await mainSoon()).findByRole("list", { name: "Claims to review" });
    const pane = within(main().getByRole("region", { name: "Stairs" }));
    expect(await pane.findByRole("button", { name: "Evidence 2" })).toBeTruthy();
    // The Team shows once, under the heading; what approving awards sits above the actions.
    expect(pane.getAllByText("Bravo")).toHaveLength(1);
    expect(pane.getByText("Approving awards 30 points.")).toBeTruthy();
    expect(pane.getByRole("link", { name: "Regular" })).toBeTruthy();
    fireEvent.click(
      within(pane.getByRole("group", { name: "Review" })).getByRole("button", { name: "Reject" }),
    );
    const dialog = within(await screen.findByRole("dialog", { name: "Reject this claim" }));
    fireEvent.change(dialog.getByLabelText("Reason"), { target: { value: "No proof" } });
    fireEvent.click(dialog.getByRole("button", { name: "Reject" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await main().findByRole("heading", { level: 2, name: "Rooftops" })).toBeTruthy();
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe(
        "Rejected Bravo · Stairs. 1 left to review.",
      ),
    );
    // A rejection has no Undo.
    expect(main().getByText("Rejected Bravo · Stairs.")).toBeTruthy();
    expect(main().queryByRole("button", { name: "Undo" })).toBeNull();
    expect((await t.run((ctx) => ctx.db.get("missionClaims", seeded.first)))!.status).toBe(
      "rejected",
    );
  });

  test("A approves the shown claim at once, and Undo reverses it with a set reason", async () => {
    const { t, seeded, telemetry } = await renderAt((s: World) => `/c/${s.c2026}/review/claims`, {
      as: REVIEWER,
      seed: seedTwo,
    });

    await (await mainSoon()).findByRole("list", { name: "Claims to review" });
    const pane = within(main().getByRole("region", { name: "Stairs" }));
    await pane.findByRole("button", { name: "Approve" });
    const h1 = main().getByRole("heading", { level: 1 });
    h1.focus();
    fireEvent.keyDown(h1, { key: "a" });

    expect(await main().findByRole("heading", { level: 2, name: "Rooftops" })).toBeTruthy();
    expect(main().getByText("Approved Bravo · Stairs.")).toBeTruthy();
    await waitFor(async () => expect(await ledgerTotal(t, seeded.bravo)).toBe(30));
    fireEvent.click(main().getByRole("button", { name: "Undo" }));

    expect(
      await main().findByText(
        "Approval undone: Bravo · Stairs is rejected and its points reversed.",
      ),
    ).toBeTruthy();
    expect(await t.run((ctx) => ctx.db.get("missionClaims", seeded.first))).toMatchObject({
      status: "rejected",
      rejectionReason: "Approval undone by the reviewer.",
    });
    expect(await ledgerTotal(t, seeded.bravo)).toBe(0);
    expect(sentEvents(telemetry, "review_undone", "review_shortcut_used")).toEqual([
      ["review_shortcut_used", { action: "approve" }],
      ["review_undone", { kind: "mission_claim" }],
    ]);
  });
});

describe("reviewing on the claim detail", () => {
  type Seeded = World & { missionId: Id<"missions">; claimId: Id<"missionClaims"> };
  const claimPath = (s: Seeded) => `/c/${s.c2026}/missions/${s.missionId}/claims/${s.claimId}`;

  // Alpha's pending claim on Stairs, worth 30 points.
  async function seedPending(t: TestBackend): Promise<Seeded> {
    const world = await seedWorld(t);
    const missionId = await seedMission(t, world, "Stairs");
    const claimId = await claim(t, ALPHA_LEAD, missionId, { images: 1 });
    return { ...world, missionId, claimId };
  }

  /** `seedPending`, rejected by the Reviewer. */
  async function seedRejected(t: TestBackend): Promise<Seeded> {
    const seeded = await seedPending(t);
    await t.withIdentity({ subject: REVIEWER }).mutation(api.missionClaims.reject, {
      claimId: seeded.claimId,
      from: "pending",
      reason: "Blurry",
    });
    return seeded;
  }

  const claimOf = (t: TestBackend, claimId: Id<"missionClaims">) =>
    t.run((ctx) => ctx.db.get(claimId));
  const reviewActions = () => main().getByRole("group", { name: "Review" });

  test("approving says what it awards, then lands the points in one action", async () => {
    const { t, seeded, mutation } = await renderAt(claimPath, { as: REVIEWER, seed: seedPending });
    await claimHeading();

    expect(main().getByText("Approving awards 30 points.")).toBeTruthy();
    fireEvent.click(within(reviewActions()).getByRole("button", { name: "Approve" }));

    expect(await screen.findByText("Claim approved.")).toBeTruthy();
    expect(mutation.mock.calls.map(([, args]) => args)).toContainEqual({
      _client: sentClient,
      claimId: seeded.claimId,
      from: "pending",
    });
    await waitFor(() =>
      expect(main().getByRole("heading", { level: 1 }).parentElement!.textContent).toContain(
        "Approved",
      ),
    );
    expect((await claimOf(t, seeded.claimId))!.status).toBe("approved");
    expect(await ledgerTotal(t, seeded.alpha)).toBe(30);
  });

  test("rejecting needs a reason, which the claim then shows", async () => {
    const { t, seeded, mutation } = await renderAt(claimPath, { as: REVIEWER, seed: seedPending });
    await claimHeading();

    fireEvent.click(within(reviewActions()).getByRole("button", { name: "Reject" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Reject this claim" }));
    expect(dialog.getByText("The team sees your reason.")).toBeTruthy();
    fireEvent.change(dialog.getByLabelText("Reason"), { target: { value: "   " } });
    fireEvent.click(dialog.getByRole("button", { name: "Reject" }));
    expect(await dialog.findByText("A reason needs 1 to 200 characters.")).toBeTruthy();
    expect(mutation).not.toHaveBeenCalledWith(api.missionClaims.reject, expect.anything());

    fireEvent.change(dialog.getByLabelText("Reason"), { target: { value: "Only one staircase" } });
    fireEvent.click(dialog.getByRole("button", { name: "Reject" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await main().findByText("Only one staircase")).toBeTruthy();
    expect(await claimOf(t, seeded.claimId)).toMatchObject({
      status: "rejected",
      rejectionReason: "Only one staircase",
    });
  });

  test("rejecting an approved claim reverses its points", async () => {
    const { t, seeded } = await renderAt(claimPath, {
      as: REVIEWER,
      seed: async (t) => {
        const seeded = await seedPending(t);
        await t.withIdentity({ subject: REVIEWER }).mutation(api.missionClaims.approve, {
          claimId: seeded.claimId,
          from: "pending",
        });
        return seeded;
      },
    });
    await claimHeading();
    expect(within(reviewActions()).queryByRole("button", { name: "Approve" })).toBeNull();

    fireEvent.click(within(reviewActions()).getByRole("button", { name: "Reject" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Reject this claim" }));
    expect(
      dialog.getByText("Rejecting reverses its points. The team sees your reason."),
    ).toBeTruthy();
    fireEvent.change(dialog.getByLabelText("Reason"), { target: { value: "Wrong town" } });
    fireEvent.click(dialog.getByRole("button", { name: "Reject" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await main().findByText("Wrong town")).toBeTruthy();
    expect(await ledgerTotal(t, seeded.alpha)).toBe(0);
  });

  test("a rejected claim is approved again at the Mission's points", async () => {
    const { t, seeded, mutation } = await renderAt(claimPath, { as: REVIEWER, seed: seedRejected });
    await claimHeading();
    expect(within(reviewActions()).queryByRole("button", { name: "Reject" })).toBeNull();

    expect(main().getByText("Approving awards 30 points.")).toBeTruthy();
    fireEvent.click(within(reviewActions()).getByRole("button", { name: "Approve again" }));

    expect(await screen.findByText("Claim approved.")).toBeTruthy();
    expect(mutation.mock.calls.map(([, args]) => args)).toContainEqual({
      _client: sentClient,
      claimId: seeded.claimId,
      from: "rejected",
    });
    await waitFor(() => expect(main().queryByText(/^Reason:/)).toBeNull());
    expect(await ledgerTotal(t, seeded.alpha)).toBe(30);
  });

  test("sends the status the page showed: one changed meanwhile is an alert", async () => {
    const { t, seeded, mutation } = await renderAt(claimPath, {
      as: REVIEWER,
      seed: async (t) => {
        const seeded = await seedPending(t);
        await seedAdmin(t);
        return seeded;
      },
    });
    await claimHeading();

    // An Admin rejects it just before this Reviewer's approval reaches the server.
    const send = mutation.getMockImplementation()!;
    mutation.mockImplementationOnce(async (...args) => {
      await t.withIdentity({ subject: "user_admin" }).mutation(api.missionClaims.reject, {
        claimId: seeded.claimId,
        from: "pending",
        reason: "Not stairs",
      });
      return send(...args);
    });
    fireEvent.click(within(reviewActions()).getByRole("button", { name: "Approve" }));

    expect(
      await screen.findByText("This claim changed in the meantime. Check it and try again.", {
        selector: ALERT,
      }),
    ).toBeTruthy();
    expect((await claimOf(t, seeded.claimId))!.status).toBe("rejected");
  });

  test("a re-approval past the completion limit is an alert", async () => {
    const { t, seeded } = await renderAt(claimPath, {
      as: REVIEWER,
      seed: async (t) => {
        const seeded = await seedRejected(t);
        // Once it is rejected Alpha claims again, and that claim is approved.
        const again = await claim(t, ALPHA_LEAD, seeded.missionId);
        await t
          .withIdentity({ subject: REVIEWER })
          .mutation(api.missionClaims.approve, { claimId: again, from: "pending" });
        return seeded;
      },
    });
    await claimHeading();

    fireEvent.click(within(reviewActions()).getByRole("button", { name: "Approve again" }));

    expect(
      await screen.findByText("This team has already used every completion of this mission.", {
        selector: ALERT,
      }),
    ).toBeTruthy();
    expect((await claimOf(t, seeded.claimId))!.status).toBe("rejected");
    expect(await ledgerTotal(t, seeded.alpha)).toBe(30);
  });

  test("the Team's own members see no review actions", async () => {
    await renderAt(claimPath, {
      as: SAM,
      seed: async (t) => {
        const seeded = await seedPending(t);
        await makeSamReviewer(t, seeded);
        return seeded;
      },
    });
    await claimHeading();

    expect(main().queryByRole("group", { name: "Review" })).toBeNull();
    expect(main().queryByRole("button", { name: "Approve" })).toBeNull();
  });
});

describe("Record completion", () => {
  type Seeded = World & { missionId: Id<"missions">; bravoEntry: Id<"entries"> };
  const missionPath = (s: Seeded) => `/c/${s.c2026}/missions/${s.missionId}`;

  // Stairs, open, with one pending Entry of Bravo's and one of Alpha's to link.
  async function seedOpen(t: TestBackend, fields: SeededMission = {}): Promise<Seeded> {
    const world = await seedWorld(t);
    const missionId = await seedMission(t, world, "Stairs", fields);
    const bravoEntry = await seedEntry(t, world, world.bravo, STARTS);
    await seedEntry(t, world, world.alpha, STARTS - 3_600_000);
    await makeSamReviewer(t, world);
    return { ...world, missionId, bravoEntry };
  }

  async function openDialog() {
    fireEvent.click(await (await mainSoon()).findByRole("button", { name: "Record completion" }));
    return within(await screen.findByRole("dialog", { name: "Record a completion" }));
  }

  const teamPicker = (dialog: ReturnType<typeof within>) =>
    dialog.getByRole("combobox", { name: "Team" });

  test("records an approved completion for the picked Team with a note and its Entries", async () => {
    const { t, seeded, router } = await renderAt(missionPath, { as: REVIEWER, seed: seedOpen });
    await mainHeading("Stairs");

    const dialog = await openDialog();
    expect(await optionNamesOf(teamPicker(dialog))).toEqual(["Alpha", "Bravo", "Night Owls"]);
    await chooseOption(teamPicker(dialog), "Bravo");
    const linked = within(await dialog.findByRole("group", { name: "Linked entries" }));
    const boxes = await linked.findAllByRole("checkbox");
    expect(boxes).toHaveLength(1);
    fireEvent.click(boxes[0]!);

    // The note is required, and Record focuses it.
    fireEvent.click(dialog.getByRole("button", { name: "Record" }));
    await waitFor(() =>
      expectInvalidFocus(dialog.getByLabelText("Note"), "A note needs 1 to 200 characters."),
    );

    fireEvent.change(dialog.getByLabelText("Note"), {
      target: { value: "Saw them climb every one." },
    });
    fireEvent.click(dialog.getByRole("button", { name: "Record" }));

    expect(await screen.findByText("Completion recorded.")).toBeTruthy();
    const claims = await t.run(async (ctx) =>
      (await ctx.db.query("missionClaims").collect()).filter(
        (row) => row.missionId === seeded.missionId,
      ),
    );
    expect(claims).toHaveLength(1);
    expect(claims[0]).toMatchObject({
      teamId: seeded.bravo,
      initiator: "reviewer",
      status: "approved",
      note: "Saw them climb every one.",
      linkedEntryIds: [seeded.bravoEntry],
    });
    expect(await ledgerTotal(t, seeded.bravo)).toBe(30);
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(
        `/c/${seeded.c2026}/missions/${seeded.missionId}/claims/${claims[0]!._id}`,
      ),
    );
  });

  test("the Team picker leaves out the viewer's own Team", async () => {
    await renderAt(missionPath, { as: SAM, seed: seedOpen });
    await mainHeading("Stairs");

    const dialog = await openDialog();
    expect(await optionNamesOf(teamPicker(dialog))).toEqual(["Bravo", "Night Owls"]);
  });

  test("works on a closed Mission too", async () => {
    await renderAt(missionPath, { as: REVIEWER, seed: (t) => seedOpen(t, { status: "closed" }) });
    await mainHeading("Stairs");

    expect(await main().findByRole("button", { name: "Record completion" })).toBeTruthy();
  });

  test("a Team with no completions left is an alert, and the dialog stays", async () => {
    const { t, seeded } = await renderAt(missionPath, {
      as: REVIEWER,
      seed: async (t) => {
        const seeded = await seedOpen(t);
        const done = await claim(t, BRAVO_LEAD, seeded.missionId);
        await t
          .withIdentity({ subject: REVIEWER })
          .mutation(api.missionClaims.approve, { claimId: done, from: "pending" });
        return seeded;
      },
    });
    await mainHeading("Stairs");

    const dialog = await openDialog();
    await chooseOption(teamPicker(dialog), "Bravo");
    fireEvent.change(dialog.getByLabelText("Note"), { target: { value: "Again" } });
    fireEvent.click(dialog.getByRole("button", { name: "Record" }));

    expect(
      await screen.findByText("This team has already used every completion of this mission.", {
        selector: ALERT,
      }),
    ).toBeTruthy();
    expect(screen.getByRole("dialog", { name: "Record a completion" })).toBeTruthy();
    expect(await ledgerTotal(t, seeded.bravo)).toBe(30);
  });

  test("a Player without a Competition role gets no Record completion", async () => {
    await renderAt(missionPath, { as: BRAVO_LEAD, seed: seedOpen });
    await mainHeading("Stairs");

    expect(main().queryByRole("button", { name: "Record completion" })).toBeNull();
  });
});
