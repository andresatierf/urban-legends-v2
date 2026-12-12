import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { api } from "@urban-legends/backend/api";
import type { Doc, Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { toast } from "sonner";
import { afterEach, describe, expect, test, vi } from "vitest";
import { checkedOf, chooseOption } from "./controls";
import { renderAt } from "./renderAt";
import { expectPageForm } from "./forms";
import { seedFixtures, seedTeam, seedUser } from "./seed";

// The real upload posts the file to a Convex upload URL, which convex-test does
// not serve. The mock stores the file straight into the test backend and then
// registers it through the real `registerUpload`, as the caller.
const backend = vi.hoisted(() => ({ t: null as TestBackend | null }));
vi.mock("~/lib/uploadImage", async () => {
  const { useAction } = await import("convex/react");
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
  backend.t = null;
});

const CAPTAIN = "user_Alpha_captain"; // "Alpha Lead"
const MEMBER = "user_alpha_member"; // "Sam"
const STRANGER = "user_plain";
// The 2026 fixture's Captain, on Night Owls.
const OWL = "user_2026_captain";

// 10:00 to 18:00 on 12 March 2026 in Lisbon (WET, UTC+0).
const STARTS = Date.UTC(2026, 2, 12, 10);
const ENDS = Date.UTC(2026, 2, 12, 18);

type World = Awaited<ReturnType<typeof seedFixtures>> & {
  alpha: Id<"teams">;
  captainId: Id<"users">;
  memberId: Id<"users">;
};

// Both fixtures, the 2026 one active, and Alpha (Alpha Lead, Captain, and Sam)
// beside Night Owls. A signed-in Spectator `user_plain`.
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

type SeededMission = Partial<
  Pick<Doc<"missions">, "status" | "maxCompletionsPerTeam" | "points" | "description">
>;

/** A Mission of `competitionId` titled `title`, over STARTS to ENDS, straight into the table. */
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
      createdBy: world.captainId,
      updatedAt: 1000,
      ...fields,
    }),
  );
}

type SeededClaim = Partial<
  Pick<Doc<"missionClaims">, "status" | "note" | "rejectionReason" | "linkedEntryIds">
>;

/** A claim of Alpha's on `missionId` by `createdBy` (its Captain by default), straight into the table. */
function seedClaim(
  t: TestBackend,
  world: World,
  missionId: Id<"missions">,
  fields: SeededClaim & { teamId?: Id<"teams">; createdBy?: Id<"users"> } = {},
) {
  return t.run((ctx) =>
    ctx.db.insert("missionClaims", {
      missionId,
      teamId: world.alpha,
      competitionId: world.c2026,
      initiator: "team",
      status: "pending",
      linkedEntryIds: [],
      createdBy: world.captainId,
      updatedAt: 1000,
      ...fields,
    }),
  );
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

/** The list's rows, in order. */
async function missionRows() {
  const list = await (await mainSoon()).findByRole("list", { name: "Missions" });
  return within(list).getAllByRole("listitem");
}
/** A row's title: its first link, the Mission's name. */
const titleOf = (row: HTMLElement) => within(row).getAllByRole("link")[0]!.textContent;
async function rowTitled(title: string) {
  return within((await missionRows()).find((row) => titleOf(row) === title)!);
}

describe("the Missions list", () => {
  // Four of Alpha's states beside the fixture's own Mission, which Night Owls completed.
  async function seedStates(t: TestBackend) {
    const world = await seedWorld(t);
    await seedMission(t, world, "Claimable one");
    const pending = await seedMission(t, world, "Pending one");
    await seedClaim(t, world, pending);
    const completed = await seedMission(t, world, "Completed one");
    await seedClaim(t, world, completed, { status: "approved" });
    await seedMission(t, world, "Three times", { maxCompletionsPerTeam: 3 });
    await seedMission(t, world, "Hidden draft", { status: "draft" });
    await seedMission(t, world, "Closed one", { status: "closed" });
    return world;
  }

  test("signed out, lists the published Missions with points and window, and no Team state", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/missions`, { seed: seedStates });

    expect(await mainHeading("Missions")).toBeTruthy();
    await waitFor(async () => expect(await missionRows()).toHaveLength(6));
    const titles = (await missionRows()).map(titleOf);
    expect(titles).not.toContain("Hidden draft");
    expect(titles).toContain("Climb every stair in the old town");

    const claimable = await rowTitled("Claimable one");
    expect(claimable.getByRole("link", { name: "Claimable one" })).toBeTruthy();
    expect(claimable.getByText("30 points")).toBeTruthy();
    expect(claimable.getByText("Mar 12, 2026, 10:00 AM – Mar 12, 2026, 6:00 PM")).toBeTruthy();
    expect(claimable.queryByText("Claimable")).toBeNull();
    expect((await rowTitled("Closed one")).getByText("Closed")).toBeTruthy();
    expect(main().getByText("Times in Europe/Lisbon")).toBeTruthy();
  });

  test("as a Player, each row shows the Team's state", async () => {
    const { seeded } = await renderAt(({ c2026 }: World) => `/c/${c2026}/missions`, {
      as: MEMBER,
      seed: seedStates,
    });
    await waitFor(async () => expect(await missionRows()).toHaveLength(6));

    expect((await rowTitled("Claimable one")).getByText("Claimable")).toBeTruthy();
    expect((await rowTitled("Pending one")).getByText("Pending")).toBeTruthy();
    expect((await rowTitled("Completed one")).getByText("Completed")).toBeTruthy();
    expect((await rowTitled("Three times")).getByText("3 left")).toBeTruthy();
    // Night Owls completed the fixture's Mission, not Alpha.
    expect(
      (await rowTitled("Climb every stair in the old town")).getByText("Claimable"),
    ).toBeTruthy();

    const link = within((await missionRows())[0]!).getAllByRole("link")[0]!;
    expect(link.getAttribute("href")).toMatch(new RegExp(`^/c/${seeded.c2026}/missions/`));
  });

  test("a Show filter narrows the list to open or closed Missions", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/missions`, { seed: seedStates });
    await waitFor(async () => expect(await missionRows()).toHaveLength(6));
    const show = main().getByRole("combobox", { name: "Show" });

    await chooseOption(show, "Closed");
    await waitFor(async () => expect((await missionRows()).map(titleOf)).toEqual(["Closed one"]));

    await chooseOption(show, "Open");
    await waitFor(async () => expect(await missionRows()).toHaveLength(5));
    expect((await missionRows()).map(titleOf)).not.toContain("Closed one");
  });

  test("filtered to nothing, one sentence and a way back to every Mission", async () => {
    await renderAt(({ c2026 }: World) => `/c/${c2026}/missions`, {
      seed: async (t) => {
        const world = await seedWorld(t);
        await seedMission(t, world, "Open one");
        return world;
      },
    });
    await waitFor(async () => expect(await missionRows()).toHaveLength(2));
    await chooseOption(main().getByRole("combobox", { name: "Show" }), "Closed");
    expect(await main().findByText("No missions match this filter.")).toBeTruthy();

    fireEvent.click(main().getByRole("button", { name: "Show all missions" }));
    await waitFor(async () => expect(await missionRows()).toHaveLength(2));
    // The way back is gone with the sentence: focus is on the filter it reset, not <body>.
    expect(document.activeElement).toBe(main().getByRole("combobox", { name: "Show" }));
  });
});

type WithMission = World & { missionId: Id<"missions"> };
const missionPath = ({ c2026, missionId }: WithMission) => `/c/${c2026}/missions/${missionId}`;

describe("the Mission detail", () => {
  /** The fixture's open Mission, which Night Owls completed. */
  function fixtureMission(t: TestBackend, world: World) {
    return t.run(async (ctx) => {
      const mission = await ctx.db
        .query("missions")
        .withIndex("by_competition", (q) => q.eq("competitionId", world.c2026))
        .first();
      return mission!._id;
    });
  }

  test("signed out, shows the criterion, window, points and Teams completed, with no Claim", async () => {
    await renderAt(missionPath, {
      seed: async (t) => {
        const world = await seedWorld(t);
        return { ...world, missionId: await fixtureMission(t, world) };
      },
    });

    expect(await mainHeading("Climb every stair in the old town")).toBeTruthy();
    expect(main().getByText("One photo per staircase, whole Team in frame.")).toBeTruthy();
    expect(main().getByText("50 points")).toBeTruthy();
    expect(main().getByText("1 team completed it")).toBeTruthy();
    const details = within(main().getByRole("region", { name: "Details" }));
    expect(details.getByText("Time zone")).toBeTruthy();
    expect(details.getByText("Europe/Lisbon")).toBeTruthy();
    expect(main().getByRole("link", { name: "Missions" })).toBeTruthy();
    await waitFor(() =>
      expect(document.title).toMatch(/^Climb every stair in the old town · .+ · Urban Legends$/),
    );
    expect(main().queryByRole("link", { name: "Claim mission" })).toBeNull();
    expect(main().queryByRole("button", { name: "Claim mission" })).toBeNull();
  });

  test("a signed-in Spectator gets no Claim either", async () => {
    await renderAt(missionPath, {
      as: STRANGER,
      seed: async (t) => {
        const world = await seedWorld(t);
        return { ...world, missionId: await seedMission(t, world, "Open one") };
      },
    });

    expect(await mainHeading("Open one")).toBeTruthy();
    expect(main().queryByRole("link", { name: "Claim mission" })).toBeNull();
    expect(main().queryByRole("button", { name: "Claim mission" })).toBeNull();
  });

  test("a Player on a claimable Mission gets Claim, completions left and no claims yet", async () => {
    const { seeded } = await renderAt(missionPath, {
      as: MEMBER,
      seed: async (t) => {
        const world = await seedWorld(t);
        return {
          ...world,
          missionId: await seedMission(t, world, "Twice", { maxCompletionsPerTeam: 2 }),
        };
      },
    });

    expect(await mainHeading("Twice")).toBeTruthy();
    const claim = await (await mainSoon()).findByRole("link", { name: "Claim mission" });
    expect(claim.getAttribute("href")).toBe(
      `/c/${seeded.c2026}/missions/${seeded.missionId}/claims/new`,
    );
    expect(main().getByText("2 of 2 completions left")).toBeTruthy();
    expect(main().getByText("Your team hasn't claimed this mission yet.")).toBeTruthy();
  });

  type Blocked = (t: TestBackend, world: World) => Promise<Id<"missions">>;
  const blocked: [string, string, Blocked][] = [
    [
      "a pending claim",
      "Your team already has a claim awaiting review.",
      async (t, world) => {
        const missionId = await seedMission(t, world, "Blocked");
        await seedClaim(t, world, missionId);
        return missionId;
      },
    ],
    [
      "no completions left",
      "Your team has no completions of this mission left.",
      async (t, world) => {
        const missionId = await seedMission(t, world, "Blocked");
        await seedClaim(t, world, missionId, { status: "approved" });
        return missionId;
      },
    ],
    [
      "a closed Mission",
      "This mission isn't open for claims.",
      (t, world) => seedMission(t, world, "Blocked", { status: "closed" }),
    ],
    [
      "a Competition not yet running",
      "Missions can be claimed only while the competition is running.",
      async (t, world) => {
        await t.run((ctx) => ctx.db.patch(world.c2026, { status: "registration" }));
        return seedMission(t, world, "Blocked");
      },
    ],
  ];
  for (const [why, reason, seed] of blocked) {
    test(`Claim is disabled with its reason for ${why}`, async () => {
      await renderAt(missionPath, {
        as: MEMBER,
        seed: async (t) => {
          const world = await seedWorld(t);
          return { ...world, missionId: await seed(t, world) };
        },
      });

      const claim = (await (
        await mainSoon()
      ).findByRole("button", { name: "Claim mission" })) as HTMLButtonElement;
      // Disabled with a reason: focusable and inert (docs/design/accessibility-web.md#forms).
      expect(claim.getAttribute("aria-disabled")).toBe("true");
      expect(claim.disabled).toBe(false);
      expect(claim.getAttribute("aria-describedby")).toBe(main().getByText(reason).id);
    });
  }

  test("lists the Team's claims, each linking to its detail", async () => {
    const { seeded } = await renderAt(missionPath, {
      as: MEMBER,
      seed: async (t) => {
        const world = await seedWorld(t);
        const missionId = await seedMission(t, world, "Claimed", { maxCompletionsPerTeam: 3 });
        await seedClaim(t, world, missionId, { status: "rejected" });
        const pendingId = await seedClaim(t, world, missionId);
        return { ...world, missionId, pendingId };
      },
    });

    const claims = await (await mainSoon()).findByRole("list", { name: "Your team's claims" });
    const rows = within(claims).getAllByRole("listitem");
    expect(rows.map((row) => row.textContent)).toEqual([
      expect.stringContaining("Rejected"),
      expect.stringContaining("Pending review"),
    ]);
    const links = within(claims).getAllByRole("link");
    expect(links[1]!.getAttribute("href")).toBe(
      `/c/${seeded.c2026}/missions/${seeded.missionId}/claims/${seeded.pendingId}`,
    );
    expect(main().getByText("3 of 3 completions left")).toBeTruthy();
  });
});

/** A pending Entry of Alpha's at `occurredAt`, straight into the table. */
function seedEntry(
  t: TestBackend,
  world: World,
  occurredAt: number,
  status: Doc<"entries">["status"] = "pending",
) {
  return t.run((ctx) =>
    ctx.db.insert("entries", {
      teamId: world.alpha,
      competitionId: world.c2026,
      tier: "regular",
      occurredAt,
      status,
      createdBy: world.captainId,
      updatedAt: 1000,
    }),
  );
}

function image(name: string, type = "image/jpeg", size = 16) {
  return new File([new Uint8Array(size)], name, { type });
}

function pick(input: HTMLElement, files: File[]) {
  fireEvent.change(input, { target: { files } });
}

function claimsOf(t: TestBackend, missionId: Id<"missions">) {
  return t.run(async (ctx) =>
    (await ctx.db.query("missionClaims").collect()).filter((row) => row.missionId === missionId),
  );
}

describe("Claim Mission", () => {
  type Seeded = WithMission & { entryId: Id<"entries"> };

  // An open Mission, one linkable Entry of Alpha's and one rejected one.
  async function seedClaimable(t: TestBackend): Promise<Seeded> {
    const world = await seedWorld(t);
    const missionId = await seedMission(t, world, "Stairs");
    const entryId = await seedEntry(t, world, STARTS);
    await seedEntry(t, world, STARTS + 1000, "rejected");
    return { ...world, missionId, entryId };
  }

  async function openForm() {
    const rendered = await renderAt(
      ({ c2026, missionId }: Seeded) => `/c/${c2026}/missions/${missionId}/claims/new`,
      {
        as: MEMBER,
        seed: seedClaimable,
      },
    );
    await mainHeading("Claim mission");
    await (await mainSoon()).findByLabelText("Note (optional)");
    return rendered;
  }

  test("is a page form: What, Entries and Proof, then Claim mission and Cancel", async () => {
    const { seeded } = await openForm();

    expectPageForm({
      title: "Claim mission · Urban Legends 2026 · Urban Legends",
      sections: ["What", "Entries", "Proof"],
      submit: "Claim mission",
      cancel: `/c/${seeded.c2026}/missions/${seeded.missionId}`,
    });
  });

  test("claims with a note, a linked Entry and Evidence, then opens the claim", async () => {
    const { router, seeded, t } = await openForm();
    expect(main().getByText("Stairs")).toBeTruthy();

    fireEvent.change(main().getByLabelText("Note (optional)"), {
      target: { value: "  All of them.  " },
    });
    const linked = within(await main().findByRole("group", { name: "Linked entries" }));
    // Only the linkable Entry is offered, in the Competition's zone.
    expect(linked.getAllByRole("checkbox")).toHaveLength(1);
    fireEvent.click(linked.getByRole("checkbox", { name: /Regular.*Mar 12, 2026, 10:00 AM/ }));
    pick(main().getByLabelText("Your evidence"), [image("stairs.jpg")]);
    expect(main().getByRole("img", { name: "stairs.jpg" })).toBeTruthy();
    fireEvent.click(main().getByRole("button", { name: "Claim mission" }));

    await waitFor(() =>
      expect(router.state.location.pathname).toMatch(
        new RegExp(`^/c/${seeded.c2026}/missions/${seeded.missionId}/claims/(?!new$)[^/]+$`),
      ),
    );
    const [claim] = await claimsOf(t, seeded.missionId);
    expect(claim).toMatchObject({
      status: "pending",
      note: "All of them.",
      linkedEntryIds: [seeded.entryId],
    });
    expect(router.state.location.pathname.endsWith(claim!._id)).toBe(true);
    const evidence = await t.run((ctx) => ctx.db.query("evidence").collect());
    expect(evidence.filter((row) => row.owner.kind === "missionClaim")).toHaveLength(1);
  });

  test("a refusal shows under the form and the page stays", async () => {
    const { router, seeded, t, mutation } = await openForm();
    const linked = within(await main().findByRole("group", { name: "Linked entries" }));
    fireEvent.click(linked.getAllByRole("checkbox")[0]!);

    // The linked Entry is rejected just before the claim reaches the server.
    const send = mutation.getMockImplementation()!;
    mutation.mockImplementationOnce(async (...args) => {
      await t.run((ctx) => ctx.db.patch(seeded.entryId, { status: "rejected" }));
      return send(...args);
    });
    fireEvent.click(main().getByRole("button", { name: "Claim mission" }));

    expect((await main().findByRole("alert")).textContent).toBe(
      "Only your team's incomplete, pending or approved entries can be linked.",
    );
    expect(router.state.location.pathname).toBe(
      `/c/${seeded.c2026}/missions/${seeded.missionId}/claims/new`,
    );
    expect(await claimsOf(t, seeded.missionId)).toHaveLength(0);
  });

  test("a note over the limit is refused inline with no write", async () => {
    const { mutation } = await openForm();
    fireEvent.change(main().getByLabelText("Note (optional)"), {
      target: { value: "x".repeat(281) },
    });
    fireEvent.click(main().getByRole("button", { name: "Claim mission" }));

    expect(await main().findByText("Keep the note to 280 characters.")).toBeTruthy();
    expect(mutation).not.toHaveBeenCalledWith(api.missionClaims.create, expect.anything());
  });

  test("a Mission the Team can't claim shows why instead of the form", async () => {
    await renderAt(
      ({ c2026, missionId }: WithMission) => `/c/${c2026}/missions/${missionId}/claims/new`,
      {
        as: MEMBER,
        seed: async (t) => {
          const world = await seedWorld(t);
          const missionId = await seedMission(t, world, "Stairs");
          await seedClaim(t, world, missionId);
          return { ...world, missionId };
        },
      },
    );

    expect(
      await (await mainSoon()).findByText("Your team already has a claim awaiting review."),
    ).toBeTruthy();
    expect(main().queryByRole("button", { name: "Claim mission" })).toBeNull();
  });

  test("signed out goes to sign-in", async () => {
    const { router } = await renderAt(
      ({ c2026, missionId }: Seeded) => `/c/${c2026}/missions/${missionId}/claims/new`,
      {
        seed: seedClaimable,
      },
    );
    await waitFor(() => expect(router.state.location.pathname).toBe("/sign-in"));
  });
});

describe("the MissionClaim detail", () => {
  type Seeded = WithMission & { entryId: Id<"entries">; claimId: Id<"missionClaims"> };
  const claimPath = ({ c2026, missionId, claimId }: Seeded) =>
    `/c/${c2026}/missions/${missionId}/claims/${claimId}`;

  // Alpha Lead's pending claim through the real `create`: a note, one linked
  // Entry and one image of Evidence.
  async function seedPending(t: TestBackend): Promise<Seeded> {
    const world = await seedWorld(t);
    const missionId = await seedMission(t, world, "Stairs");
    const entryId = await seedEntry(t, world, STARTS);
    const storageId = await t.run((ctx) =>
      ctx.storage.store(new Blob([new Uint8Array(16)], { type: "image/jpeg" })),
    );
    const captain = t.withIdentity({ subject: CAPTAIN });
    await captain.action(api.evidence.registerUpload, { storageId });
    const claimId = await captain.mutation(api.missionClaims.create, {
      missionId,
      note: "Every staircase.",
      linkedEntryIds: [entryId],
      storageIds: [storageId],
    });
    return { ...world, missionId, entryId, claimId };
  }

  test("shows the status, note, linked Entries with their status, and Evidence in the viewer", async () => {
    const { seeded } = await renderAt(claimPath, { as: CAPTAIN, seed: seedPending });

    const heading = await claimHeading();
    expect(heading.parentElement!.textContent).toContain("Pending review");
    expect(main().getByRole("link", { name: "Stairs" })).toBeTruthy();
    expect(main().getByText("Every staircase.")).toBeTruthy();

    const linked = within(main().getByRole("list", { name: "Linked entries" }));
    expect(linked.getByRole("link", { name: "Regular" }).getAttribute("href")).toBe(
      `/c/${seeded.c2026}/entries/${seeded.entryId}`,
    );
    expect(linked.getByText("Mar 12, 2026, 10:00 AM")).toBeTruthy();
    expect(linked.getByText("Pending review")).toBeTruthy();

    fireEvent.click(await main().findByRole("button", { name: "Evidence 1" }));
    const viewer = within(await screen.findByRole("dialog", { name: "Evidence" }));
    expect(viewer.getByRole("img", { name: "Evidence 1" })).toBeTruthy();
  });

  test("the creator edits the note and links inline", async () => {
    const { seeded, t } = await renderAt(claimPath, { as: CAPTAIN, seed: seedPending });
    fireEvent.click(await (await mainSoon()).findByRole("button", { name: "Edit claim" }));

    const note = await main().findByLabelText("Note (optional)");
    expect((note as HTMLTextAreaElement).value).toBe("Every staircase.");
    fireEvent.change(note, { target: { value: "Most staircases." } });
    const linked = within(await main().findByRole("group", { name: "Linked entries" }));
    const box = (await linked.findAllByRole("checkbox"))[0]!;
    await waitFor(() => expect(checkedOf(box)).toBe(true));
    fireEvent.click(box);
    fireEvent.click(main().getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Claim updated.")).toBeTruthy();
    expect(await main().findByText("Most staircases.")).toBeTruthy();
    const claim = await t.run((ctx) => ctx.db.get(seeded.claimId));
    expect(claim).toMatchObject({ note: "Most staircases.", linkedEntryIds: [] });
    // The Evidence is kept when no images are picked.
    const evidence = await t.run((ctx) => ctx.db.query("evidence").collect());
    expect(
      evidence.filter(
        (row) => row.owner.kind === "missionClaim" && row.owner.missionClaimId === seeded.claimId,
      ),
    ).toHaveLength(1);
  });

  test("the creator drops an image of Evidence and adds another", async () => {
    const { seeded, t } = await renderAt(claimPath, { as: CAPTAIN, seed: seedPending });
    const evidenceOf = async () =>
      (await t.run((ctx) => ctx.db.query("evidence").collect())).filter(
        (row) => row.owner.kind === "missionClaim" && row.owner.missionClaimId === seeded.claimId,
      );
    const [before] = await evidenceOf();
    fireEvent.click(await (await mainSoon()).findByRole("button", { name: "Edit claim" }));

    const form = within(await main().findByRole("form", { name: "Edit claim" }));
    fireEvent.click(await form.findByRole("button", { name: "Remove image 1" }));
    expect(form.queryByRole("button", { name: "Remove image 1" })).toBeNull();
    pick(form.getByLabelText("Your evidence"), [image("landing.jpg")]);
    fireEvent.click(form.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Claim updated.")).toBeTruthy();
    const after = await evidenceOf();
    expect(after).toHaveLength(1);
    expect(after[0]!._id).not.toBe(before!._id);
  });

  test("the creator clears the claim's Evidence", async () => {
    const { seeded, t } = await renderAt(claimPath, { as: CAPTAIN, seed: seedPending });
    fireEvent.click(await (await mainSoon()).findByRole("button", { name: "Edit claim" }));

    const form = within(await main().findByRole("form", { name: "Edit claim" }));
    fireEvent.click(await form.findByRole("button", { name: "Remove image 1" }));
    fireEvent.click(form.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Claim updated.")).toBeTruthy();
    const evidence = await t.run((ctx) => ctx.db.query("evidence").collect());
    expect(
      evidence.filter(
        (row) => row.owner.kind === "missionClaim" && row.owner.missionClaimId === seeded.claimId,
      ),
    ).toHaveLength(0);
  });

  test("an edit refusal stays in the form", async () => {
    const { t, mutation } = await renderAt(claimPath, {
      as: CAPTAIN,
      seed: async (t) => {
        const seeded = await seedPending(t);
        return { ...seeded, other: await seedEntry(t, seeded, STARTS - 3_600_000) };
      },
    });
    fireEvent.click(await (await mainSoon()).findByRole("button", { name: "Edit claim" }));
    const linked = within(await main().findByRole("group", { name: "Linked entries" }));
    await waitFor(() => expect(linked.getAllByRole("checkbox")).toHaveLength(2));
    const other = linked.getByRole("checkbox", { name: /9:00 AM/ });
    fireEvent.click(other);

    // The newly linked Entry is rejected just before the edit reaches the server.
    const send = mutation.getMockImplementation()!;
    mutation.mockImplementationOnce(async (...args) => {
      await t.run(async (ctx) => {
        const rows = await ctx.db.query("entries").collect();
        const entry = rows.find((row) => row.occurredAt === STARTS - 3_600_000)!;
        await ctx.db.patch(entry._id, { status: "rejected" });
      });
      return send(...args);
    });
    fireEvent.click(main().getByRole("button", { name: "Save changes" }));

    expect((await main().findByRole("alert")).textContent).toBe(
      "Only your team's incomplete, pending or approved entries can be linked.",
    );
    expect(main().getByRole("button", { name: "Save changes" })).toBeTruthy();
  });

  test("the creator withdraws it behind a confirm", async () => {
    const { seeded, t } = await renderAt(claimPath, { as: CAPTAIN, seed: seedPending });
    fireEvent.click(await (await mainSoon()).findByRole("button", { name: "Withdraw claim" }));
    const confirm = within(
      await screen.findByRole("alertdialog", { name: "Withdraw this claim?" }),
    );
    fireEvent.click(confirm.getByRole("button", { name: "Withdraw claim" }));

    expect(await screen.findByText("Claim withdrawn.")).toBeTruthy();
    expect(await main().findByText("Withdrawn")).toBeTruthy();
    expect(main().queryByRole("button", { name: "Edit claim" })).toBeNull();
    expect(main().queryByRole("button", { name: "Withdraw claim" })).toBeNull();
    expect((await t.run((ctx) => ctx.db.get(seeded.claimId)))!.status).toBe("withdrawn");
    const evidence = await t.run((ctx) => ctx.db.query("evidence").collect());
    expect(
      evidence.filter(
        (row) => row.owner.kind === "missionClaim" && row.owner.missionClaimId === seeded.claimId,
      ),
    ).toHaveLength(0);
  });

  test("a teammate who didn't create it reads it with no Edit or Withdraw", async () => {
    await renderAt(claimPath, { as: MEMBER, seed: seedPending });

    expect(await claimHeading()).toBeTruthy();
    expect(await main().findByRole("button", { name: "Evidence 1" })).toBeTruthy();
    expect(main().queryByRole("button", { name: "Edit claim" })).toBeNull();
    expect(main().queryByRole("button", { name: "Withdraw claim" })).toBeNull();
  });

  test("a rejected claim shows its reason", async () => {
    await renderAt(claimPath, {
      as: MEMBER,
      seed: async (t) => {
        const seeded = await seedPending(t);
        await t.run((ctx) =>
          ctx.db.patch(seeded.claimId, { status: "rejected", rejectionReason: "Too few" }),
        );
        return seeded;
      },
    });

    expect(await (await mainSoon()).findByText("Too few")).toBeTruthy();
    expect(main().getByText("Rejected")).toBeTruthy();
  });

  test("another Team's member reads an approved claim without its Evidence", async () => {
    await renderAt(claimPath, {
      as: MEMBER,
      seed: async (t) => {
        const world = await seedWorld(t);
        // The fixture's claim: Night Owls', approved, with a linked Entry.
        const claim = await t.run(
          async (ctx) => (await ctx.db.query("missionClaims").collect())[0]!,
        );
        return {
          ...world,
          missionId: claim.missionId,
          claimId: claim._id,
          entryId: claim.linkedEntryIds[0]!,
        };
      },
    });

    const heading = await claimHeading();
    expect(heading.parentElement!.textContent).toContain("Approved");
    expect(main().getByText("Eight staircases, photos attached.")).toBeTruthy();
    expect(
      within(main().getByRole("list", { name: "Linked entries" })).getAllByRole("link"),
    ).toHaveLength(1);
    expect(main().queryByRole("heading", { name: "Evidence" })).toBeNull();
    expect(main().queryByRole("button", { name: /^Evidence/ })).toBeNull();
    expect(main().queryByRole("button", { name: "Edit claim" })).toBeNull();
  });

  test("another Team's pending claim is not found", async () => {
    await renderAt(claimPath, { as: OWL, seed: seedPending });

    expect(await screen.findByRole("heading", { level: 1, name: "Page not found" })).toBeTruthy();
    expect(screen.queryByText("Every staircase.")).toBeNull();
  });

  test("signed out goes to sign-in", async () => {
    const { router } = await renderAt(claimPath, { seed: seedPending });
    await waitFor(() => expect(router.state.location.pathname).toBe("/sign-in"));
  });
});
