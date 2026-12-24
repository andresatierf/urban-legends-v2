import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { toast } from "sonner";
import { afterEach, describe, expect, test, vi } from "vitest";
import { checkedOf, chooseOption, descriptionOf } from "./controls";
import { expectPageForm } from "./forms";
import { renderAt } from "./renderAt";
import { seedFixtures, seedReviewer, seedTeam, seedUser } from "./seed";

// The real upload posts the file to a Convex upload URL, which convex-test does
// not serve. The mock stores the file straight into the test backend and then
// registers it through the real `registerUpload`, as the caller.
const backend = vi.hoisted(() => ({ t: null as TestBackend | null }));
vi.mock("~/lib/uploadImage", async () => {
  const { useAction } = await import("~/lib/calls");
  const { api } = await import("@urban-legends/backend/api");
  return {
    useUploadImage: () => {
      const register = useAction(api.evidence.registerUpload);
      return async (file: File) => {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const storageId = await backend.t!.run((ctx) =>
          ctx.storage.store(new Blob([bytes], { type: file.type })),
        );
        await register({ storageId });
        return storageId;
      };
    },
  };
});

afterEach(() => {
  toast.dismiss();
  vi.restoreAllMocks();
  backend.t = null;
});

const CAPTAIN = "user_Alpha_captain"; // "Alpha Lead"
const MEMBER = "user_alpha_member"; // "Sam"
const STRANGER = "user_plain";

// 10:00 on 12 March 2026 in Lisbon (WET, UTC+0).
const MARCH_12 = Date.UTC(2026, 2, 12, 10);
const MARCH_10 = Date.UTC(2026, 2, 10, 9, 30);

type World = Awaited<ReturnType<typeof seedFixtures>> & {
  alpha: Id<"teams">;
  captainId: Id<"users">;
  memberId: Id<"users">;
};

// Both fixtures, the 2026 one active over a window that holds every date the
// tests use, and Alpha (Alpha Lead, Captain, and Sam) beside Night Owls. A
// signed-in Spectator `user_plain`. The 2026 Caps hold: one Entry per person per day.
async function seedWorld(t: TestBackend): Promise<World> {
  backend.t = t;
  const ids = await seedFixtures(t);
  await t.run((ctx) =>
    ctx.db.patch(ids.c2026, {
      startsAt: Date.UTC(2026, 0, 1),
      endsAt: Date.UTC(2099, 0, 1),
      status: "active",
    }),
  );
  await seedUser(t, STRANGER);
  const alpha = await seedTeam(t, ids.c2026, "Alpha", { memberClerkIds: [MEMBER] });
  const [captainId, memberId] = await t.run(async (ctx) => {
    const members = await ctx.db
      .query("teamMembers")
      .withIndex("by_team", (q) => q.eq("teamId", alpha))
      .collect();
    return members.map((member) => member.userId);
  });
  return { ...ids, alpha, captainId: captainId!, memberId: memberId! };
}

async function upload(t: TestBackend, clerkUserId: string, count = 1) {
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

/** An Entry recorded by `clerkUserId` through the real `entries.create`, with one image. */
async function recordEntry(
  t: TestBackend,
  clerkUserId: string,
  competitionId: Id<"competitions">,
  fields: { tier?: string; occurredAt: number; roster?: Id<"users">[]; description?: string },
) {
  const storageIds = await upload(t, clerkUserId);
  return t.withIdentity({ subject: clerkUserId }).mutation(api.entries.create, {
    competitionId,
    tier: "regular",
    roster: [],
    storageIds,
    ...fields,
  });
}

/** A pending solo Entry by Alpha Lead on 10 March, and one on 12 March waiting on Sam. */
async function seedEntries(t: TestBackend) {
  const world = await seedWorld(t);
  const solo = await recordEntry(t, CAPTAIN, world.c2026, {
    occurredAt: MARCH_10,
    tier: "urbanSports",
  });
  const withSam = await recordEntry(t, CAPTAIN, world.c2026, {
    occurredAt: MARCH_12,
    roster: [world.memberId],
  });
  return { ...world, solo, withSam };
}

/** The fixture's approved Night Owls Entry. */
async function seedApproved(t: TestBackend) {
  const world = await seedWorld(t);
  const approved = await t.run(async (ctx) => {
    const entry = await ctx.db
      .query("entries")
      .withIndex("by_team_and_occurredAt", (q) => q.eq("teamId", world.team2026))
      .first();
    return entry!._id;
  });
  return { ...world, approved };
}

const main = () => within(screen.getByRole("main"));
const mainSoon = async () => within(await screen.findByRole("main"));
async function mainHeading(name: string | RegExp) {
  await screen.findByRole("heading", { level: 1, name });
  return main().getByRole("heading", { level: 1, name });
}

function image(name: string, type = "image/jpeg", size = 16) {
  return new File([new Uint8Array(size)], name, { type });
}

function pick(input: HTMLElement, files: File[]) {
  fireEvent.change(input, { target: { files } });
}

/** Alpha's Entries; the fixture's own Entries are on Night Owls. */
function entriesOf(t: TestBackend, alpha: Id<"teams">) {
  return t.run(async (ctx) =>
    (await ctx.db.query("entries").collect()).filter((row) => row.teamId === alpha),
  );
}

/** The Evidence `userId` added; the fixture's own is by other Users. */
function evidenceBy(t: TestBackend, userId: Id<"users">) {
  return t.run(async (ctx) =>
    (await ctx.db.query("evidence").collect()).filter((row) => row.createdBy === userId),
  );
}

/** The roster's rows. */
function rosterRows() {
  return [...main().getByRole("list", { name: "Roster" }).children] as HTMLElement[];
}

/** A status section of the Entries list, found by its heading. */
const section = (name: string) => within(main().getByRole("region", { name }));
const rowLinks = (name: string) =>
  section(name)
    .getAllByRole("listitem")
    .map((row) => within(row).getAllByRole("link")[0]!.textContent);

describe("the Entries list", () => {
  test("groups the Team's Entries by what the viewer owes: Needs your part, then Waiting for review", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/entries`, { as: MEMBER, seed: seedEntries });

    expect(await mainHeading("Entries")).toBeTruthy();
    await screen.findByRole("region", { name: "Needs your part" });
    expect(
      main()
        .getAllByRole("heading", { level: 2 })
        .map((h) => h.textContent),
    ).toEqual(["Needs your part", "Waiting for review"]);
    expect(rowLinks("Needs your part")).toEqual(["Regular"]);
    expect(rowLinks("Waiting for review")).toEqual(["Urban Sports"]);

    const needs = section("Needs your part");
    expect(needs.getByText("Mar 12, 2026, 10:00 AM")).toBeTruthy();
    expect(needs.getByText("1 of 2 confirmed")).toBeTruthy();
    // Only Done carries status Badges; the headings already say the status.
    expect(main().queryByText("Incomplete")).toBeNull();
    expect(main().queryByText("Pending review")).toBeNull();
    expect(main().getByText("Times in Europe/Lisbon")).toBeTruthy();
  });

  test("an Entry waiting on a Teammate, not the viewer, is Waiting for review", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/entries`, {
      as: CAPTAIN,
      seed: seedEntries,
    });
    await screen.findByRole("region", { name: "Waiting for review" });
    expect(main().queryByRole("region", { name: "Needs your part" })).toBeNull();
    expect(rowLinks("Waiting for review")).toEqual(["Regular", "Urban Sports"]);
  });

  test("a Needs-your-part row offers Confirm my part, named by its subject", async () => {
    const { seeded } = await renderAt(({ c2026 }: World) => `/c/${c2026}/entries`, {
      as: MEMBER,
      seed: seedEntries,
    });
    await screen.findByRole("region", { name: "Needs your part" });
    const confirm = section("Needs your part").getByRole("link", {
      name: "Confirm my part in Regular, Mar 12, 2026, 10:00 AM",
    });
    expect(confirm.textContent).toBe("Confirm my part");
    expect(confirm.getAttribute("href")).toBe(`/c/${seeded.c2026}/entries/${seeded.withSam}`);
    expect(
      section("Waiting for review").queryByRole("link", { name: /Confirm my part/ }),
    ).toBeNull();
  });

  test("Done shows status Badges and the rejection reason", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/entries`, {
      as: MEMBER,
      seed: async (t) => {
        const world = await seedEntries(t);
        await t.run((ctx) =>
          ctx.db.patch(world.solo, { status: "rejected", rejectionReason: "Blurry" }),
        );
        return world;
      },
    });
    await screen.findByRole("region", { name: "Done" });
    expect(rowLinks("Done")).toEqual(["Urban Sports"]);
    expect(section("Done").getByText("Rejected")).toBeTruthy();
    expect(section("Done").getByText("Reason: Blurry")).toBeTruthy();
    expect(main().queryByRole("region", { name: "Waiting for review" })).toBeNull();
  });

  test("with no Entries, one sentence", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/entries`, { as: MEMBER, seed: seedWorld });
    expect(
      await (await mainSoon()).findByText("No entries yet. Record your team's first one."),
    ).toBeTruthy();
    expect(main().queryByRole("heading", { level: 2 })).toBeNull();
  });

  test("Show more, under Done only, raises the limit", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/entries`, {
      as: MEMBER,
      seed: async (t) => {
        const world = await seedWorld(t);
        // One a day, under the daily Cap, all approved.
        for (let day = 1; day <= 21; day++) {
          const entryId = await recordEntry(t, CAPTAIN, world.c2026, {
            occurredAt: Date.UTC(2026, 1, day, 12),
          });
          await t.run((ctx) => ctx.db.patch(entryId, { status: "approved" }));
        }
        return world;
      },
    });
    await screen.findByRole("region", { name: "Done" });
    await waitFor(() => expect(section("Done").getAllByRole("listitem")).toHaveLength(20));

    fireEvent.click(section("Done").getByRole("button", { name: "Show more" }));
    await waitFor(() => expect(section("Done").getAllByRole("listitem")).toHaveLength(21));
    expect(main().queryByRole("button", { name: "Show more" })).toBeNull();
  });

  test("links each row to its detail and offers Record entry", async () => {
    const { seeded } = await renderAt(({ c2026 }: World) => `/c/${c2026}/entries`, {
      as: MEMBER,
      seed: seedEntries,
    });
    await screen.findByRole("region", { name: "Waiting for review" });
    expect(
      section("Waiting for review")
        .getByRole("link", { name: "Urban Sports" })
        .getAttribute("href"),
    ).toBe(`/c/${seeded.c2026}/entries/${seeded.solo}`);
    expect(main().getByRole("link", { name: "Record entry" }).getAttribute("href")).toBe(
      `/c/${seeded.c2026}/entries/new`,
    );
  });
});

describe("Record Entry", () => {
  async function openForm(as = CAPTAIN, seed: (t: TestBackend) => Promise<World> = seedWorld) {
    const rendered = await renderAt(({ c2026 }: World) => `/c/${c2026}/entries/new`, { as, seed });
    await mainHeading("Record entry");
    // The form renders once its options and the Team have loaded.
    await main().findByLabelText("Tier");
    return rendered;
  }

  function fillWhen(local: string) {
    fireEvent.change(main().getByLabelText("When it happened"), { target: { value: local } });
  }

  test("is a page form: What, When, Who and Proof, then Record entry and Cancel", async () => {
    const { seeded } = await openForm();

    expectPageForm({
      title: "Record entry · Urban Legends 2026 · Urban Legends",
      sections: ["What", "When", "Who", "Proof"],
      submit: "Record entry",
      cancel: `/c/${seeded.c2026}/entries`,
    });
  });

  test("records a solo Entry and opens it", async () => {
    const { router, seeded, t } = await openForm();
    expect(main().getByText("Times in Europe/Lisbon")).toBeTruthy();
    // The viewer is always on the roster, first, and can't be taken off.
    const you = main().getByRole("checkbox", { name: "Alpha Lead (you)" });
    expect(checkedOf(you)).toBe(true);
    expect(you.getAttribute("aria-disabled")).toBe("true");
    expect(descriptionOf(you)).toBe("You record this Entry, so you take part in it.");

    await chooseOption(main().getByRole("combobox", { name: "Tier" }), "Urban Sports");
    fillWhen("2026-03-12T10:00");
    fireEvent.change(main().getByLabelText("Description (optional)"), {
      target: { value: "River loop" },
    });
    pick(main().getByLabelText("Your evidence"), [image("run.jpg")]);
    expect(await main().findByRole("img", { name: "run.jpg" })).toBeTruthy();
    fireEvent.click(main().getByRole("button", { name: "Record entry" }));

    const [entry] = await waitFor(async () => {
      const rows = await entriesOf(t, seeded.alpha);
      expect(rows).toHaveLength(1);
      return rows;
    });
    expect(entry).toMatchObject({
      tier: "urbanSports",
      occurredAt: MARCH_12,
      description: "River loop",
      status: "pending",
      createdBy: seeded.captainId,
    });
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/entries/${entry!._id}`),
    );
    expect(await main().findByText("Pending review")).toBeTruthy();
  });

  test("records an Entry with a Teammate, who is asked to fulfil", async () => {
    const { router, seeded, t } = await openForm();
    fillWhen("2026-03-12T10:00");
    fireEvent.click(main().getByRole("checkbox", { name: "Sam" }));
    pick(main().getByLabelText("Your evidence"), [
      image("a.png", "image/png"),
      image("b.webp", "image/webp"),
    ]);
    fireEvent.click(main().getByRole("button", { name: "Record entry" }));

    await waitFor(() =>
      expect(router.state.location.pathname).toMatch(
        new RegExp(`/c/${seeded.c2026}/entries/[^/]+$`),
      ),
    );
    expect(await main().findByText("Incomplete")).toBeTruthy();
    const [entry] = await entriesOf(t, seeded.alpha);
    expect(entry!.status).toBe("incomplete");
    const requested = (await t.run((ctx) => ctx.db.query("notifications").collect())).filter(
      (row) => row.event.kind === "participationRequested",
    );
    expect(requested.map((row) => row.userId)).toEqual([seeded.memberId]);
    expect(await evidenceBy(t, seeded.captainId)).toHaveLength(2);
  });

  test("shows a capReached refusal as its sentence and stays on the form", async () => {
    const { router, seeded, mutation } = await openForm(CAPTAIN, async (t) => {
      const world = await seedWorld(t);
      await recordEntry(t, CAPTAIN, world.c2026, { occurredAt: MARCH_10 });
      return world;
    });
    fillWhen("2026-03-10T18:00");
    pick(main().getByLabelText("Your evidence"), [image("run.jpg")]);
    fireEvent.click(main().getByRole("button", { name: "Record entry" }));

    expect(
      await main().findByText(
        "Alpha Lead already has 1 entry on Mar 10 (limit: 1 per person per day).",
      ),
    ).toBeTruthy();
    expect(mutation).toHaveBeenCalled();
    expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/entries/new`);
  });

  // Records an Entry on 12 March, and returns the wide events the backend printed meanwhile.
  function record(when = "2026-03-12T10:00") {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    fillWhen(when);
    pick(main().getByLabelText("Your evidence"), [image("run.jpg")]);
    fireEvent.click(main().getByRole("button", { name: "Record entry" }));
    return () => {
      const printed = log.mock.calls.map(([line]) => JSON.parse(line as string));
      return printed.filter(({ trigger, platform }) => trigger === "client" && platform);
    };
  }

  const failures = ({ telemetry }: Awaited<ReturnType<typeof openForm>>) =>
    telemetry.events.filter(({ name }) => name === "function_failed");

  test("every call the form makes tells the backend its session, read as it is made", async () => {
    const rendered = await openForm();
    rendered.telemetry.setSession("session_later");
    const wideEvents = record();
    expect(await main().findByText("Pending review")).toBeTruthy();

    const client = { platform: "web", client_release: "local", session_id: "session_later" };
    expect(wideEvents()).toEqual([
      expect.objectContaining({ function: "evidence:registerUpload", ...client }),
      expect.objectContaining({ function: "entries:create", ...client }),
    ]);
    expect(failures(rendered)).toEqual([]);
  });

  test("without a PostHog session the calls carry none", async () => {
    const { telemetry } = await openForm();
    telemetry.setSession(undefined);
    const wideEvents = record();
    expect(await main().findByText("Pending review")).toBeTruthy();

    expect(wideEvents()).toHaveLength(2);
    for (const event of wideEvents()) expect(event).not.toHaveProperty("session_id");
  });

  test("a refused Entry is reported to PostHog, not to Sentry", async () => {
    const rendered = await openForm();
    record("2025-12-31T10:00");
    expect(await main().findByRole("alert")).toBeTruthy();

    expect(failures(rendered)).toEqual([
      {
        user: CAPTAIN,
        name: "function_failed",
        properties: {
          function: "entries:create",
          session_id: "session_web",
          outcome: "refused",
          refusal_code: "occurredOutsideWindow",
          refusal_kind: "domain",
        },
      },
    ]);
    expect(rendered.telemetry.errors).toEqual([]);
  });

  // Convex checks a call's arguments before our builders run, so nothing in the backend sees it fail.
  test("a call whose arguments Convex rejects is still reported, to Sentry and PostHog", async () => {
    const rendered = await openForm();
    // What an app older than the backend would send: a field the backend has since dropped.
    const send = rendered.mutation.getMockImplementation()!;
    rendered.mutation.mockImplementation((reference, args, options) =>
      send(reference, { ...args, points: 3 }, options),
    );
    const wideEvents = record();
    expect(await main().findByRole("alert")).toBeTruthy();

    expect(wideEvents().map((event) => event.function)).toEqual(["evidence:registerUpload"]);
    expect(rendered.telemetry.errors).toEqual([
      {
        user: CAPTAIN,
        error: expect.objectContaining({ message: expect.stringContaining("points") }),
        context: { tags: { convex_function: "entries:create" } },
      },
    ]);
    expect(failures(rendered)).toEqual([
      {
        user: CAPTAIN,
        name: "function_failed",
        properties: {
          function: "entries:create",
          session_id: "session_web",
          sentry_event_id: "event_1",
          outcome: "error",
          error_type: "Error",
        },
      },
    ]);
  });

  test("checks the images on the client: a refused type, and too few", async () => {
    const { mutation } = await openForm();
    pick(main().getByLabelText("Your evidence"), [image("notes.gif", "image/gif")]);
    expect((await main().findByRole("alert")).textContent).toBe(
      "notes.gif isn't a JPEG, PNG or WebP image of up to 10 MB.",
    );
    expect(main().queryByRole("img", { name: "notes.gif" })).toBeNull();

    fireEvent.click(main().getByRole("button", { name: "Record entry" }));
    expect(await main().findByText("Add 1 to 5 images.")).toBeTruthy();
    expect(mutation).not.toHaveBeenCalledWith(api.entries.create, expect.anything());
  });

  test("a removed image is not uploaded", async () => {
    const { t, seeded } = await openForm();
    fillWhen("2026-03-12T10:00");
    pick(main().getByLabelText("Your evidence"), [image("a.jpg"), image("b.jpg")]);
    fireEvent.click(await main().findByRole("button", { name: "Remove a.jpg" }));
    expect(main().queryByRole("img", { name: "a.jpg" })).toBeNull();
    fireEvent.click(main().getByRole("button", { name: "Record entry" }));

    await waitFor(async () => expect(await entriesOf(t, seeded.alpha)).toHaveLength(1));
    expect(await evidenceBy(t, seeded.captainId)).toHaveLength(1);
  });

  test("a Spectator is sent to the Overview", async () => {
    const { router, seeded } = await renderAt(({ c2026 }: World) => `/c/${c2026}/entries/new`, {
      as: STRANGER,
      seed: seedWorld,
    });
    await waitFor(() => expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}`));
  });
});

describe("the Entry detail", () => {
  test("a member reads the header, Details, Roster, Evidence and History in one column", async () => {
    await renderAt(
      ({ c2026, withSam }: World & { withSam: Id<"entries"> }) => `/c/${c2026}/entries/${withSam}`,
      {
        as: MEMBER,
        seed: seedEntries,
      },
    );

    const heading = await mainHeading("Regular");
    await waitFor(() => expect(document.title).toMatch(/^Regular · .+ · Urban Legends$/));
    expect(main().getByRole("link", { name: "Entries" })).toBeTruthy();
    const header = heading.closest("header")!;
    expect(within(header).getByText("Incomplete")).toBeTruthy();
    expect(header.textContent).toContain("Alpha · Mar 12, 2026, 10:00 AM");
    // The one primary action: the viewer's own part.
    expect(within(header).getByRole("button", { name: "Confirm my part" })).toBeTruthy();

    const sections = main()
      .getAllByRole("heading", { level: 2 })
      .map((h) => h.textContent);
    expect(sections).toEqual(["Details", "Roster", "Evidence", "History"]);
    const details = within(main().getByRole("region", { name: "Details" }));
    expect(details.getByText("Recorded by")).toBeTruthy();
    expect(details.getByText("Alpha Lead")).toBeTruthy();

    const [lead, sam] = rosterRows();
    expect(within(lead!).getByText("Alpha Lead")).toBeTruthy();
    expect(within(lead!).getByText(/^Confirmed /)).toBeTruthy();
    expect(within(sam!).getByText("Sam")).toBeTruthy();
    expect(within(sam!).getByText("Waiting for their part")).toBeTruthy();

    // Evidence sits in its own section, each item captioned with its owner.
    const evidence = within(main().getByRole("region", { name: "Evidence" }));
    expect(evidence.getByText("Alpha Lead")).toBeTruthy();
    const history = within(main().getByRole("region", { name: "History" }));
    expect(history.getByText("Alpha Lead recorded this Entry")).toBeTruthy();

    fireEvent.click(await evidence.findByRole("button", { name: "Evidence 1 from Alpha Lead" }));
    const viewer = await screen.findByRole("dialog", { name: "Evidence from Alpha Lead" });
    expect(within(viewer).getByRole("img", { name: "Evidence 1 from Alpha Lead" })).toBeTruthy();
  });

  test("a member fulfils their Participation, which makes the Entry pending", async () => {
    const { t, seeded } = await renderAt(
      ({ c2026, withSam }: World & { withSam: Id<"entries"> }) => `/c/${c2026}/entries/${withSam}`,
      { as: MEMBER, seed: seedEntries },
    );
    await mainHeading("Regular");
    fireEvent.click(main().getByRole("button", { name: "Confirm my part" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Confirm your part" }));
    fireEvent.click(dialog.getByRole("button", { name: "Submit evidence" }));
    expect(await dialog.findByText("Add 1 to 5 images.")).toBeTruthy();

    pick(dialog.getByLabelText("Your evidence"), [image("me.jpg")]);
    fireEvent.click(dialog.getByRole("button", { name: "Submit evidence" }));

    // The modal hides the page from the accessibility tree until it closes.
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await main().findByText("Pending review")).toBeTruthy();
    const entry = await t.run((ctx) => ctx.db.get("entries", seeded.withSam));
    expect(entry!.status).toBe("pending");
    expect(main().queryByRole("button", { name: "Confirm my part" })).toBeNull();
    expect(main().getByRole("button", { name: "Replace evidence" })).toBeTruthy();
  });

  test("a fulfilled member replaces their Evidence and stays fulfilled", async () => {
    const { t, seeded } = await renderAt(
      ({ c2026, solo }: World & { solo: Id<"entries"> }) => `/c/${c2026}/entries/${solo}`,
      { as: CAPTAIN, seed: seedEntries },
    );
    await mainHeading("Urban Sports");

    fireEvent.click(main().getByRole("button", { name: "Replace evidence" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Replace your evidence" }));
    pick(dialog.getByLabelText("Your evidence"), [image("new1.jpg"), image("new2.jpg")]);
    fireEvent.click(dialog.getByRole("button", { name: "Submit evidence" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const evidence = within(main().getByRole("region", { name: "Evidence" }));
    await waitFor(() =>
      expect(
        evidence.getAllByRole("button", { name: /^Evidence \d from Alpha Lead$/ }),
      ).toHaveLength(2),
    );
    expect(within(rosterRows()[0]!).getByText(/^Confirmed /)).toBeTruthy();
    // Alpha Lead recorded two Entries with one image each; the solo one's image is replaced by two.
    expect(await evidenceBy(t, seeded.captainId)).toHaveLength(3);
    const entry = await t.run((ctx) => ctx.db.get("entries", seeded.solo));
    expect(entry!.status).toBe("pending");
  });

  test("a Reviewer with no Team reads it with its Evidence, and nothing to fulfil", async () => {
    await renderAt(
      ({ c2026, withSam }: World & { withSam: Id<"entries"> }) => `/c/${c2026}/entries/${withSam}`,
      {
        as: "user_reviewer",
        seed: async (t) => {
          const seeded = await seedEntries(t);
          await seedReviewer(t, seeded.c2026);
          return seeded;
        },
      },
    );

    expect(await mainHeading("Regular")).toBeTruthy();
    expect(await main().findByRole("button", { name: "Evidence 1 from Alpha Lead" })).toBeTruthy();
    expect(main().queryByRole("button", { name: "Confirm my part" })).toBeNull();
    expect(main().queryByRole("button", { name: "Replace evidence" })).toBeNull();
  });

  test("a signed-in stranger reads an approved Entry without its Evidence", async () => {
    await renderAt(
      ({ c2026, approved }: World & { approved: Id<"entries"> }) =>
        `/c/${c2026}/entries/${approved}`,
      {
        as: STRANGER,
        seed: seedApproved,
      },
    );

    // Its face: the points it earned, then its Tier.
    const heading = await mainHeading(/^\+\d+ · Regular$/);
    expect(within(heading.closest("header")!).getByText("Approved")).toBeTruthy();
    expect(main().getByText("Sunrise 5k along the river.")).toBeTruthy();
    expect(rosterRows().length).toBeGreaterThan(0);
    expect(main().queryByRole("button", { name: /^Evidence / })).toBeNull();
  });

  test("an approved Entry links to the Ledger rows it produced, and a rejected one shows them VOID", async () => {
    const { t, seeded } = await renderAt(
      ({ c2026, approved }: World & { approved: Id<"entries"> }) =>
        `/c/${c2026}/entries/${approved}`,
      {
        // A Reviewer, who still reads it once rejected.
        as: "user_reviewer",
        seed: async (t) => {
          const seeded = await seedApproved(t);
          await seedReviewer(t, seeded.c2026);
          return seeded;
        },
      },
    );

    const heading = await mainHeading(/^\+\d+ · Regular$/);
    const earned = heading.textContent!.split(" · ")[0]!;
    const points = within(main().getByRole("region", { name: "Points" }));
    expect(points.getByText(`Net ${earned}`)).toBeTruthy();
    const rows = within(points.getByRole("list", { name: "Points" })).getAllByRole("listitem");
    expect(rows.length).toBeGreaterThan(0);
    expect(points.queryByText("VOID")).toBeNull();
    expect(
      points.getByRole("link", { name: /^See it in .+'s points history$/ }).getAttribute("href"),
    ).toMatch(new RegExp(`/teams/${seeded.team2026}/entries#team-ledger$`));

    await t.withIdentity({ subject: "user_reviewer" }).mutation(api.entries.reject, {
      entryId: seeded.approved,
      from: "approved",
      reason: "Wrong day",
    });

    await mainHeading("Regular");
    await waitFor(() => expect(points.getByText("Net 0")).toBeTruthy());
    const marks = points.getAllByText("VOID");
    expect(marks).toHaveLength(rows.length * 2);
    expect(points.getAllByText(/^Reversal of Regular$/)).toHaveLength(rows.length);
  });

  test("a stranger on an open Entry gets not-found", async () => {
    await renderAt(
      ({ c2026, solo }: World & { solo: Id<"entries"> }) => `/c/${c2026}/entries/${solo}`,
      {
        as: STRANGER,
        seed: seedEntries,
      },
    );

    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeTruthy();
  });
});
