import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { Doc, Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import type { CompetitionStatus } from "@urban-legends/domain";
import { type FunctionReference, getFunctionName } from "convex/server";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { chooseOption, expectInvalidFocus } from "./controls";
import { sentClient } from "./recordingTelemetry";
import { renderAt } from "./renderAt";
import { expectPageForm } from "./forms";
import { seedFixtures, seedReviewer, setStatus } from "./seed";

// A refusal is shown inline as an alert, never as a toast.
const ALERT = '[role="alert"]';

type Mutation = Awaited<ReturnType<typeof renderAt>>["mutation"];

/** The arguments of every call the page made to the mutation `name`. */
const argsTo = (mutation: Mutation, name: string) =>
  mutation.mock.calls
    .filter(([reference]) => getFunctionName(reference as FunctionReference<"mutation">) === name)
    .map(([, args]) => args);

afterEach(() => {
  toast.dismiss();
});

type Ids = Awaited<ReturnType<typeof seedFixtures>>;

const CREATOR = "user_2026_creator";
const LISBON = "Europe/Lisbon";

// 09:00 and 18:00 on 1 June 2026 in Lisbon (UTC+1 in summer).
const STARTS = Date.UTC(2026, 5, 1, 8, 0);
const ENDS = Date.UTC(2026, 5, 1, 17, 0);

type MissionFields = Partial<Omit<Doc<"missions">, "_id" | "_creationTime" | "competitionId">> & {
  title: string;
};

/** A Mission of `competitionId`, written straight into the table, with `pending` pending claims by the fixture Team. */
function seedMission(t: TestBackend, ids: Ids, fields: MissionFields, pending = 0) {
  return t.run(async (ctx) => {
    const competition = (await ctx.db.get(ids.c2026))!;
    const missionId = await ctx.db.insert("missions", {
      competitionId: ids.c2026,
      description: "Find the statue and take a photo.",
      startsAt: STARTS,
      endsAt: ENDS,
      points: 50,
      maxCompletionsPerTeam: 1,
      status: "draft",
      createdBy: competition.createdBy,
      updatedAt: 1000,
      ...fields,
    });
    for (let i = 0; i < pending; i++) {
      await ctx.db.insert("missionClaims", {
        missionId,
        teamId: ids.team2026,
        competitionId: ids.c2026,
        initiator: "team",
        status: "pending",
        linkedEntryIds: [],
        createdBy: competition.createdBy,
        updatedAt: 1000,
      });
    }
    return missionId;
  });
}

type Seeded = Ids & { missionId: Id<"missions"> };

async function openPage(
  path: (seeded: Seeded) => string,
  {
    as = CREATOR,
    status = "active",
    mission = { title: "Statue selfie" },
    pending = 0,
    extra,
  }: {
    as?: string;
    status?: CompetitionStatus;
    mission?: MissionFields;
    pending?: number;
    extra?: (t: TestBackend, ids: Ids) => Promise<unknown>;
  } = {},
) {
  return renderAt<Seeded>(path, {
    as,
    seed: async (t) => {
      const ids = await seedFixtures(t);
      const missionId = await seedMission(t, ids, mission, pending);
      await extra?.(t, ids);
      await setStatus(t, ids.c2026, status);
      return { ...ids, missionId };
    },
  });
}

const main = () => within(screen.getByRole("main"));
const mission = (t: TestBackend, missionId: Id<"missions">) =>
  t.run((ctx) => ctx.db.get(missionId));
const missionsOf = (t: TestBackend, competitionId: Id<"competitions">) =>
  t.run((ctx) =>
    ctx.db
      .query("missions")
      .withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
      .collect(),
  );

describe("manage/missions", () => {
  test("lists every Mission flat, with its status, pending count and a Show filter, and links New mission", async () => {
    await openPage(({ c2026 }) => `/c/${c2026}/manage/missions`, {
      mission: { title: "Draft idea" },
      extra: async (t, ids) => {
        await seedMission(t, ids, { title: "Open hunt", status: "open" }, 2);
        await seedMission(t, ids, { title: "Closed hunt", status: "closed" }, 1);
      },
    });

    await screen.findByRole("heading", { level: 1, name: "Missions" });
    const list = await main().findByRole("list", { name: "Missions" });
    const row = (title: string) =>
      within(within(list).getByRole("link", { name: title }).closest("li")!);
    for (const [title, status, pending] of [
      ["Draft idea", "Draft", "No pending claims"],
      ["Open hunt", null, "2 pending claims"],
      ["Closed hunt", "Closed", "1 pending claim"],
    ] as const) {
      expect(row(title).getByText(pending)).toBeTruthy();
      if (status !== null) expect(row(title).getByText(status)).toBeTruthy();
    }
    expect(row("Open hunt").queryByText("Open")).toBeNull();
    expect(main().getByRole("link", { name: "New mission" })).toBeTruthy();

    await chooseOption(main().getByRole("combobox", { name: "Show" }), "Draft");
    await waitFor(() =>
      expect(
        within(main().getByRole("list", { name: "Missions" }))
          .getAllByRole("listitem")
          .map((li) => within(li).getAllByRole("link")[0]!.textContent),
      ).toEqual(["Draft idea"]),
    );
  });

  test("an ended Competition lists its Missions read-only, with no New mission", async () => {
    await openPage(({ c2026 }) => `/c/${c2026}/manage/missions`, { status: "ended" });
    await screen.findByRole("heading", { level: 1, name: "Missions" });

    expect(await main().findByRole("link", { name: "Statue selfie" })).toBeTruthy();
    expect(
      main().getByText("This competition has ended, so its missions can no longer change."),
    ).toBeTruthy();
    expect(main().queryByRole("link", { name: "New mission" })).toBeNull();
  });

  for (const [who, as, extra] of [
    ["a Player", "user_2026_captain", undefined],
    ["a Reviewer", "user_reviewer", (t: TestBackend, ids: Ids) => seedReviewer(t, ids.c2026)],
  ] as const) {
    for (const [route, path] of [
      ["the list", (s: Seeded) => `/c/${s.c2026}/manage/missions`],
      ["the new form", (s: Seeded) => `/c/${s.c2026}/manage/missions/new`],
      ["the detail", (s: Seeded) => `/c/${s.c2026}/manage/missions/${s.missionId}`],
    ] as const) {
      test(`${who} gets forbidden on ${route}`, async () => {
        await openPage(path, { as, ...(extra !== undefined && { extra }) });
        expect(
          await screen.findByRole("heading", { name: "You can't open this page" }),
        ).toBeTruthy();
      });
    }
  }
});

const detail = ({ c2026, missionId }: Seeded) => `/c/${c2026}/manage/missions/${missionId}`;
const change = (label: string, value: string) =>
  fireEvent.change(main().getByLabelText(label), { target: { value } });
const dialog = async () => within(await screen.findByRole("alertdialog"));
const dialogClosed = () => waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());

describe("a Mission's page", () => {
  test("is a page form: Status, What, When and Reward, then Save changes and Cancel", async () => {
    const { seeded } = await openPage(detail);
    await screen.findByRole("heading", { level: 1, name: "Statue selfie" });

    expectPageForm({
      title: "Statue selfie · Urban Legends 2026 · Urban Legends",
      sections: ["Status", "What", "When", "Reward"],
      submit: "Save changes",
      cancel: `/c/${seeded.c2026}/manage/missions`,
    });
  });
});

describe("manage/missions/new", () => {
  test("is a page form: What, When and Reward, then Create mission and Cancel", async () => {
    const { seeded } = await openPage(({ c2026 }) => `/c/${c2026}/manage/missions/new`);
    await screen.findByRole("heading", { level: 1, name: "New mission" });

    expectPageForm({
      title: "New mission · Urban Legends 2026 · Urban Legends",
      sections: ["What", "When", "Reward"],
      submit: "Create mission",
      cancel: `/c/${seeded.c2026}/manage/missions`,
    });
  });

  test("creates a draft from the form, the window read as Lisbon wall times, and lands on its page", async () => {
    const { t, seeded, router } = await openPage(({ c2026 }) => `/c/${c2026}/manage/missions/new`);
    await screen.findByRole("heading", { level: 1, name: "New mission" });

    expect(main().getByText(`Times in ${LISBON}`)).toBeTruthy();
    expect((main().getByLabelText("Completions per team") as HTMLInputElement).value).toBe("1");
    change("Title", "  Bridge at dawn  ");
    change("Criterion", "A photo of the whole team on the bridge before 7:00.");
    change("Starts", "2026-06-01T09:00");
    change("Ends", "2026-06-01T18:00");
    change("Points", "75");
    fireEvent.click(main().getByRole("button", { name: "Create mission" }));

    expect(await screen.findByText("Mission created.")).toBeTruthy();
    expect(await screen.findByRole("heading", { level: 1, name: "Bridge at dawn" })).toBeTruthy();
    const created = (await missionsOf(t, seeded.c2026)).find(
      (row) => row.title === "Bridge at dawn",
    )!;
    expect(created).toMatchObject({
      description: "A photo of the whole team on the bridge before 7:00.",
      startsAt: STARTS,
      endsAt: ENDS,
      points: 75,
      maxCompletionsPerTeam: 1,
      status: "draft",
    });
    expect(router.state.location.pathname).toBe(
      `/c/${seeded.c2026}/manage/missions/${created._id}`,
    );
  });

  test("an empty form shows every field's issue inline, focuses the first and creates nothing", async () => {
    const { t, seeded } = await openPage(({ c2026 }) => `/c/${c2026}/manage/missions/new`);
    await screen.findByRole("heading", { level: 1, name: "New mission" });
    const before = await missionsOf(t, seeded.c2026);

    fireEvent.click(main().getByRole("button", { name: "Create mission" }));

    for (const message of [
      "A mission title needs 1 to 80 characters.",
      "A mission criterion needs 1 to 2,000 characters.",
      "The mission must end after it starts.",
      "A mission awards a whole number of points from 1 to 1,000.",
    ]) {
      expect(await main().findByText(message)).toBeTruthy();
    }
    await waitFor(() =>
      expectInvalidFocus(
        main().getByLabelText("Title"),
        "A mission title needs 1 to 80 characters.",
      ),
    );
    expect(await missionsOf(t, seeded.c2026)).toEqual(before);
  });
});

describe("a Mission's page", () => {
  test("is prefilled from the stored Mission and saves an edit, Unlimited included", async () => {
    const { t, seeded } = await openPage(detail);
    await screen.findByRole("heading", { level: 1, name: "Statue selfie" });

    expect((main().getByLabelText("Starts") as HTMLInputElement).value).toBe("2026-06-01T09:00");
    expect((main().getByLabelText("Points") as HTMLInputElement).value).toBe("50");
    change("Ends", "2026-06-02T18:00");
    change("Points", "120");
    fireEvent.click(main().getByRole("checkbox", { name: "Unlimited" }));
    expect((main().getByLabelText("Completions per team") as HTMLInputElement).disabled).toBe(true);
    fireEvent.click(main().getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Mission saved.")).toBeTruthy();
    expect(await mission(t, seeded.missionId)).toMatchObject({
      title: "Statue selfie",
      endsAt: Date.UTC(2026, 5, 2, 17, 0),
      points: 120,
      maxCompletionsPerTeam: null,
    });
  });

  test("an edit breaking the rules shows each issue on its field and writes nothing", async () => {
    const { t, seeded } = await openPage(detail);
    await screen.findByRole("heading", { level: 1, name: "Statue selfie" });
    const before = await mission(t, seeded.missionId);

    change("Title", "   ");
    change("Ends", "2026-06-01T08:00");
    change("Points", "1001");
    change("Completions per team", "0");
    fireEvent.click(main().getByRole("button", { name: "Save changes" }));

    for (const message of [
      "A mission title needs 1 to 80 characters.",
      "The mission must end after it starts.",
      "A mission awards a whole number of points from 1 to 1,000.",
      "The completion limit must be a whole number of at least 1, or unlimited.",
    ]) {
      expect(await main().findByText(message)).toBeTruthy();
    }
    expect(main().queryByText("A mission criterion needs 1 to 2,000 characters.")).toBeNull();
    expect(await mission(t, seeded.missionId)).toEqual(before);
  });

  test("Open, behind its confirm, opens a draft", async () => {
    const { t, seeded, mutation } = await openPage(detail);
    await screen.findByRole("heading", { level: 1, name: "Statue selfie" });
    fireEvent.click(main().getByRole("button", { name: "Open" }));

    const confirm = await dialog();
    expect(confirm.getByText("Open this mission?")).toBeTruthy();
    expect(
      confirm.getByText(
        "Every Player is notified and Teams can claim it. An opened mission can't be deleted.",
      ),
    ).toBeTruthy();
    fireEvent.click(confirm.getByRole("button", { name: "Open" }));

    await dialogClosed();
    await waitFor(async () => expect((await mission(t, seeded.missionId))!.status).toBe("open"));
    expect(argsTo(mutation, "missions:open")).toEqual([
      { _client: sentClient, missionId: seeded.missionId, from: "draft" },
    ]);
    expect(await main().findByRole("button", { name: "Close" })).toBeTruthy();
    expect(main().queryByRole("button", { name: "Delete draft" })).toBeNull();
  });

  test("Close's confirm states the pending count, and closing leaves Reopen", async () => {
    const { t, seeded } = await openPage(detail, {
      mission: { title: "Statue selfie", status: "open" },
      pending: 3,
    });
    await screen.findByRole("heading", { level: 1, name: "Statue selfie" });
    fireEvent.click(main().getByRole("button", { name: "Close" }));

    const confirm = await dialog();
    expect(
      confirm.getByText("Teams can no longer claim it. 3 claims are still pending review."),
    ).toBeTruthy();
    fireEvent.click(confirm.getByRole("button", { name: "Close" }));

    await dialogClosed();
    await waitFor(async () => expect((await mission(t, seeded.missionId))!.status).toBe("closed"));
    expect(await main().findByRole("button", { name: "Reopen" })).toBeTruthy();
  });

  test("Close's confirm says so when no claims are pending", async () => {
    await openPage(detail, { mission: { title: "Statue selfie", status: "open" } });
    await screen.findByRole("heading", { level: 1, name: "Statue selfie" });
    fireEvent.click(main().getByRole("button", { name: "Close" }));

    expect(
      (await dialog()).getByText("Teams can no longer claim it. No claims are pending review."),
    ).toBeTruthy();
  });

  test("Reopen, behind its confirm, reopens a closed Mission", async () => {
    const { t, seeded, mutation } = await openPage(detail, {
      mission: { title: "Statue selfie", status: "closed" },
    });
    await screen.findByRole("heading", { level: 1, name: "Statue selfie" });
    fireEvent.click(main().getByRole("button", { name: "Reopen" }));

    const confirm = await dialog();
    expect(
      confirm.getByText("Teams can claim it again. Players aren't notified again."),
    ).toBeTruthy();
    fireEvent.click(confirm.getByRole("button", { name: "Reopen" }));

    await waitFor(async () => expect((await mission(t, seeded.missionId))!.status).toBe("open"));
    expect(argsTo(mutation, "missions:reopen")).toEqual([
      { _client: sentClient, missionId: seeded.missionId, from: "closed" },
    ]);
  });

  test("Delete draft, behind its confirm, deletes it and returns to the list", async () => {
    const { t, seeded, router } = await openPage(detail);
    await screen.findByRole("heading", { level: 1, name: "Statue selfie" });
    fireEvent.click(main().getByRole("button", { name: "Delete draft" }));

    const confirm = await dialog();
    expect(confirm.getByText("The mission is deleted. This can't be undone.")).toBeTruthy();
    fireEvent.click(confirm.getByRole("button", { name: "Delete draft" }));

    expect(await screen.findByText("Mission deleted.")).toBeTruthy();
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/manage/missions`),
    );
    expect(await mission(t, seeded.missionId)).toBeNull();
  });

  test("a step another manager took meanwhile is refused as an alert", async () => {
    const { t, seeded } = await openPage(detail);
    await screen.findByRole("heading", { level: 1, name: "Statue selfie" });
    fireEvent.click(main().getByRole("button", { name: "Open" }));
    const confirm = await dialog();

    await t.run((ctx) => ctx.db.patch(seeded.missionId, { status: "open" }));
    fireEvent.click(confirm.getByRole("button", { name: "Open" }));

    expect(
      await screen.findByText("This mission changed in the meantime. Check it and try again.", {
        selector: ALERT,
      }),
    ).toBeTruthy();
    expect((await mission(t, seeded.missionId))!.status).toBe("open");
  });

  test("is read-only once the Competition has ended: no save and no steps", async () => {
    await openPage(detail, {
      status: "ended",
      mission: { title: "Statue selfie", status: "open" },
    });
    await screen.findByRole("heading", { level: 1, name: "Statue selfie" });

    expect(
      main().getByText("This competition has ended, so its missions can no longer change."),
    ).toBeTruthy();
    expect((main().getByLabelText("Title") as HTMLInputElement).disabled).toBe(true);
    for (const name of ["Save changes", "Open", "Close", "Reopen", "Delete draft"]) {
      expect(main().queryByRole("button", { name })).toBeNull();
    }
  });
});
