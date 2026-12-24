import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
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

// 10:00 on a day of March 2026 in Lisbon (WET, UTC+0).
const march = (day: number) => Date.UTC(2026, 2, day, 10);

type World = Awaited<ReturnType<typeof seedFixtures>> & {
  alpha: Id<"teams">;
  bravo: Id<"teams">;
  samId: Id<"users">;
};

// Both fixtures, the 2026 one active over a window that holds every date the
// tests use. Alpha (Alpha Lead, Captain, and Sam) and Bravo (Bravo Lead alone)
// beside Night Owls, and `user_reviewer`, a Reviewer with no Team.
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
  const samId = await t.run(async (ctx) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", SAM))
      .unique();
    return user!._id;
  });
  return { ...ids, alpha, bravo, samId };
}

async function upload(t: TestBackend, clerkUserId: string, count: number) {
  const ids: Id<"_storage">[] = [];
  for (let i = 0; i < count; i++) {
    const storageId = await t.run((ctx) =>
      ctx.storage.store(new Blob([new Uint8Array(16)], { type: "image/jpeg" })),
    );
    await t
      .withIdentity({ subject: clerkUserId })
      .action(api.evidence.registerUpload, { storageId });
    ids.push(storageId);
  }
  return ids;
}

/** An Entry recorded by `clerkUserId` through the real `entries.create`. */
async function recordEntry(
  t: TestBackend,
  clerkUserId: string,
  competitionId: Id<"competitions">,
  fields: { tier?: string; occurredAt: number; roster?: Id<"users">[]; images?: number },
) {
  const { images = 1, ...rest } = fields;
  const storageIds = await upload(t, clerkUserId, images);
  return t.withIdentity({ subject: clerkUserId }).mutation(api.entries.create, {
    competitionId,
    tier: "regular",
    roster: [],
    storageIds,
    ...rest,
  });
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

const main = () => within(screen.getByRole("main"));
const mainSoon = async () => within(await screen.findByRole("main"));
async function mainHeading(name: string) {
  await screen.findByRole("heading", { level: 1, name });
  return main().getByRole("heading", { level: 1, name });
}

function queueRows() {
  return within(main().getByRole("list", { name: "Entries to review" })).getAllByRole("listitem");
}

describe("the review queue", () => {
  // Bravo's Mar 12 Entry is recorded before its Mar 10 one, and Alpha's in between.
  async function seedQueue(t: TestBackend) {
    const world = await seedWorld(t);
    const first = await recordEntry(t, BRAVO_LEAD, world.c2026, { occurredAt: march(12) });
    const alphas = await recordEntry(t, ALPHA_LEAD, world.c2026, { occurredAt: march(11) });
    const second = await recordEntry(t, BRAVO_LEAD, world.c2026, {
      occurredAt: march(10),
      tier: "urbanSports",
      images: 2,
    });
    await makeSamReviewer(t, world);
    return { ...world, first, second, alphas };
  }

  test("lists pending Entries oldest recorded first, each by Team, Tier and points, with time waiting and Evidence count", async () => {
    const { seeded } = await renderAt(({ c2026 }: World) => `/c/${c2026}/review/entries`, {
      as: REVIEWER,
      seed: seedQueue,
    });

    expect(await mainHeading("Review entries")).toBeTruthy();
    await (await mainSoon()).findByRole("list", { name: "Entries to review" });
    expect(main().getByText("3 waiting, oldest first")).toBeTruthy();
    const rows = queueRows();
    expect(rows).toHaveLength(3);
    const [first, alphas, second] = rows.map((row) => within(row));
    // Queue rows open the item; they carry no review actions.
    expect(first!.getByRole("link", { name: "Bravo · Regular · +2" }).getAttribute("href")).toBe(
      `/c/${seeded.c2026}/review/entries?entry=${seeded.first}`,
    );
    expect(first!.queryByRole("button")).toBeNull();
    expect(first!.getByText("Waiting 1 min")).toBeTruthy();
    expect(first!.getByText("1 image")).toBeTruthy();
    expect(alphas!.getByRole("link", { name: "Alpha · Regular · +2" })).toBeTruthy();
    expect(
      second!.getByRole("link", { name: "Bravo · Urban Sports · +3" }).getAttribute("href"),
    ).toBe(`/c/${seeded.c2026}/review/entries?entry=${seeded.second}`);
    expect(second!.getByText("2 images")).toBeTruthy();
  });

  test("a Reviewer who plays is not offered their own Team's Entries", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/review/entries`, {
      as: SAM,
      seed: seedQueue,
    });

    await (await mainSoon()).findByRole("list", { name: "Entries to review" });
    expect(queueRows().map((row) => within(row).getByRole("link").textContent)).toEqual([
      "Bravo · Regular · +2",
      "Bravo · Urban Sports · +3",
    ]);
    expect(main().queryByText(/Alpha/)).toBeNull();
  });

  test("an Admin sees every Team's", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/review/entries`, {
      as: "user_admin",
      seed: async (t) => {
        const seeded = await seedQueue(t);
        await seedAdmin(t);
        return seeded;
      },
    });

    await (await mainSoon()).findByRole("list", { name: "Entries to review" });
    expect(queueRows()).toHaveLength(3);
  });

  test("an empty queue says so", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/review/entries`, {
      as: REVIEWER,
      seed: seedWorld,
    });

    expect(await (await mainSoon()).findByText(/^Nothing to review\./)).toBeTruthy();
  });

  test("Show more raises the limit", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/review/entries`, {
      as: REVIEWER,
      seed: async (t) => {
        const world = await seedWorld(t);
        // One a day, under the daily Cap.
        for (let day = 1; day <= 21; day++) {
          await recordEntry(t, BRAVO_LEAD, world.c2026, { occurredAt: Date.UTC(2026, 1, day, 12) });
        }
        return world;
      },
    });

    await (await mainSoon()).findByRole("list", { name: "Entries to review" });
    await waitFor(() => expect(queueRows()).toHaveLength(20));
    fireEvent.click(main().getByRole("button", { name: "Show more" }));
    await waitFor(() => expect(queueRows()).toHaveLength(21));
    expect(main().queryByRole("button", { name: "Show more" })).toBeNull();
  });
});

describe("the review pane, from lg up", () => {
  wideViewport();

  // Bravo's Regular Entry (one image), then Bravo's Urban Sports one (two).
  async function seedTwo(t: TestBackend) {
    const world = await seedWorld(t);
    const first = await recordEntry(t, BRAVO_LEAD, world.c2026, { occurredAt: march(12) });
    const second = await recordEntry(t, BRAVO_LEAD, world.c2026, {
      occurredAt: march(10),
      tier: "urbanSports",
      images: 2,
    });
    return { ...world, first, second };
  }

  const pane = () => within(main().getByRole("region", { name: /^Regular|^Urban Sports/ }));

  test("shows the oldest Entry beside the queue: its Evidence, facts and ReviewActions", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/review/entries`, {
      as: REVIEWER,
      seed: seedTwo,
    });

    await (await mainSoon()).findByRole("list", { name: "Entries to review" });
    const [first, second] = queueRows().map((row) => within(row));
    expect(first!.getByRole("link", { name: /Regular/ }).getAttribute("aria-current")).toBe("page");
    expect(second!.getByRole("link", { name: /Urban Sports/ }).hasAttribute("aria-current")).toBe(
      false,
    );

    expect(await pane().findByRole("button", { name: "Evidence 1 from Bravo Lead" })).toBeTruthy();
    expect(pane().getByRole("heading", { level: 2, name: "Regular" })).toBeTruthy();
    // The Team shows once, under the heading; what approving awards sits above the actions.
    expect(pane().getAllByText(/Bravo(?! Lead)/)).toHaveLength(1);
    expect(pane().getByText("Roster").nextElementSibling?.textContent).toBe("Bravo Lead");
    expect(pane().getByText("Approving awards 2 points (individual: 1 of 1).")).toBeTruthy();
    const actions = within(pane().getByRole("group", { name: "Review" }));
    expect(actions.getByRole("button", { name: "Approve" }).getAttribute("aria-keyshortcuts")).toBe(
      "A",
    );
    expect(actions.getByRole("button", { name: "Reject" }).getAttribute("aria-keyshortcuts")).toBe(
      "R",
    );
  });

  test("selecting a row shows that Entry", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/review/entries`, {
      as: REVIEWER,
      seed: seedTwo,
    });

    await (await mainSoon()).findByRole("list", { name: "Entries to review" });
    const link = within(queueRows()[1]!).getByRole("link", { name: /Urban Sports/ });
    fireEvent.click(link);
    expect(await main().findByRole("heading", { level: 2, name: "Urban Sports" })).toBeTruthy();
    await waitFor(() => expect(link.getAttribute("aria-current")).toBe("page"));
    expect(await pane().findByRole("button", { name: "Evidence 2 from Bravo Lead" })).toBeTruthy();
  });

  test("Approve acts at once: the next Entry opens, the number left is announced, and Undo is offered", async () => {
    const { t, seeded } = await renderAt(({ c2026 }: World) => `/c/${c2026}/review/entries`, {
      as: REVIEWER,
      seed: seedTwo,
    });

    await (await mainSoon()).findByRole("list", { name: "Entries to review" });
    fireEvent.click(await pane().findByRole("button", { name: "Approve" }));

    expect(await main().findByRole("heading", { level: 2, name: "Urban Sports" })).toBeTruthy();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe(
        "Approved Bravo · Regular. 1 left to review.",
      ),
    );
    expect(main().getByText("Approved Bravo · Regular.")).toBeTruthy();
    expect(main().getByRole("button", { name: "Undo" })).toBeTruthy();
    expect(queueRows()).toHaveLength(1);
    expect((await t.run((ctx) => ctx.db.get("entries", seeded.first)))!.status).toBe("approved");
  });

  test("Undo rejects the approval with a set reason, reversing its points", async () => {
    const { t, seeded, telemetry } = await renderAt(
      ({ c2026 }: World) => `/c/${c2026}/review/entries`,
      {
        as: REVIEWER,
        seed: seedTwo,
      },
    );

    await (await mainSoon()).findByRole("list", { name: "Entries to review" });
    fireEvent.click(await pane().findByRole("button", { name: "Approve" }));
    await waitFor(async () => expect(await ledgerTotal(t, seeded.bravo)).toBe(2));
    fireEvent.click(await main().findByRole("button", { name: "Undo" }));

    const undone = "Approval undone: Bravo · Regular is rejected and its points reversed.";
    const line = await main().findByText(undone);
    await waitFor(() => expect(document.activeElement).toBe(line));
    expect(main().queryByRole("button", { name: "Undo" })).toBeNull();
    expect(screen.getByRole("status").textContent).toBe(undone);
    expect(await t.run((ctx) => ctx.db.get("entries", seeded.first))).toMatchObject({
      status: "rejected",
      rejectionReason: "Approval undone by the reviewer.",
    });
    expect(await ledgerTotal(t, seeded.bravo)).toBe(0);
    expect(sentEvents(telemetry, "review_undone", "review_shortcut_used")).toEqual([
      ["review_undone", { kind: "entry" }],
    ]);
  });

  test("a shortcut pressed the moment the queue appears already works", async () => {
    let pressed = false;
    // Runs as the list lands in the document, before React's passive effects.
    const appeared = new MutationObserver(() => {
      if (pressed || screen.queryByRole("list", { name: "Entries to review" }) === null) return;
      pressed = true;
      fireEvent.keyDown(main().getByRole("heading", { level: 1 }), { key: "j" });
    });
    appeared.observe(document, { childList: true, subtree: true });
    await renderAt(({ c2026 }: World) => `/c/${c2026}/review/entries`, {
      as: REVIEWER,
      seed: seedTwo,
    });

    await waitFor(() => expect(pressed).toBe(true));
    appeared.disconnect();
    expect(await main().findByRole("heading", { level: 2, name: "Urban Sports" })).toBeTruthy();
  });

  test("J and K move between Entries, A approves and R opens Reject; the hint says so", async () => {
    const { t, seeded, telemetry } = await renderAt(
      ({ c2026 }: World) => `/c/${c2026}/review/entries`,
      {
        as: REVIEWER,
        seed: seedTwo,
      },
    );

    await (await mainSoon()).findByRole("list", { name: "Entries to review" });
    expect(main().getByText("next, previous")).toBeTruthy();
    const h1 = main().getByRole("heading", { level: 1 });
    h1.focus();

    fireEvent.keyDown(h1, { key: "j" });
    expect(await main().findByRole("heading", { level: 2, name: "Urban Sports" })).toBeTruthy();
    const second = within(queueRows()[1]!).getByRole("link");
    await waitFor(() => expect(document.activeElement).toBe(second));
    fireEvent.keyDown(second, { key: "k" });
    expect(await main().findByRole("heading", { level: 2, name: "Regular" })).toBeTruthy();

    // Not with a modifier: Ctrl+R stays the browser's.
    fireEvent.keyDown(h1, { key: "r", ctrlKey: true });
    expect(screen.queryByRole("dialog")).toBeNull();
    // The item K moved to loads afresh, its actions with it.
    await pane().findByRole("button", { name: "Reject" });
    fireEvent.keyDown(h1, { key: "r" });
    const dialog = await screen.findByRole("dialog", { name: "Reject this entry" });
    // Typing in the reason is never a shortcut.
    fireEvent.keyDown(within(dialog).getByLabelText("Reason"), { key: "a" });
    fireEvent.keyDown(within(dialog).getByLabelText("Reason"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect((await t.run((ctx) => ctx.db.get("entries", seeded.first)))!.status).toBe("pending");

    await pane().findByRole("button", { name: "Approve" });
    fireEvent.keyDown(h1, { key: "a" });
    expect(await main().findByText("Approved Bravo · Regular.")).toBeTruthy();
    expect((await t.run((ctx) => ctx.db.get("entries", seeded.first)))!.status).toBe("approved");
    // Moving with J and K is not a review.
    expect(sentEvents(telemetry, "review_undone", "review_shortcut_used")).toEqual([
      ["review_shortcut_used", { action: "reject" }],
      ["review_shortcut_used", { action: "approve" }],
    ]);
  });
});

describe("the review queue on a phone", () => {
  test("each Entry opens on its own page with ReviewActions and a way back", async () => {
    const { seeded } = await renderAt(({ c2026 }: World) => `/c/${c2026}/review/entries`, {
      as: REVIEWER,
      seed: async (t) => {
        const world = await seedWorld(t);
        const first = await recordEntry(t, BRAVO_LEAD, world.c2026, { occurredAt: march(12) });
        return { ...world, first };
      },
    });

    await (await mainSoon()).findByRole("list", { name: "Entries to review" });
    // The list is the page: no item beside it.
    expect(main().queryByRole("group", { name: "Review" })).toBeNull();

    fireEvent.click(within(queueRows()[0]!).getByRole("link", { name: /Regular/ }));
    const heading = await main().findByRole("heading", { level: 2, name: "Regular" });
    expect(main().queryByRole("list", { name: "Entries to review" })).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(heading));
    expect(await main().findByRole("group", { name: "Review" })).toBeTruthy();

    const back = main().getByRole("link", { name: "Back to the queue" });
    expect(back.getAttribute("href")).toBe(`/c/${seeded.c2026}/review/entries`);
    fireEvent.click(back);
    expect(await main().findByRole("list", { name: "Entries to review" })).toBeTruthy();
  });
});

describe("reviewing on the Entry detail", () => {
  type Seeded = World & { solo: Id<"entries">; withSam: Id<"entries"> };

  // Alpha Lead's pending solo Urban Sports Entry on Mar 10, and a Regular one
  // on Mar 12 that Sam has fulfilled too, so pending and group.
  async function seedPending(t: TestBackend): Promise<Seeded> {
    const world = await seedWorld(t);
    const solo = await recordEntry(t, ALPHA_LEAD, world.c2026, {
      occurredAt: march(10),
      tier: "urbanSports",
    });
    const withSam = await recordEntry(t, ALPHA_LEAD, world.c2026, {
      occurredAt: march(12),
      roster: [world.samId],
    });
    const storageIds = await upload(t, SAM, 1);
    await t
      .withIdentity({ subject: SAM })
      .mutation(api.entries.fulfil, { entryId: withSam, storageIds });
    return { ...world, solo, withSam };
  }

  /** `seedPending`, with the solo Entry approved by the Reviewer. */
  async function seedApproved(t: TestBackend): Promise<Seeded> {
    const seeded = await seedPending(t);
    await t
      .withIdentity({ subject: REVIEWER })
      .mutation(api.entries.approve, { entryId: seeded.solo, from: "pending" });
    return seeded;
  }

  function openAt(
    entry: "solo" | "withSam",
    seed: (t: TestBackend) => Promise<Seeded>,
    as = REVIEWER,
  ) {
    return renderAt((seeded: Seeded) => `/c/${seeded.c2026}/entries/${seeded[entry]}`, {
      as,
      seed,
    });
  }

  const entryOf = (t: TestBackend, entryId: Id<"entries">) =>
    t.run((ctx) => ctx.db.get("entries", entryId));
  const reviewActions = () => main().getByRole("group", { name: "Review" });

  test("approving shows what it awards, then lands the points in one action", async () => {
    const { t, seeded } = await openAt("withSam", seedPending);
    await mainHeading("Regular");

    expect(main().getByText("Approving awards 20 points (group: 2 of 2).")).toBeTruthy();
    // Outside a review queue there are no shortcuts to announce.
    const approve = within(reviewActions()).getByRole("button", { name: "Approve" });
    expect(approve.hasAttribute("aria-keyshortcuts")).toBe(false);
    fireEvent.click(approve);

    expect(await screen.findByText("Entry approved.")).toBeTruthy();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(await main().findByText("Approved")).toBeTruthy();
    expect((await entryOf(t, seeded.withSam))!.status).toBe("approved");
    expect(await ledgerTotal(t, seeded.alpha)).toBe(20);
  });

  test("an individual Entry's preview says so", async () => {
    await openAt("solo", seedPending);
    await mainHeading("Urban Sports");

    expect(main().getByText("Approving awards 3 points (individual: 1 of 2).")).toBeTruthy();
  });

  test("rejecting needs a reason, which the Entry then shows", async () => {
    const { t, seeded, mutation } = await openAt("solo", seedPending);
    await mainHeading("Urban Sports");

    fireEvent.click(within(reviewActions()).getByRole("button", { name: "Reject" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Reject this entry" }));
    expect(dialog.getByText("The team sees your reason.")).toBeTruthy();
    fireEvent.change(dialog.getByLabelText("Reason"), { target: { value: "   " } });
    fireEvent.click(dialog.getByRole("button", { name: "Reject" }));
    expect(await dialog.findByText("A reason needs 1 to 200 characters.")).toBeTruthy();
    expect(mutation).not.toHaveBeenCalledWith(api.entries.reject, expect.anything());

    fireEvent.change(dialog.getByLabelText("Reason"), { target: { value: "Blurry photos" } });
    fireEvent.click(dialog.getByRole("button", { name: "Reject" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await main().findByText("Rejected")).toBeTruthy();
    expect(main().getByText("Blurry photos")).toBeTruthy();
    expect(await entryOf(t, seeded.solo)).toMatchObject({
      status: "rejected",
      rejectionReason: "Blurry photos",
    });
  });

  test("rejecting an approved Entry reverses its points, and approving it again restores them", async () => {
    const { t, seeded } = await openAt("solo", seedApproved);
    // Its face carries what it earned while approved, and the Tier alone once rejected.
    await mainHeading("+3 · Urban Sports");
    expect(await ledgerTotal(t, seeded.alpha)).toBe(3);
    expect(within(reviewActions()).queryByRole("button", { name: "Approve" })).toBeNull();

    fireEvent.click(within(reviewActions()).getByRole("button", { name: "Reject" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Reject this entry" }));
    expect(
      dialog.getByText("Rejecting reverses its points. The team sees your reason."),
    ).toBeTruthy();
    fireEvent.change(dialog.getByLabelText("Reason"), {
      target: { value: "Same run as yesterday" },
    });
    fireEvent.click(dialog.getByRole("button", { name: "Reject" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await main().findByText("Rejected")).toBeTruthy();
    expect(await mainHeading("Urban Sports")).toBeTruthy();
    expect(await ledgerTotal(t, seeded.alpha)).toBe(0);

    expect(main().getByText("Approving awards 3 points (individual: 1 of 2).")).toBeTruthy();
    fireEvent.click(within(reviewActions()).getByRole("button", { name: "Approve again" }));

    expect(await main().findByText("Approved")).toBeTruthy();
    expect(await mainHeading("+3 · Urban Sports")).toBeTruthy();
    expect(main().queryByText(/^Reason:/)).toBeNull();
    expect(await ledgerTotal(t, seeded.alpha)).toBe(3);
  });

  test("sends the status the page showed: one changed meanwhile is an alert", async () => {
    const { t, seeded, mutation } = await openAt("solo", async (t) => {
      const seeded = await seedPending(t);
      await seedAdmin(t);
      return seeded;
    });
    await mainHeading("Urban Sports");

    // An Admin rejects it just before this Reviewer's approval reaches the server.
    const send = mutation.getMockImplementation()!;
    mutation.mockImplementationOnce(async (...args) => {
      await t.withIdentity({ subject: "user_admin" }).mutation(api.entries.reject, {
        entryId: seeded.solo,
        from: "pending",
        reason: "Not a sport",
      });
      return send(...args);
    });
    fireEvent.click(within(reviewActions()).getByRole("button", { name: "Approve" }));

    const alert = await screen.findByText(
      "This entry changed in the meantime. Check it and try again.",
      { selector: ALERT },
    );
    await waitFor(() => expect(document.activeElement).toBe(alert));
    expect(mutation.mock.calls.map(([, args]) => args)).toContainEqual({
      _client: sentClient,
      entryId: seeded.solo,
      from: "pending",
    });
    expect((await entryOf(t, seeded.solo))!.status).toBe("rejected");
  });

  test("a re-approval over a Cap is an alert naming it", async () => {
    const { t, seeded } = await openAt("solo", async (t) => {
      const seeded = await seedPending(t);
      await t.withIdentity({ subject: REVIEWER }).mutation(api.entries.reject, {
        entryId: seeded.solo,
        from: "pending",
        reason: "Blurry",
      });
      // Once it is rejected, its day's slot is free, and Alpha Lead takes it.
      await recordEntry(t, ALPHA_LEAD, seeded.c2026, { occurredAt: march(10) + 3_600_000 });
      return seeded;
    });
    await mainHeading("Urban Sports");

    fireEvent.click(within(reviewActions()).getByRole("button", { name: "Approve again" }));

    expect(
      await screen.findByText(
        "Alpha Lead already has 1 entry on Mar 10 (limit: 1 per person per day).",
        { selector: ALERT },
      ),
    ).toBeTruthy();
    expect((await entryOf(t, seeded.solo))!.status).toBe("rejected");
  });

  test("a Team member without review sees no review actions", async () => {
    await openAt("solo", seedPending, SAM);
    await mainHeading("Urban Sports");

    expect(main().queryByRole("group", { name: "Review" })).toBeNull();
    expect(main().queryByRole("button", { name: "Approve" })).toBeNull();
  });
});
