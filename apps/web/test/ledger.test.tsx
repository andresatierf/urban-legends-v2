import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { type TestBackend, writeAdjustment } from "@urban-legends/backend/testing";
import type { CompetitionStatus } from "@urban-legends/domain";
import { type FunctionReference, getFunctionName } from "convex/server";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { formatInstant } from "~/lib/datetime";
import { chooseOption, optionNamesOf } from "./controls";
import { renderAt } from "./renderAt";
import {
  seedFixtures,
  seedFormerMember,
  seedReviewer,
  seedTeam,
  seedUser,
  setStatus,
} from "./seed";

// A refusal is shown inline as an alert, never as a toast.
const ALERT = '[role="alert"]';

afterEach(() => {
  toast.dismiss();
});

type Ids = Awaited<ReturnType<typeof seedFixtures>>;
type Seeded = Ids & {
  alpha: Id<"teams">;
  bravo: Id<"teams">;
  member: Id<"users">;
  former: Id<"users">;
  penalty: Id<"ledger">;
};

const TIMEZONE = "Europe/Lisbon";
const PAGE = 20;
const MANAGER = "user_2026_creator";

// jsdom applies no CSS, so the rail and the phone header are both in the DOM:
// everything is read from the main column.
const main = () => within(screen.getByRole("main"));
// The Ledger's lists, one per day, each named by its day heading: Team names
// also fill the filter's options.
const DAY = /^Posted (today|yesterday|[A-Z][a-z]{2}, [A-Z][a-z]{2} \d+)/;
const dayLists = () => main().queryAllByRole("list", { name: DAY });
const listedAll = (text: string) => dayLists().flatMap((list) => within(list).queryAllByText(text));
const listed = () => ({
  queryAllByText: listedAll,
  queryByText: (text: string) => listedAll(text)[0] ?? null,
});
// The main column itself renders once the Competition's scope has loaded.
const mainSoon = async () => within(await screen.findByRole("main"));

function userId(t: TestBackend, clerkUserId: string) {
  return t.run(async (ctx) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
      .unique();
    if (user === null) throw new Error(`no User ${clerkUserId}`);
    return user._id;
  });
}

// Both fixtures with the 2026 one at `status`, a Spectator `user_plain`, a
// Reviewer, and beside Night Owls an 'Alpha' with a member (Mia Costa) and a
// former member (Leo Former), and a 'bravo'. Alpha's Ledger, oldest first:
// `fillers` Team-wide +1s, a -7 'Penalty' on Mia, and its Reversal 'Wrong member'.
function seeding({
  status = "active",
  fillers = 2,
}: { status?: CompetitionStatus; fillers?: number } = {}) {
  return async (t: TestBackend): Promise<Seeded> => {
    const ids = await seedFixtures(t);
    await seedUser(t, "user_plain");
    await seedReviewer(t, ids.c2026);
    const bravo = await seedTeam(t, ids.c2026, "bravo");
    const alpha = await seedTeam(t, ids.c2026, "Alpha");
    const member = await seedUser(t, "user_alpha_member", { firstName: "Mia", lastName: "Costa" });
    await t.run(async (ctx) => {
      await ctx.db.insert("teamMembers", {
        teamId: alpha,
        userId: member,
        competitionId: ids.c2026,
        role: "member",
        joinedAt: 1001,
        createdBy: member,
        updatedAt: 1000,
      });
    });
    const former = await seedFormerMember(t, alpha, "user_alpha_former", {
      firstName: "Leo",
      lastName: "Former",
    });

    const creator = await userId(t, MANAGER);
    await t.run(async (ctx) => {
      for (let i = 0; i < fillers; i++) {
        await writeAdjustment(ctx, {
          competitionId: ids.c2026,
          teamId: alpha,
          amount: 1,
          reason: `Filler ${i + 1}`,
          createdBy: creator,
        });
      }
    });
    const manager = t.withIdentity({ subject: MANAGER });
    const penalty = await manager.mutation(api.ledger.postAdjustment, {
      teamId: alpha,
      userId: member,
      amount: -7,
      reason: "Penalty",
    });
    await manager.mutation(api.ledger.reverseAdjustment, {
      ledgerId: penalty,
      reason: "Wrong member",
    });
    await setStatus(t, ids.c2026, status);
    return { ...ids, alpha, bravo, member, former, penalty };
  };
}

// The Ledger's rows, read once they have loaded.
async function ledgerRows() {
  const lists = await (await mainSoon()).findAllByRole("list", { name: DAY });
  return lists.flatMap((list) => within(list).getAllByRole("listitem"));
}
const rowWith = (rows: HTMLElement[], text: string) => {
  const row = rows.find((item) => within(item).queryByText(text) !== null);
  if (row === undefined) throw new Error(`no row with ${text}`);
  return within(row);
};

describe("a Team's Ledger", () => {
  test("signed in, lists the rows newest first, a Reversal and its original both marked VOID, the original's mark linking to it", async () => {
    const { t, seeded } = await renderAt(
      ({ c2026, alpha }: Seeded) => `/c/${c2026}/teams/${alpha}/entries`,
      {
        as: "user_plain",
        seed: seeding(),
      },
    );

    const rows = await ledgerRows();
    expect(rows).toHaveLength(4);
    const [reversal, penalty, second, first] = rows.map((row) => within(row));

    expect(reversal!.getByText("+7")).toBeTruthy();
    expect(reversal!.getByText("Wrong member")).toBeTruthy();
    expect(reversal!.getByText("Mia Costa")).toBeTruthy();
    expect(reversal!.getByText("Reversal of Adjustment")).toBeTruthy();
    // VOID is text, so the cancellation never rests on colour or strikethrough alone.
    expect(reversal!.getByText("VOID").className).toContain("text-destructive");
    expect(reversal!.queryByRole("link", { name: /VOID/ })).toBeNull();
    expect(reversal!.getByText("+7").className).not.toContain("line-through");

    expect(penalty!.getByText("-7").className).toContain("line-through");
    expect(penalty!.getByText("Penalty")).toBeTruthy();
    const reversedLink = penalty!.getByRole("link", { name: "VOID, reversed: go to its Reversal" });
    expect(reversedLink.className).toContain("bg-destructive-subtle");
    const target = document.getElementById(reversedLink.getAttribute("href")!.slice(1));
    expect(target).toBe(rows[0]);
    const occurredAt = await t.run(async (ctx) => (await ctx.db.get(seeded.penalty))!.occurredAt);
    // Rows show the time only: the day they were posted is the heading above them.
    expect(penalty!.queryByText(formatInstant(occurredAt, TIMEZONE))).toBeNull();
    expect(main().getByRole("list", { name: "Posted today" }).contains(rows[1]!)).toBe(true);
    // A step below the section's h2.
    const day = main().getByRole("heading", { level: 3, name: "Posted today" });
    expect(day.className).toContain("text-lead");

    expect(second!.getByText("Filler 2")).toBeTruthy();
    expect(second!.getByText("+1")).toBeTruthy();
    expect(second!.getByText("Team")).toBeTruthy();
    expect(first!.getByText("Filler 1")).toBeTruthy();
    expect(main().queryByRole("button", { name: "Show more" })).toBeNull();
  });

  test("Show more brings in the older rows under the day they were posted, dated where they happened on another, and focuses the first of them", async () => {
    await renderAt(({ c2026, alpha }: Seeded) => `/c/${c2026}/teams/${alpha}/entries`, {
      as: "user_plain",
      seed: async (t: TestBackend) => {
        const seeded = await seeding({ fillers: PAGE })(t);
        // The two oldest rows, the ones Show more brings in, on Mon 14 Apr 2025.
        await t.run(async (ctx) => {
          for (const row of await ctx.db.query("ledger").collect()) {
            if (row.source.kind === "adjustment" && /^Filler [12]$/.test(row.source.reason))
              await ctx.db.patch(row._id, { occurredAt: Date.UTC(2025, 3, 14, 12) });
          }
        });
        return seeded;
      },
    });

    expect(await ledgerRows()).toHaveLength(PAGE);
    expect(main().queryByText("Filler 1")).toBeNull();

    fireEvent.click(main().getByRole("button", { name: "Show more" }));

    // Posted today like the rest, they join today's list: no earlier day comes back.
    const today = within(main().getByRole("list", { name: "Posted today" }));
    const filler2 = (await today.findByText("Filler 2")).closest("li")!;
    expect(today.getByText("Filler 1")).toBeTruthy();
    expect(main().getAllByRole("heading", { level: 3 })).toHaveLength(1);
    expect(
      within(filler2).getByText(formatInstant(Date.UTC(2025, 3, 14, 12), TIMEZONE)),
    ).toBeTruthy();
    expect(document.activeElement).toBe(filler2);
    expect(main().queryByRole("button", { name: "Show more" })).toBeNull();
  });

  test("signed out, a sign-in prompt stands in for the rows", async () => {
    const { seeded } = await renderAt(
      ({ c2026, alpha }: Seeded) => `/c/${c2026}/teams/${alpha}/entries`,
      {
        seed: seeding(),
      },
    );

    const signIn = await (await mainSoon()).findByRole("link", { name: "Sign in" });
    expect(signIn.getAttribute("href")).toBe(
      `/sign-in?redirect=${encodeURIComponent(`/c/${seeded.c2026}/teams/${seeded.alpha}/entries`)}`,
    );
    expect(main().getByText("Sign in to see this team's points history.")).toBeTruthy();
    expect(dayLists()).toHaveLength(0);
    expect(main().queryByText("Penalty")).toBeNull();
  });
});

describe("manage/ledger", () => {
  const called = (mutation: { mock: { calls: unknown[][] } }) =>
    mutation.mock.calls.map(([reference]) =>
      getFunctionName(reference as FunctionReference<"mutation">),
    );
  const dialogClosed = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  // The pickers are Base UI Selects (role combobox), chosen by their options' names.
  const picker = (scope: ReturnType<typeof within>, name: string) =>
    scope.getByRole("combobox", { name });

  async function openLedger(as = MANAGER, status: CompetitionStatus = "active") {
    const rendered = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/manage/ledger`, {
      as,
      seed: seeding({ status }),
    });
    await ledgerRows();
    return rendered;
  }
  const filterTeam = (team: string) => chooseOption(picker(main(), "Team"), team);
  const filterSource = (source: string) => chooseOption(picker(main(), "Source"), source);
  async function openPost() {
    fireEvent.click(main().getByRole("button", { name: "Post adjustment" }));
    return within(await screen.findByRole("dialog", { name: "Post adjustment" }));
  }
  function fillPost(post: ReturnType<typeof within>, fields: { amount: string; reason: string }) {
    fireEvent.change(post.getByLabelText("Points"), { target: { value: fields.amount } });
    fireEvent.change(post.getByLabelText("Reason"), { target: { value: fields.reason } });
    fireEvent.click(post.getByRole("button", { name: "Post adjustment" }));
  }
  const rowsOf = (t: TestBackend, teamId: Id<"teams">) =>
    t.run((ctx) =>
      ctx.db
        .query("ledger")
        .collect()
        .then((rows) => rows.filter((row) => row.teamId === teamId)),
    );

  test("lists the whole Ledger newest first, each row naming its Team", async () => {
    await openLedger();

    const rows = await ledgerRows();
    expect(within(rows[0]!).getByText("Wrong member")).toBeTruthy();
    expect(within(rows[0]!).getByText("Alpha")).toBeTruthy();
    expect(rows.some((row) => within(row).queryByText("Night Owls") !== null)).toBe(true);
  });

  test("is headed Ledger, titled by the page and the Competition", async () => {
    await openLedger();

    expect(main().getByRole("heading", { level: 1, name: "Ledger" })).toBeTruthy();
    expect(document.title).toBe("Ledger · Urban Legends 2026 · Urban Legends");
  });

  test("groups the rows under the day they were posted, each with the day's net, a row that happened on another day showing its date", async () => {
    const { t } = await openLedger();
    // Filler 1 on Mon 14 Apr 2025 at 12:00 UTC (13:00 in Lisbon), Filler 2 yesterday.
    await t.run(async (ctx) => {
      for (const row of await ctx.db.query("ledger").collect()) {
        if (row.reason !== undefined || row.source.kind !== "adjustment") continue;
        if (row.source.reason === "Filler 1")
          await ctx.db.patch(row._id, { occurredAt: Date.UTC(2025, 3, 14, 12) });
        if (row.source.reason === "Filler 2")
          await ctx.db.patch(row._id, { occurredAt: Date.now() - 24 * 60 * 60 * 1000 });
      }
    });
    await filterTeam("Alpha");
    await waitFor(() => expect(listed().queryByText("Night Owls")).toBeNull());

    // Every row was posted today, whenever it happened: one heading, never a day repeated.
    const days = main().getAllByRole("heading", { level: 2 });
    expect(days.map((day) => day.textContent)).toEqual(["Posted today"]);
    expect(days[0]!.className).toContain("text-lead");
    // The penalty and its Reversal cancel out; the two fillers remain.
    expect(within(days[0]!.parentElement!).getByText("Net +2")).toBeTruthy();
    const today = main().getByRole("list", { name: "Posted today" });
    const old = rowWith(within(today).getAllByRole("listitem"), "Filler 1");
    expect(old.getByText(formatInstant(Date.UTC(2025, 3, 14, 12), TIMEZONE))).toBeTruthy();
    const penalty = rowWith(within(today).getAllByRole("listitem"), "Penalty");
    expect(penalty.queryByText(/2025|2026/)).toBeNull();
  });

  test("the Reversals source lists only Reversals, none of them reversible", async () => {
    await openLedger();

    await filterSource("Reversals");
    await waitFor(() => expect(listed().queryByText("Filler 1")).toBeNull());
    const rows = await ledgerRows();
    expect(rows).not.toHaveLength(0);
    for (const row of rows) {
      expect(within(row).getByText(/^Reversal of /)).toBeTruthy();
      expect(within(row).queryByRole("button", { name: /^Reverse / })).toBeNull();
    }
  });

  test("a manager posts a Team-wide Adjustment, and the row and the Team total update", async () => {
    const { t, seeded } = await openLedger();
    await filterTeam("Alpha");
    expect(await main().findByText("2 points")).toBeTruthy();

    const post = await openPost();
    expect(picker(post, "Team").textContent).toBe("Alpha");
    expect(picker(post, "User").textContent).toBe("Whole team");
    fillPost(post, { amount: "15", reason: "  Best costume  " });

    await dialogClosed();
    expect(await main().findByText("17 points")).toBeTruthy();
    const top = within((await ledgerRows())[0]!);
    expect(top.getByText("+15")).toBeTruthy();
    expect(top.getByText("Best costume")).toBeTruthy();
    expect(top.getByText("Team")).toBeTruthy();
    const written = (await rowsOf(t, seeded.alpha)).find((row) => row.amount === 15);
    expect(written?.userId).toBeUndefined();
  });

  test("a manager posts a penalty on a former member, picked from the Team's past and present members", async () => {
    const { t, seeded } = await openLedger();
    await filterTeam("Alpha");
    expect(await main().findByText("2 points")).toBeTruthy();

    const post = await openPost();
    await chooseOption(picker(post, "Team"), "Alpha");
    await waitFor(async () =>
      expect(await optionNamesOf(picker(post, "User"))).toEqual([
        "Whole team",
        "Alpha Lead",
        "Leo Former",
        "Mia Costa",
      ]),
    );
    await chooseOption(picker(post, "User"), "Leo Former");
    fillPost(post, { amount: "-4", reason: "Left with the flag" });

    await dialogClosed();
    const top = within((await ledgerRows())[0]!);
    expect(top.getByText("-4")).toBeTruthy();
    expect(top.getByText("Leo Former")).toBeTruthy();
    expect(top.getByText("Left with the flag")).toBeTruthy();
    expect(await main().findByText("-2 points")).toBeTruthy();
    const written = (await rowsOf(t, seeded.alpha)).find((row) => row.amount === -4);
    expect(written?.userId).toBe(seeded.former);
  });

  test("Deleted Users in the User picker are told apart, and each names its own User", async () => {
    const { t, seeded } = await openLedger();
    await t.run(async (ctx) => {
      await ctx.db.patch(seeded.member, { deletedAt: 5000 });
      await ctx.db.patch(seeded.former, { deletedAt: 5000 });
    });

    const post = await openPost();
    await chooseOption(picker(post, "Team"), "Alpha");
    await waitFor(async () =>
      expect(await optionNamesOf(picker(post, "User"))).toEqual([
        "Whole team",
        "Alpha Lead",
        "Deleted user 1",
        "Deleted user 2",
      ]),
    );

    // Each one posts on a different Deleted User.
    for (const [deleted, amount] of [
      ["Deleted user 1", "3"],
      ["Deleted user 2", "4"],
    ] as const) {
      const dialog = deleted === "Deleted user 1" ? post : await openPost();
      await chooseOption(picker(dialog, "Team"), "Alpha");
      await chooseOption(picker(dialog, "User"), deleted);
      fillPost(dialog, { amount, reason: "Bonus" });
      await dialogClosed();
    }
    const posted = (await rowsOf(t, seeded.alpha)).filter(
      (row) => row.source.kind === "adjustment" && row.source.reason === "Bonus",
    );
    const byId = (a?: string, b?: string) => String(a).localeCompare(String(b));
    expect(posted.map((row) => row.userId).sort(byId)).toEqual(
      [seeded.member, seeded.former].sort(byId),
    );
  });

  test("the User picker follows the Team, back to Whole team", async () => {
    await openLedger();

    const post = await openPost();
    await chooseOption(picker(post, "Team"), "Alpha");
    await waitFor(async () =>
      expect(await optionNamesOf(picker(post, "User"))).toContain("Mia Costa"),
    );
    await chooseOption(picker(post, "User"), "Mia Costa");
    await chooseOption(picker(post, "Team"), "bravo");

    await waitFor(async () =>
      expect(await optionNamesOf(picker(post, "User"))).toEqual(["Whole team", "bravo Lead"]),
    );
    expect(picker(post, "User").textContent).toBe("Whole team");
  });

  test("an amount or reason out of bounds is refused on its field, and nothing is sent", async () => {
    const { mutation } = await openLedger();

    const post = await openPost();
    for (const amount of ["0", "1.5", "10001", "-10001", "", "1e3", "0x10", "+-5", "5."]) {
      fillPost(post, { amount, reason: "Fine" });
      expect(
        await post.findByText(
          "An adjustment needs a non-zero whole number of points, up to 10,000 either way.",
        ),
      ).toBeTruthy();
      expect(post.queryByText("A reason needs 1 to 200 characters.")).toBeNull();
    }
    for (const reason of ["   ", "x".repeat(201)]) {
      fillPost(post, { amount: "5", reason });
      expect(await post.findByText("A reason needs 1 to 200 characters.")).toBeTruthy();
      expect(post.queryByText(/An adjustment needs/)).toBeNull();
    }

    expect(called(mutation)).not.toContain("ledger:postAdjustment");
    expect(screen.getByRole("dialog", { name: "Post adjustment" })).toBeTruthy();
  });

  test("a User no longer on record for the Team is a notOnTeam alert, and the dialog stays open", async () => {
    const { t, seeded } = await openLedger();

    const post = await openPost();
    await chooseOption(picker(post, "Team"), "Alpha");
    await waitFor(async () =>
      expect(await optionNamesOf(picker(post, "User"))).toContain("Leo Former"),
    );
    await chooseOption(picker(post, "User"), "Leo Former");
    // Struck from the roster history while the dialog was open.
    await t.run(async (ctx) => {
      const stints = await ctx.db.query("teamMembers").collect();
      for (const stint of stints.filter((row) => row.userId === seeded.former))
        await ctx.db.delete(stint._id);
    });
    fillPost(post, { amount: "5", reason: "Bonus" });

    expect(
      await screen.findByText("That user has never been on this team.", { selector: ALERT }),
    ).toBeTruthy();
    expect(screen.getByRole("dialog", { name: "Post adjustment" })).toBeTruthy();
    expect((await rowsOf(t, seeded.alpha)).some((row) => row.amount === 5)).toBe(false);
  });

  test("a manager reverses an Adjustment, named by its subject, with a reason, and the row is marked VOID", async () => {
    const { t, seeded } = await openLedger();
    await filterTeam("Alpha");
    await waitFor(() => expect(listed().queryByText("Night Owls")).toBeNull());

    const filler = rowWith(main().getAllByRole("listitem"), "Filler 2");
    const opener = filler.getByRole("button", { name: "Reverse Filler 2, +1 for Alpha" });
    const fillerRow = opener.closest("li")!;
    opener.focus();
    fireEvent.click(opener);
    const dialog = within(await screen.findByRole("dialog", { name: "Reverse this adjustment?" }));
    fireEvent.change(dialog.getByLabelText("Reason"), { target: { value: "Double counted" } });
    fireEvent.click(dialog.getByRole("button", { name: "Reverse" }));

    await dialogClosed();
    // Reverse is gone with the write, so focus stays on its row rather than leaving for the top.
    await waitFor(() => expect(fillerRow.contains(document.activeElement)).toBe(true));
    expect(await main().findByText("Double counted")).toBeTruthy();
    const rows = main().getAllByRole("listitem");
    expect(within(rows[0]!).getByText("-1")).toBeTruthy();
    expect(within(rows[0]!).queryByRole("button", { name: /^Reverse / })).toBeNull();
    const reversed = rowWith(rows, "Filler 2");
    expect(reversed.getByRole("link", { name: "VOID, reversed: go to its Reversal" })).toBeTruthy();
    expect(reversed.getByText("+1").className).toContain("line-through");
    expect(reversed.queryByRole("button", { name: /^Reverse / })).toBeNull();
    expect(await main().findByText("1 point")).toBeTruthy();
    expect(
      (await rowsOf(t, seeded.alpha)).filter((row) => row.reason === "Double counted"),
    ).toHaveLength(1);
  });

  test("a stale second Reverse dialog shows alreadyReversed inside it, and stays open", async () => {
    const { t } = await openLedger();

    const filler = rowWith(await ledgerRows(), "Filler 1");
    fireEvent.click(filler.getByRole("button", { name: /^Reverse / }));
    const dialog = within(await screen.findByRole("dialog", { name: "Reverse this adjustment?" }));
    // Reversed from another tab meanwhile.
    const fillerId = await t.run(async (ctx) => {
      const rows = await ctx.db.query("ledger").collect();
      return rows.find(
        (row) => row.source.kind === "adjustment" && row.source.reason === "Filler 1",
      )!._id;
    });
    await t.withIdentity({ subject: MANAGER }).mutation(api.ledger.reverseAdjustment, {
      ledgerId: fillerId,
      reason: "Other tab",
    });
    fireEvent.change(dialog.getByLabelText("Reason"), { target: { value: "This tab" } });
    fireEvent.click(dialog.getByRole("button", { name: "Reverse" }));

    expect((await dialog.findByRole("alert")).textContent).toBe(
      "That adjustment has already been reversed.",
    );
    expect(screen.getByRole("dialog", { name: "Reverse this adjustment?" })).toBeTruthy();
    fireEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    await dialogClosed();
    expect(main().queryByText("This tab")).toBeNull();
  });

  test("a Reverse that fails for no known reason is an alert, and the dialog keeps the typed reason", async () => {
    const { mutation } = await openLedger();

    fireEvent.click(
      rowWith(await ledgerRows(), "Filler 1").getByRole("button", { name: /^Reverse / }),
    );
    const dialog = within(await screen.findByRole("dialog", { name: "Reverse this adjustment?" }));
    fireEvent.change(dialog.getByLabelText("Reason"), { target: { value: "Double counted" } });
    mutation.mockImplementationOnce(async () => {
      throw new Error("Connection lost");
    });
    fireEvent.click(dialog.getByRole("button", { name: "Reverse" }));

    expect(
      await screen.findByText("Something went wrong. Try again.", { selector: ALERT }),
    ).toBeTruthy();
    expect(screen.getByRole("dialog", { name: "Reverse this adjustment?" })).toBeTruthy();
    expect((dialog.getByLabelText("Reason") as HTMLTextAreaElement).value).toBe("Double counted");
  });

  test("a Reverse with no reason is refused on its field", async () => {
    const { mutation } = await openLedger();

    fireEvent.click(
      rowWith(await ledgerRows(), "Filler 1").getByRole("button", { name: /^Reverse / }),
    );
    const dialog = within(await screen.findByRole("dialog", { name: "Reverse this adjustment?" }));
    fireEvent.click(dialog.getByRole("button", { name: "Reverse" }));

    expect(await dialog.findByText("A reason needs 1 to 200 characters.")).toBeTruthy();
    expect(called(mutation)).not.toContain("ledger:reverseAdjustment");
  });

  // Beside Alpha's two Fillers, the Ledger holds Night Owls' Entry and Mission
  // awards, a reversed Adjustment on each Team and their Reversals.
  test("only live, unreversed Adjustments have a Reverse action", async () => {
    await openLedger();

    const rows = await ledgerRows();
    // An Entry row names itself by its Tier label (here "Regular"), not its source.
    expect(rows.some((row) => within(row).queryByText("Regular") !== null)).toBe(true);
    const reversible = rows.filter(
      (row) => within(row).queryByRole("button", { name: /^Reverse / }) !== null,
    );
    expect(reversible.map((row) => within(row).getByText(/^Filler/).textContent)).toEqual([
      "Filler 2",
      "Filler 1",
    ]);
  });

  test("filters by Team and by source", async () => {
    await openLedger();

    await filterSource("Entries");
    await waitFor(() => expect(listed().queryByText("Alpha")).toBeNull());
    const entries = main().getAllByRole("listitem");
    expect(entries.length).toBeGreaterThan(0);
    for (const row of entries) expect(within(row).getByText("Regular")).toBeTruthy();

    await filterSource("Adjustments");
    await filterTeam("Alpha");
    await waitFor(() => expect(listed().queryByText("Night Owls")).toBeNull());
    const adjustments = main().getAllByRole("listitem");
    expect(adjustments).toHaveLength(4);
    for (const row of adjustments) {
      expect(within(row).getByText(/^(Reversal of )?Adjustment$/)).toBeTruthy();
      expect(within(row).getByText("Alpha")).toBeTruthy();
    }

    await filterSource("All sources");
    await filterTeam("All teams");
    await waitFor(() => expect(listed().queryAllByText("Night Owls").length).toBeGreaterThan(0));
    expect(listed().queryAllByText("Alpha").length).toBeGreaterThan(0);
  });

  test("a new filter never shows the last filter's rows while its own load", async () => {
    await openLedger();
    expect(listed().queryAllByText("Night Owls").length).toBeGreaterThan(0);

    await filterTeam("Alpha");

    // Before the new read lands: no Night Owls row, and the filters stay up.
    expect(
      main()
        .queryAllByRole("listitem")
        .some((row) => within(row).queryByText("Night Owls") !== null),
    ).toBe(false);
    expect(main().getByLabelText("Team")).toBeTruthy();
    await waitFor(() => expect(listed().queryAllByText("Alpha").length).toBeGreaterThan(0));
    expect(listed().queryByText("Night Owls")).toBeNull();
  });

  test("once ended, the Ledger is read-only: no Post and no Reverse", async () => {
    await openLedger(MANAGER, "ended");

    expect(
      main().getByText("This competition has ended, so its ledger can no longer change."),
    ).toBeTruthy();
    expect(main().queryByRole("button", { name: "Post adjustment" })).toBeNull();
    expect(main().queryAllByRole("button", { name: /^Reverse / })).toHaveLength(0);
    expect(main().getByText("Penalty")).toBeTruthy();
  });

  test("a Reviewer gets the forbidden page", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/manage/ledger`, {
      as: "user_reviewer",
      seed: seeding(),
    });

    expect(
      await screen.findByRole("heading", { level: 1, name: "You can't open this page" }),
    ).toBeTruthy();
    expect(screen.queryAllByRole("list", { name: DAY })).toHaveLength(0);
  });

  test("an Entry row links to the Entry's detail, not to a path under manage", async () => {
    const { t, seeded } = await openLedger();

    const entry = await t.run(async (ctx) => {
      const row = await ctx.db
        .query("entries")
        .withIndex("by_team_and_occurredAt", (q) => q.eq("teamId", seeded.team2026))
        .first();
      return row!._id;
    });
    const links = (await ledgerRows()).flatMap((row) =>
      within(row).queryAllByRole("link", { name: "Regular" }),
    );
    expect(links.length).toBeGreaterThan(0);
    for (const link of links)
      expect(link.getAttribute("href")).toBe(`/c/${seeded.c2026}/entries/${entry}`);
  });

  test("an approved MissionClaim's row shows the Mission's title and links to the claim", async () => {
    type WithClaim = Seeded & { missionId: Id<"missions">; claimId: Id<"missionClaims"> };
    const { seeded } = await renderAt(({ c2026 }: WithClaim) => `/c/${c2026}/manage/ledger`, {
      as: MANAGER,
      seed: async (t: TestBackend): Promise<WithClaim> => {
        const ids = await seeding()(t);
        const creator = await userId(t, MANAGER);
        const { missionId, claimId } = await t.run(async (ctx) => {
          const competition = (await ctx.db.get("competitions", ids.c2026))!;
          const missionId = await ctx.db.insert("missions", {
            competitionId: ids.c2026,
            title: "Find the hidden gargoyle",
            description: "Behind the cathedral.",
            startsAt: competition.startsAt,
            endsAt: competition.endsAt,
            points: 30,
            maxCompletionsPerTeam: 1,
            status: "open",
            createdBy: creator,
            updatedAt: 1000,
          });
          const claimId = await ctx.db.insert("missionClaims", {
            missionId,
            teamId: ids.alpha,
            competitionId: ids.c2026,
            initiator: "team",
            status: "pending",
            linkedEntryIds: [],
            createdBy: ids.member,
            updatedAt: 1000,
          });
          return { missionId, claimId };
        });
        await t
          .withIdentity({ subject: MANAGER })
          .mutation(api.missionClaims.approve, { claimId, from: "pending" });
        return { ...ids, missionId, claimId };
      },
    });

    const row = rowWith(await ledgerRows(), "Find the hidden gargoyle");
    expect(row.getByRole("link", { name: "Find the hidden gargoyle" }).getAttribute("href")).toBe(
      `/c/${seeded.c2026}/missions/${seeded.missionId}/claims/${seeded.claimId}`,
    );
    expect(row.getByText("+30")).toBeTruthy();
  });
});

describe("a Team's approved Entries", () => {
  // 10:00 on 10 and 12 March 2026 in Lisbon (WET, UTC+0).
  const MARCH_10 = Date.UTC(2026, 2, 10, 10);
  const MARCH_12 = Date.UTC(2026, 2, 12, 10);
  const CAPTAIN = "user_Alpha_captain"; // "Alpha Lead"
  const MEMBER = "user_alpha_member"; // "Mia Costa"

  type Approved = Seeded & { approved: Id<"entries">; pending: Id<"entries"> };

  async function upload(t: TestBackend, clerkUserId: string) {
    const storageId = await t.run((ctx) =>
      ctx.storage.store(new Blob([new Uint8Array(16)], { type: "image/jpeg" })),
    );
    await t
      .withIdentity({ subject: clerkUserId })
      .action(api.evidence.registerUpload, { storageId });
    return [storageId];
  }

  // `seeding()`'s world over a window holding March 2026, plus, through the
  // real mutations: a Regular Entry by Mia with Alpha Lead on 10 March, both
  // fulfilled and approved by the Reviewer (20 points, group: 2 of 2), and a
  // pending solo Entry by Mia on 12 March. `older` approved Entries go straight
  // into the table, one a day from 2 January, with no Ledger rows.
  function seedingApproved({ older = 0 }: { older?: number } = {}) {
    return async (t: TestBackend): Promise<Approved> => {
      const seeded = await seeding()(t);
      await t.run((ctx) =>
        ctx.db.patch(seeded.c2026, {
          startsAt: Date.UTC(2026, 0, 1),
          endsAt: Date.UTC(2099, 0, 1),
        }),
      );
      const captain = await userId(t, CAPTAIN);
      const mia = t.withIdentity({ subject: MEMBER });
      const approved = await mia.mutation(api.entries.create, {
        competitionId: seeded.c2026,
        tier: "regular",
        occurredAt: MARCH_10,
        roster: [captain],
        storageIds: await upload(t, MEMBER),
      });
      await t
        .withIdentity({ subject: CAPTAIN })
        .mutation(api.entries.fulfil, { entryId: approved, storageIds: await upload(t, CAPTAIN) });
      await t
        .withIdentity({ subject: "user_reviewer" })
        .mutation(api.entries.approve, { entryId: approved, from: "pending" });
      const pending = await mia.mutation(api.entries.create, {
        competitionId: seeded.c2026,
        tier: "urbanSports",
        occurredAt: MARCH_12,
        roster: [],
        storageIds: await upload(t, MEMBER),
      });
      await t.run(async (ctx) => {
        for (let i = 0; i < older; i++) {
          await ctx.db.insert("entries", {
            teamId: seeded.alpha,
            competitionId: seeded.c2026,
            tier: "regular",
            occurredAt: Date.UTC(2026, 0, 2 + i, 10),
            status: "approved",
            reviewedAt: 1000,
            createdBy: captain,
            updatedAt: 1000,
          });
        }
      });
      return { ...seeded, approved, pending };
    };
  }

  const approvedList = async () =>
    (await mainSoon()).findByRole("list", { name: "Approved entries" });
  const approvedRows = async () => within(await approvedList()).getAllByRole("listitem");
  // A row's title: its first link, the Entry's Tier.
  const titleOf = (row: HTMLElement) => within(row).getAllByRole("link")[0]!.textContent;

  test("signed out, lists the approved Entries with Tier, date, roster and points, and no Evidence", async () => {
    const { seeded } = await renderAt(
      ({ c2026, alpha }: Approved) => `/c/${c2026}/teams/${alpha}/entries`,
      {
        seed: seedingApproved(),
      },
    );

    const rows = await approvedRows();
    // Its face: the points it earned, then its Tier.
    expect(rows.map(titleOf)).toEqual(["+20 · Regular"]);
    const row = within(rows[0]!);
    expect(row.getByText("Mar 10, 2026, 10:00 AM")).toBeTruthy();
    expect(row.getByText("Mia Costa")).toBeTruthy();
    expect(row.getByText("Alpha Lead")).toBeTruthy();
    expect(row.getByRole("link", { name: "+20 · Regular" }).getAttribute("href")).toBe(
      `/c/${seeded.c2026}/entries/${seeded.approved}`,
    );
    expect(main().queryByRole("img")).toBeNull();
    // The Ledger stays behind sign-in.
    expect(main().getByText("Sign in to see this team's points history.")).toBeTruthy();
  });

  test("signed in, lists them above the Ledger, whose Entry rows show the Tier label and link to the Entry", async () => {
    const { seeded } = await renderAt(
      ({ c2026, alpha }: Approved) => `/c/${c2026}/teams/${alpha}/entries`,
      {
        as: "user_plain",
        seed: seedingApproved(),
      },
    );

    expect((await approvedRows()).map(titleOf)).toEqual(["+20 · Regular"]);
    const headings = main()
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings.indexOf("Approved entries")).toBeGreaterThanOrEqual(0);
    expect(headings.indexOf("Approved entries")).toBeLessThan(headings.indexOf("Points history"));

    // Mia's and Alpha Lead's Awards for the Entry, beside the seeded Adjustments.
    const awards = (await ledgerRows()).filter(
      (row) => within(row).queryByText("Regular") !== null,
    );
    expect(awards).toHaveLength(2);
    for (const award of awards) {
      expect(within(award).getByRole("link", { name: "Regular" }).getAttribute("href")).toBe(
        `/c/${seeded.c2026}/entries/${seeded.approved}`,
      );
    }
  });

  test("a Team with no approved Entry says so", async () => {
    await renderAt(({ c2026, alpha }: Seeded) => `/c/${c2026}/teams/${alpha}/entries`, {
      seed: seeding(),
    });

    expect(
      await (
        await mainSoon()
      ).findByText("No approved entries yet. Entries show up here once a Reviewer approves them."),
    ).toBeTruthy();
    expect(main().queryByRole("list", { name: "Approved entries" })).toBeNull();
  });

  test("Show more brings in the older approved Entries", async () => {
    await renderAt(({ c2026, alpha }: Approved) => `/c/${c2026}/teams/${alpha}/entries`, {
      seed: seedingApproved({ older: PAGE }),
    });

    expect(await approvedRows()).toHaveLength(PAGE);
    expect(main().queryByText("Jan 2, 2026, 10:00 AM")).toBeNull();

    const section = within(main().getByRole("region", { name: "Approved entries" }));
    fireEvent.click(section.getByRole("button", { name: "Show more" }));

    await waitFor(() =>
      expect(
        within(section.getByRole("list", { name: "Approved entries" })).getAllByRole("listitem"),
      ).toHaveLength(PAGE + 1),
    );
    expect(main().getByText("Jan 2, 2026, 10:00 AM")).toBeTruthy();
    expect(section.queryByRole("button", { name: "Show more" })).toBeNull();
  });
});
